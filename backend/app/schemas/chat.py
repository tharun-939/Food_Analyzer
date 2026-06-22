from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ChatAskRequest(BaseModel):
    question: str


class ChatOut(BaseModel):
    id: str
    user_id: str
    question: str
    answer: str
    created_at: Optional[datetime]

    model_config = {"from_attributes": True}
