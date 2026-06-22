from fastapi import APIRouter, Depends
from ..middleware.auth_middleware import get_current_user
from ..services.dashboard_service import overview

router = APIRouter()


@router.get("/overview")
async def get_overview(current_user=Depends(get_current_user)):
    data = await overview(str(current_user["_id"]))
    return data
