import re
from typing import Optional
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from .auth_utils import get_password_hash, verify_password, create_access_token
from . import database
from .database import get_db
from .utils.security import decode_access_token

try:
    from ..models import UserCreate, Token
except ImportError:  # pragma: no cover
    from models import UserCreate, Token

router = APIRouter(prefix="/auth", tags=["authentication"])
security = HTTPBearer()


def normalize_username(value: str) -> str:
    return value.strip().lower()


async def username_exists(db, username: str) -> bool:
    normalized = normalize_username(username)
    return await db.users.find_one(
        {"username": {"$regex": f"^{re.escape(normalized)}$", "$options": "i"}}
    ) is not None

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_access_token(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    if database.client is None:
        return {
            "_id": payload.get("sub"),
            "email": payload.get("sub"),
            "username": payload.get("sub"),
        }

    db = get_db()
    user = await db.users.find_one({"email": payload.get("sub")})
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    return user


class LoginPayload(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: str

@router.post("/register", response_model=Token)
async def register(user: UserCreate):
    try:
        db = get_db()
        cleaned_username = user.username.strip()

        # Check if username is already taken (case-insensitive)
        if await username_exists(db, cleaned_username):
            raise HTTPException(status_code=400, detail="Username already taken")

        # Check if email is already registered
        existing_user = await db.users.find_one({"email": user.email})
        if existing_user:
            raise HTTPException(status_code=400, detail="Email already registered")

        if user.password != user.confirm_password:
            raise HTTPException(status_code=400, detail="Passwords do not match")

        # Hash the password and prepare document
        user_dict = user.model_dump(exclude={"password", "confirm_password"})
        user_dict["username"] = cleaned_username
        user_dict["hashed_password"] = get_password_hash(user.password)
        user_dict["created_at"] = datetime.now(timezone.utc)

        profile = user_dict.pop("profile", {}) or {}
        for profile_field in ["age", "gender", "height", "weight", "health_goal"]:
            value = user_dict.pop(profile_field, None)
            if value is not None:
                profile[profile_field] = value
        user_dict["profile"] = profile
        
        # Insert into MongoDB
        await db.users.insert_one(user_dict)

        print(f"✅ User registered successfully: {user.email}")

        # Generate token immediately so frontend can continue without any email step.
        access_token = create_access_token(data={"sub": user.email})
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "username": user_dict.get("username")
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        print(f"❌ Registration error: {str(e)}")
        raise HTTPException(status_code=503, detail=f"Database error: {str(e)}")

@router.get("/check-username")
async def check_username(username: str):
    cleaned = username.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Username is required")

    db = get_db()
    existing = await username_exists(db, cleaned)
    return {"available": not existing}

@router.post("/login", response_model=Token)
async def login(payload: LoginPayload):
    db = get_db()
    query = {}
    if payload.email:
        query = {"email": payload.email}
    elif payload.username:
        lookup = payload.username.strip()
        query = {
            "$or": [
                {"username": {"$regex": f"^{re.escape(lookup)}$", "$options": "i"}},
                {"email": lookup}
            ]
        }
    else:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Username or email is required")

    user = await db.users.find_one(query)

    if not user or not verify_password(payload.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    access_token = create_access_token(data={"sub": user["email"]})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "username": user.get("username") or user["email"]
    }

@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
    profile_data = current_user.get("profile") or {}
    return {
        "username": current_user.get("username"),
        "email": current_user.get("email"),
        "age": profile_data.get("age"),
        "gender": profile_data.get("gender"),
        "height": profile_data.get("height"),
        "weight": profile_data.get("weight"),
        "health_goal": profile_data.get("health_goal"),
        "profile_image": current_user.get("profile_image"),
        "created_at": current_user.get("created_at"),
    }
