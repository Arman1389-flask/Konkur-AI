import os

from flask import Flask, render_template, jsonify, request

from backend.database.db import db
from backend.routes.chat import chat_bp
from backend.routes.conversations import conversations_bp


app = Flask(__name__, instance_relative_config=True)

# Create instance directory
os.makedirs(app.instance_path, exist_ok=True)

# Database configuration
database_path = os.path.join(app.instance_path, "konkur.db")

app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///" + database_path.replace("\\", "/")
)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

# Initialize database
db.init_app(app)

# Register routes
app.register_blueprint(chat_bp)
app.register_blueprint(conversations_bp)


@app.get('/')
def home():
    return render_template('index.html')

@app.route('/signup')
def signup():
    if request.method == 'POST':
        name = request.form.get('name')
        email = request.form.get('email')
        password = request.form.get('password')
        confirm_password = request.form.get('confirm_password')

    return render_template('signup.html')

@app.route("/api/health")
def health():
    return jsonify({
        "status": "success",
        "message": "Konkur AI Backend is running"
    })

@app.route('/forgot-password', methods=['GET', 'POST'])
def ffp():
    if request.method == 'POST':
        email = request.form.get('email')
    return render_template('forgotPassword.html')

@app.route('/login')
def login():
    return render_template('LoginSignup.html')



with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)


