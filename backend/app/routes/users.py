from fastapi import APIRouter, Depends, HTTPException
from ..middleware.auth_middleware import get_current_user
from ..schemas.user import UserOut, UserUpdate
from ..database import db
from bson.objectid import ObjectId

router = APIRouter()


@router.get("/profile", response_model=UserOut)
async def get_profile(current_user=Depends(get_current_user)):
    user = current_user
    return UserOut(
        id=str(user["_id"]),
        full_name=user["full_name"],
        email=user["email"],
        age=user.get("age", 0),
        gender=user.get("gender", ""),
        height=user.get("height", 0.0),
        weight=user.get("weight", 0.0),
        health_goal=user.get("health_goal", ""),
        profile_image=user.get("profile_image"),
        created_at=user.get("created_at"),
        updated_at=user.get("updated_at"),
    )


@router.put("/profile", response_model=UserOut)
async def update_profile(payload: UserUpdate, current_user=Depends(get_current_user)):
    update_data = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update fields provided")
    await db.users.update_one({"_id": ObjectId(current_user["_id"])}, {"$set": {**update_data, "updated_at": __import__("datetime").datetime.utcnow()}})
    user = await db.users.find_one({"_id": ObjectId(current_user["_id"])})
    return UserOut(
        id=str(user["_id"]),
        full_name=user["full_name"],
        email=user["email"],
        age=user.get("age", 0),
        gender=user.get("gender", ""),
        height=user.get("height", 0.0),
        weight=user.get("weight", 0.0),
        health_goal=user.get("health_goal", ""),
        profile_image=user.get("profile_image"),
        created_at=user.get("created_at"),
        updated_at=user.get("updated_at"),
    )
