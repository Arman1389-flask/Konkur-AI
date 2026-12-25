import json
import re
import time
from pathlib import Path

import pymupdf
import requests


# تنظیمات
PDF_PATH = Path("data/sources/physics/grade_11/textbook.pdf")
OUTPUT_PATH = Path("data/vector_db/physics_grade11.json")

OLLAMA_URL = "http://localhost:11434/api/embed"
EMBEDDING_MODEL = "arsa-embedding"

CHUNK_SIZE = 1200
CHUNK_OVERLAP = 180
BATCH_SIZE = 16


def normalize_text(text):
    text = text.replace("ي", "ی").replace("ك", "ک")
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def split_text(text):
    chunks = []
    start = 0

    while start < len(text):
        end = start + CHUNK_SIZE
        chunk = text[start:end].strip()

        if len(chunk) > 50:
            chunks.append(chunk)

        start += CHUNK_SIZE - CHUNK_OVERLAP

    return chunks


def get_embeddings(texts):
    response = requests.post(
        OLLAMA_URL,
        json={
            "model": EMBEDDING_MODEL,
            "input": texts
        },
        timeout=300
    )

    response.raise_for_status()
    result = response.json()

    return result["embeddings"]


def main():
    if not PDF_PATH.exists():
        print(f"PDF پیدا نشد: {PDF_PATH}")
        return

    print("در حال خواندن کتاب...")

    pdf = pymupdf.open(PDF_PATH)
    all_chunks = []

    for page_number, page in enumerate(pdf, start=1):
        text = normalize_text(page.get_text())

        if not text:
            print(f"صفحه {page_number}: متن قابل استخراج ندارد.")
            continue

        page_chunks = split_text(text)

        for chunk in page_chunks:
            all_chunks.append({
                "text": chunk,
                "metadata": {
                    "subject": "physics",
                    "grade": 11,
                    "track": "math",
                    "source": "textbook",
                    "pdf_page": page_number
                }
            })

    pdf.close()

    print(f"تعداد بخش‌های استخراج‌شده: {len(all_chunks)}")

    if not all_chunks:
        print("هیچ متنی از PDF استخراج نشد.")
        return

    documents = []

    for start in range(0, len(all_chunks), BATCH_SIZE):
        batch = all_chunks[start:start + BATCH_SIZE]
        texts = [item["text"] for item in batch]

        print(
            f"ساخت Embedding: "
            f"{min(start + BATCH_SIZE, len(all_chunks))}"
            f"/{len(all_chunks)}"
        )

        embeddings = get_embeddings(texts)

        if len(embeddings) != len(batch):
            raise ValueError("تعداد Embeddingها با تعداد متن‌ها برابر نیست.")

        for item, embedding in zip(batch, embeddings):
            documents.append({
                "text": item["text"],
                "metadata": item["metadata"],
                "embedding": embedding
            })

        time.sleep(0.1)

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)

    with open(OUTPUT_PATH, "w", encoding="utf-8") as file:
        json.dump(
            documents,
            file,
            ensure_ascii=False
        )

    print("\nایندکس‌سازی با موفقیت تمام شد!")
    print(f"تعداد متن‌ها: {len(documents)}")
    print(f"مسیر ذخیره‌سازی: {OUTPUT_PATH}")


if __name__ == "__main__":
    main()