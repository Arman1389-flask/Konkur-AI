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
from backend.database.models import Conversation, Message
from backend.routes.chat import chat_bp
from backend.routes.conversations import conversations_bp
from backend.database.models import User


app = Flask(__name__, instance_relative_config=True)
app.config["SECRET_KEY"] = "arsa-secret-key-yooooooo"
# ایجاد پوشه instance
os.makedirs(app.instance_path, exist_ok=True)

# تنظیمات برنامه
database_path = os.path.join(app.instance_path, "konkur.db")

app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///" + database_path.replace("\\", "/")
)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

app.config["SECRET_KEY"] = "change-this-to-a-long-random-secret"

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
            flash("لطفا همه رو پر کنید")
            return redirect(url_for("signup"))

        user = User(username=username, email=email)
        user.set_password(password)

        db.session.add(user)
        db.session.commit()

        flash("Account created successfully!")
        return redirect(url_for("login"))

    return render_template("signup.html")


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
        "message": "Konkur AI Backend is running"
    })


# ایجاد جدول‌ها
with app.app_context():
    db.create_all()


if __name__ == "__main__":
    app.run(debug=True)
