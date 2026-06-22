from ..database import get_db, client
from bson.objectid import ObjectId
import datetime
import uuid


async def save_analysis(user_id: str, analysis: dict):
    if client is None:
        doc = dict(analysis)
        doc["id"] = f"local-{uuid.uuid4().hex}"
        doc["user_id"] = str(user_id)
        doc["created_at"] = datetime.datetime.utcnow()
        return doc

    db = get_db()
    analysis["user_id"] = ObjectId(user_id)
    analysis["created_at"] = datetime.datetime.utcnow()
    res = await db.food_analysis.insert_one(analysis)
    doc = await db.food_analysis.find_one({"_id": res.inserted_id})
    doc["id"] = str(doc["_id"])
    doc["user_id"] = str(doc["user_id"])
    return doc


async def list_history(user_id: str, limit: int = 50):
    if client is None:
        return []

    db = get_db()
    cursor = db.food_analysis.find({"user_id": ObjectId(user_id)}).sort("created_at", -1).limit(limit)
    items = []
    async for d in cursor:
        d["id"] = str(d["_id"])
        d["user_id"] = str(d["user_id"])
        items.append(d)
    return items


async def get_history_item(user_id: str, item_id: str):
    if client is None:
        return None

    db = get_db()
    doc = await db.food_analysis.find_one({"_id": ObjectId(item_id), "user_id": ObjectId(user_id)})
    if not doc:
        return None
    doc["id"] = str(doc["_id"])
    doc["user_id"] = str(doc["user_id"])
    return doc


async def delete_history_item(user_id: str, item_id: str):
    if client is None:
        return 0

    db = get_db()
    res = await db.food_analysis.delete_one({"_id": ObjectId(item_id), "user_id": ObjectId(user_id)})
    return res.deleted_count
