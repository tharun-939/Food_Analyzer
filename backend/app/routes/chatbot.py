from fastapi import APIRouter, Depends, HTTPException
from ..middleware.auth_middleware import get_current_user
from ..schemas.chat import ChatAskRequest
from ..services.chatbot_service import save_chat, list_chats

router = APIRouter()


@router.post("/ask")
async def ask(payload: ChatAskRequest, current_user=Depends(get_current_user)):
    # Mock answer
    answer = f"Mock answer to: {payload.question}"
    saved = await save_chat(str(current_user["_id"]), payload.question, answer)
    return {"question": payload.question, "answer": answer, "id": saved["id"]}


@router.get("/history")
async def history(current_user=Depends(get_current_user)):
    items = await list_chats(str(current_user["_id"]))
    return items
