from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from . import auth
from .database import connect_to_mongo, close_mongo
from .config import settings
from .routes.food import router as food_router
from .routes.food_detection import router as food_detection_router
from .services.food_detector import initialize_food_detector
from .services.food_classifier import load_model

BASE_DIR = Path(__file__).resolve().parent.parent
UPLOADS_DIR = BASE_DIR / "uploads"

app = FastAPI(title="Smart Foodie API")

app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_URL,
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"status": "online", "message": "Smart Foodie API is running"}

@app.on_event("startup")
async def startup_event():
    try:
        await connect_to_mongo()
    except Exception as exc:
        print(f"⚠️ Continuing without MongoDB startup: {exc}")
    initialize_food_detector()
    load_model()

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo()

app.include_router(auth.router)
app.include_router(food_router, prefix="/food", tags=["food"])
app.include_router(
    food_detection_router,
    prefix="/api/food-detection",
    tags=["food-detection"],
)
