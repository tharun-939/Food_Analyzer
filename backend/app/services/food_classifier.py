from __future__ import annotations

from pathlib import Path
from threading import Lock
from typing import Any

from PIL import Image, UnidentifiedImageError
from ultralytics import YOLO

MODEL_FILE = Path(__file__).resolve().parents[2] / "food_non_food_classifier.pt"
FALLBACK_MODEL_FILE = (
    Path(__file__).resolve().parents[3]
    / "ai_training"
    / "runs"
    / "food_vs_non_food"
    / "weights"
    / "best.pt"
)

_model: YOLO | None = None
_model_lock = Lock()


def resolve_model_path() -> Path:
    """Return the best available model path for inference."""
    if MODEL_FILE.is_file():
        return MODEL_FILE
    if FALLBACK_MODEL_FILE.is_file():
        return FALLBACK_MODEL_FILE
    raise FileNotFoundError(
        f"Classifier model not found. Expected {MODEL_FILE} or {FALLBACK_MODEL_FILE}"
    )


def load_model() -> YOLO:
    """Load the YOLO classification model only once and reuse it."""
    global _model
    if _model is None:
        with _model_lock:
            if _model is None:
                model_path = resolve_model_path()
                _model = YOLO(str(model_path), task="classify")
    return _model


def predict_image(image_path: str | Path) -> dict[str, Any]:
    """Run a single-image food vs non-food inference."""
    path = Path(image_path).expanduser()
    if not path.is_file():
        raise FileNotFoundError(f"Image file not found: {path}")

    try:
        with Image.open(path) as img:
            img.verify()
            image_width, image_height = img.size
    except (UnidentifiedImageError, OSError, ValueError) as exc:
        raise ValueError("Corrupted or unreadable image") from exc

    try:
        model_path = resolve_model_path()
        model = load_model()

        results = model(str(path), imgsz=224, verbose=False)
        if not results:
            raise RuntimeError("Model inference failed")

        result = results[0]
        probs = getattr(result, "probs", None)
        if probs is None:
            raise RuntimeError("Model inference failed")

        top1_idx = int(probs.top1)
        top1_conf = float(probs.top1conf)
        names = getattr(model, "names", None) or getattr(result, "names", None) or {}
        prediction = names.get(top1_idx, str(top1_idx))
        confidence = max(0.0, min(1.0, float(top1_conf)))

        return {
            "prediction": prediction,
            "confidence": round(confidence, 4),
        }
    except Exception as exc:
        raise RuntimeError(f"Prediction failed: {exc}") from exc
