
import json
import math
from pathlib import Path

import requests

from flask import Blueprint, request, jsonify
from backend.database.db import db
from backend.database.models import Conversation, Message


chat_bp = Blueprint("chat", __name__)

OLLAMA_URL = "http://localhost:11434/api/generate"
EMBED_URL = "http://localhost:11434/api/embed"

OLLAMA_MODEL = "arsa-qwen"
EMBEDDING_MODEL = "arsa-embedding"

VECTOR_DB_PATH = Path("data/vector_db/physics_grade11.json")

TOP_K = 5


def get_query_embedding(text):
    """تبدیل سؤال دانش‌آموز به بردار"""

    response = requests.post(
        EMBED_URL,
        json={
            "model": EMBEDDING_MODEL,
            "input": [text]
        },
        timeout=120
    )

    response.raise_for_status()

    result = response.json()
    return result["embeddings"][0]


def cosine_similarity(a, b):
    """محاسبه شباهت دو بردار"""

    dot_product = sum(x * y for x, y in zip(a, b))

    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(y * y for y in b))

    if norm_a == 0 or norm_b == 0:
        return 0

    return dot_product / (norm_a * norm_b)


def search_textbook(question, top_k=TOP_K):
    """پیدا کردن مرتبط‌ترین بخش‌های کتاب فیزیک"""

    if not VECTOR_DB_PATH.exists():
        raise FileNotFoundError("فایل بانک اطلاعاتی کتاب پیدا نشد")

    with open(VECTOR_DB_PATH, "r", encoding="utf-8") as file:
        documents = json.load(file)

    query_embedding = get_query_embedding(question)

    results = []

    for document in documents:

        document_embedding = document.get("embedding")

        if not document_embedding:
            continue

        if len(document_embedding) != len(query_embedding):
            continue

        score = cosine_similarity(
            query_embedding,
            document_embedding
        )

        results.append({
            "text": document["text"],
            "metadata": document.get("metadata", {}),
            "score": score
        })

    results.sort(
        key=lambda item: item["score"],
        reverse=True
    )

    return results[:top_k]


@chat_bp.route("/api/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}

    message = data.get("message", "").strip()
    conversation_id = data.get("conversation_id")

    if not message:
        return jsonify({
            "status": "error",
            "error": "پیام نمی‌تواند خالی باشد"
        }), 400

    try:

        # دریافت گفتگوی قبلی
        if conversation_id is not None:

            conversation = db.session.get(
                Conversation,
                conversation_id
            )

            if conversation is None:
                return jsonify({
                    "status": "error",
                    "error": "گفتگو پیدا نشد"
                }), 404

        # ساخت گفتگوی جدید
        else:

            first_word = message.split()[0]

            conversation = Conversation(title=first_word)
            db.session.add(conversation)
            db.session.flush()

        # جست‌وجو در کتاب فیزیک
        textbook_results = search_textbook(message)

        # آماده‌سازی متن منابع پیدا شده
        context_parts = []

        for index, item in enumerate(textbook_results, start=1):

            page = item["metadata"].get("pdf_page", "نامشخص")

            context_parts.append(
                f"""
منبع {index} - صفحه PDF {page}:
{item["text"]}
"""
            )

        textbook_context = "\n".join(context_parts)

        # ساخت پرامپت نهایی
        prompt = f"""
سؤال دانش‌آموز:
{message}

مطالب بازیابی‌شده از کتاب فیزیک یازدهم:
{ textbook_context }

دستورالعمل:
- به سؤال دانش‌آموز دقیق و آموزشی پاسخ بده.
- در صورت مرتبط بودن مطالب کتاب، از آن‌ها برای پاسخ استفاده کن.
- مطالب بازیابی‌شده ممکن است کاملاً مرتبط نباشند؛ در این صورت آن‌ها را مبنای پاسخ قرار نده.
- اگر پاسخ در منابع موجود نیست، صادقانه اعلام کن.
- در حل مسائل، مراحل حل را قابل فهم توضیح بده.
- پاسخ را به زبان فارسی بنویس.
- متن مربوط به Thinking Process یا تحلیل داخلی را نمایش نده.
"""

        # ارسال سؤال و منابع به مدل اصلی
        ollama_response = requests.post(
            OLLAMA_URL,
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "think": False,
                "system": """
تو دستیار آموزشی هوشمند Arsa هستی.
پاسخ‌ها باید دقیق، آموزشی و به زبان فارسی باشند.
از چارچوب کتاب‌های درسی و روش‌های آموزشی کنکور پیروی کن.
فقط پاسخ نهایی را نمایش بده.
""",
                "stream": False
            },
            timeout=300
        )

        ollama_response.raise_for_status()

        result = ollama_response.json()
        ai_answer = result.get("response", "").strip()

        if not ai_answer:
            raise Exception("مدل پاسخ خالی برگرداند")

        # ذخیره پیام کاربر
        user_message = Message(
            conversation_id=conversation.id,
            role="user",
            content=message
        )

        # ذخیره پاسخ هوش مصنوعی
        ai_message = Message(
            conversation_id=conversation.id,
            role="assistant",
            content=ai_answer
        )

        db.session.add(user_message)
        db.session.add(ai_message)

        db.session.commit()

        return jsonify({
            "status": "success",
            "conversation_id": conversation.id,
            "answer": ai_answer
        })

    except requests.exceptions.RequestException as e:

        db.session.rollback()

        print("OLLAMA CONNECTION ERROR:", str(e))

        return jsonify({
            "status": "error",
            "error": "ارتباط با Ollama برقرار نشد. وضعیت مدل‌ها را بررسی کنید."
        }), 503

    except Exception as e:

        db.session.rollback()

        print("CHAT ERROR:", str(e))

        return jsonify({
            "status": "error",
            "error": "خطا در جست‌وجوی منابع یا پردازش پیام"
        }), 500
