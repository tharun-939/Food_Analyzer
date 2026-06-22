from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime, timezone

class User(BaseModel):
    username: str
    email: EmailStr
    hashed_password: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    profile: Optional[dict] = Field(default_factory=lambda: {
        "age": None,
        "gender": None,
        "height": None,
        "weight": None,
        "goals": []
    })

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str # Plain password for registration
    confirm_password: str
    age: Optional[int] = None
    gender: Optional[str] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    health_goal: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    profile: Optional[dict] = Field(default_factory=lambda: {
        "age": None,
        "gender": None,
        "height": None,
        "weight": None,
        "goals": []
    })

class UserInDB(User):
    id: str = Field(alias="_id")

class Token(BaseModel):
    access_token: str
    token_type: str
    username: str