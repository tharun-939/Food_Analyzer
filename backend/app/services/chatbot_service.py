from ..database import db
from bson.objectid import ObjectId
import datetime


async def save_chat(user_id: str, question: str, answer: str):
    doc = {
        "user_id": ObjectId(user_id),
        "question": question,
        "answer": answer,
        "created_at": datetime.datetime.utcnow(),
    }
    res = await db.chat_history.insert_one(doc)
    d = await db.chat_history.find_one({"_id": res.inserted_id})
    d["id"] = str(d["_id"])
    d["user_id"] = str(d["user_id"])
    return d


async def list_chats(user_id: str, limit: int = 100):
    cursor = db.chat_history.find({"user_id": ObjectId(user_id)}).sort("created_at", -1).limit(limit)
    items = []
    async for d in cursor:
        d["id"] = str(d["_id"])
        d["user_id"] = str(d["user_id"])
        items.append(d)
    return items
