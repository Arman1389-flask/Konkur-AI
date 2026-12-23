from flask import Blueprint, jsonify
from backend.database.models import Conversation

conversations_bp = Blueprint("conversations", __name__)


@conversations_bp.route("/api/conversations", methods=["GET"])
def get_conversations():

    conversations = Conversation.query.order_by(
        Conversation.created_at.desc()
    ).all()

    return jsonify([
        {
            "id": conversation.id,
            "title": conversation.title,
            "created_at": conversation.created_at.isoformat()
        }
        for conversation in conversations
    ])


@conversations_bp.route("/api/conversations/<int:conversation_id>", methods=["GET"])
def get_conversation(conversation_id):

    conversation = Conversation.query.get_or_404(conversation_id)

    return jsonify({
        "id": conversation.id,
        "title": conversation.title,
        "messages": [
            {
                "id": message.id,
                "role": message.role,
                "content": message.content,
                "created_at": message.created_at.isoformat()
            }
            for message in conversation.messages
        ]
    })

@conversations_bp.route("/api/conversations/<int:conversation_id>", methods=["DELETE"])
def delete_conversations(conversation_id):
    from backend.database.db import db

    conversation = Conversation.query.get_or_404(conversation_id)

    db.session.delete(conversation)
    db.session.commit()

    return jsonify({
        "status": "success",
        "message": "گفت و گو حذف شد"
    })