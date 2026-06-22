from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class FoodAnalyzeRequest(BaseModel):
    user_note: Optional[str]


class FoodAnalysisOut(BaseModel):
    id: str
    user_id: str
    food_name: str
    user_note: Optional[str] = None
    prediction: Optional[str] = None
    is_food: Optional[bool] = None
    confidence_score: Optional[float] = None
    calories: Optional[float] = None
    protein: Optional[float] = None
    carbohydrates: Optional[float] = None
    fats: Optional[float] = None
    fiber: Optional[float] = None
    vitamins: Optional[str] = None
    health_status: Optional[str] = None
    health_score: Optional[int] = None
    ai_summary: Optional[str] = None
    image_path: Optional[str] = None
    image_url: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
