from datetime import datetime

from fastapi import APIRouter, HTTPException, status, Depends
from ..schemas.auth import RegisterRequest, LoginRequest, TokenResponse
from ..schemas.user import UserOut
from ..services.auth_service import get_user_by_email, create_user, authenticate_user, create_tokens_for_user
from ..utils.security import create_access_token
from ..database import db
from ..middleware.auth_middleware import get_current_user

router = APIRouter()

HEALTH_GOALS = {"Weight Loss", "Weight Gain", "Maintain Weight", "Muscle Gain"}


@router.post("/register", response_model=UserOut)
async def register(payload: RegisterRequest):
    if payload.health_goal not in HEALTH_GOALS:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid health goal")
    existing = await get_user_by_email(payload.email)
    if existing:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
    if payload.password != payload.confirm_password:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Passwords do not match")
    user_dict = payload.model_dump()
    user = await create_user(user_dict)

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


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    user = await authenticate_user(payload.email, payload.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    tokens = create_tokens_for_user(user)
    return TokenResponse(**tokens)


@router.get("/me")
async def me(current_user=Depends(get_current_user)):
    return {
        "id": str(current_user.get("_id")),
        "full_name": current_user.get("full_name"),
        "email": current_user.get("email"),
        "age": current_user.get("age"),
        "gender": current_user.get("gender"),
        "height": current_user.get("height"),
        "weight": current_user.get("weight"),
        "health_goal": current_user.get("health_goal"),
        "profile_image": current_user.get("profile_image"),
    }


@router.post("/logout")
async def logout():
    # token invalidation not implemented (stateless JWT)
    return {"message": "Logged out (stateless token - no server invalidation)"}
