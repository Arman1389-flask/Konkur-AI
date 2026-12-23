from datetime import datetime
from backend.database.db import db


class Conversation(db.Model):

    __tablename__ = "conversations"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    title = db.Column(
        db.String(200),
        nullable=False,
        default="گفتگوی جدید"
    )

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    messages = db.relationship(
        "Message",
        back_populates="conversation",
        cascade="all, delete-orphan"
    )


class Message(db.Model):

    __tablename__ = "messages"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    conversation_id = db.Column(
        db.Integer,
        db.ForeignKey("conversations.id"),
        nullable=False
    )

    role = db.Column(db.String(20), nullable=False)

    content = db.Column(db.Text, nullable=False)

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    conversation = db.relationship(
        "Conversation",
        back_populates="messages"
    )