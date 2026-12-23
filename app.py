from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

@app.get('/')
def home():
    return render_template('index.html')

@app.route('/api/health', methods=["GET"])
def health():
    return jsonify({
        "status": "success",
        "message": "Konkur AI Backend is runnig"
    })
# @app.post('/api/chat')
# def chat():
#     data = request.get_json(silent=True) or {}
#     question = (data.get('message') or '').strip()
#     if not question:
#         return jsonify({'error': 'متن سؤال خالی است.'}), 400
#     # فعلاً پاسخ آزمایشی است؛ موتور هوش مصنوعی بعداً به این مسیر متصل می‌شود.
#     return jsonify({
#         'answer': 'سؤال دریافت شد! رابط کاربری هنوز به موتور هوش مصنوعی متصل نشده است. در مرحله بعد، موتور Konkur AI را به این بخش وصل می‌کنیم.',
#         'tip': 'پس از اتصال بک‌اند، پاسخ‌ها بر اساس منابع درسی و روش‌های متناسب با پایه و رشته تولید خواهند شد.'
#     })

if __name__ == '__main__':
    app.run(debug=True)
