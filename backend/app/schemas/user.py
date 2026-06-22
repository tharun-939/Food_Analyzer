from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    confirm_password: str
    age: int
    gender: str
    height: float
    weight: float
    health_goal: str


class UserOut(BaseModel):
    id: str
    full_name: str
    email: EmailStr
    age: int
    gender: str
    height: float
    weight: float
    health_goal: str
    profile_image: Optional[str]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    full_name: Optional[str]
    age: Optional[int]
    gender: Optional[str]
    height: Optional[float]
    weight: Optional[float]
    health_goal: Optional[str]
    profile_image: Optional[str]
