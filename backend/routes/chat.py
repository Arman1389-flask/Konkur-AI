from flask import Blueprint, request, jsonify
from backend.database.db import db
from backend.database.models import Conversation, Message

chat_bp = Blueprint("chat", __name__)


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
            first_word = message.strip().split()[0]
            conversation = Conversation(title=first_word)
            db.session.add(conversation)
            db.session.flush()

        # ذخیره پیام کاربر
        user_message = Message(
            conversation_id=conversation.id,
            role="user",
            content=message
        )

        # پاسخ آزمایشی هوش مصنوعی
        ai_answer = "پیام شما با موفقیت در بک‌اند دریافت شد."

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

    except Exception as e:
        db.session.rollback()

        print("CHAT ERROR:", str(e))

        return jsonify({
            "status": "error",
            "error": "خطا در ذخیره پیام"
        }), 500