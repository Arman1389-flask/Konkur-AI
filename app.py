import os

from flask import (
    Flask,
    render_template,
    jsonify,
    request,
    redirect,
    url_for,
    session,
    flash
)

from backend.database.db import db
from backend.database.models import Conversation, Message, User
from backend.routes.chat import chat_bp
from backend.routes.conversations import conversations_bp


app = Flask(__name__, instance_relative_config=True)

# ساخت پوشه دیتابیس
os.makedirs(app.instance_path, exist_ok=True)

# تنظیمات برنامه
app.config["SECRET_KEY"] = "change-this-to-a-long-random-secret"

database_path = os.path.join(app.instance_path, "konkur.db")

app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///" + database_path.replace("\\", "/")
)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# راه‌اندازی دیتابیس
db.init_app(app)

# ثبت مسیرها
app.register_blueprint(chat_bp)
app.register_blueprint(conversations_bp)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/signup", methods=["GET", "POST"])
def signup():
    if request.method == "POST":

        username = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")

        if not username or not email or not password or not confirm_password:
            flash("لطفاً تمام فیلدها را تکمیل کنید.")
            return redirect(url_for("signup"))

        if password != confirm_password:
            flash("رمز عبور و تکرار آن یکسان نیستند.")
            return redirect(url_for("signup"))

        if User.query.filter_by(username=username).first():
            flash("این نام کاربری قبلاً ثبت شده است.")
            return redirect(url_for("signup"))

        if User.query.filter_by(email=email).first():
            flash("این ایمیل قبلاً ثبت شده است.")
            return redirect(url_for("signup"))

        user = User(username=username, email=email)
        user.set_password(password)

        db.session.add(user)
        db.session.commit()

        flash("ثبت‌نام با موفقیت انجام شد.")
        return redirect(url_for("login"))

    return render_template("ُSignup.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":

        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        user = User.query.filter(
            (User.username == username) |
            (User.email == username)
        ).first()

        if not user or not user.check_password(password):
            flash("نام کاربری یا رمز عبور اشتباه است.")
            return redirect(url_for("login"))

        session["user_id"] = user.id
        session["username"] = user.username

        return redirect(url_for("home"))

    return render_template("Login.html")


@app.route("/forgot-password", methods=["GET", "POST"])
def ffp():
    if request.method == "POST":
        email = request.form.get("email")

    return render_template("forgotPassword.html")


@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "Arsa Backend is running"
    })


# ایجاد جدول‌ها
with app.app_context():
    db.create_all()


if __name__ == "__main__":
    app.run(debug=True)
