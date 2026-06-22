from ..database import db
from ..utils.security import get_password_hash, verify_password, create_access_token
from bson.objectid import ObjectId
from datetime import timedelta


async def get_user_by_email(email: str):
    return await db.users.find_one({"email": email})


async def create_user(user_dict: dict):
    user_dict["password_hash"] = get_password_hash(user_dict.pop("password"))
    user_dict.pop("confirm_password", None)
    now = __import__("datetime").datetime.utcnow()
    user_dict["created_at"] = user_dict["updated_at"] = now
    res = await db.users.insert_one(user_dict)
    user = await db.users.find_one({"_id": res.inserted_id})
    user["id"] = str(user["_id"])
    return user


async def authenticate_user(email: str, password: str):
    user = await get_user_by_email(email)
    if not user:
        return None
    if not verify_password(password, user.get("password_hash", "")):
        return None
    return user


def create_tokens_for_user(user: dict):
    # simple access token
    data = {"user_id": str(user["_id"]), "email": user["email"]}
    access_token = create_access_token(data)
    return {"access_token": access_token, "token_type": "bearer"}
