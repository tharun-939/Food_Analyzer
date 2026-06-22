from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, Form, Request
from ..auth import get_current_user
from ..utils.helpers import ensure_uploads_dir
from pathlib import Path
from ..services.food_service import save_analysis, list_history, get_history_item, delete_history_item
from ..services.food_classifier import predict_image as predict_food_classifier
from ..schemas.food_analysis import FoodAnalysisOut
import uuid

router = APIRouter()

MAX_UPLOAD_SIZE = 5 * 1024 * 1024
ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/avif",
}
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}


@router.post("/analyze", response_model=FoodAnalysisOut)
async def analyze(
    request: Request,
    image: UploadFile | None = File(None),
    user_note: str | None = Form(None),
    current_user=Depends(get_current_user)
):
    normalized_user_note = (user_note or "").strip()

    if not image:
        raise HTTPException(status_code=400, detail="Image upload is required")

    file_extension = Path(image.filename).suffix.lower()
    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="Invalid image file extension")

    # Some browsers send generic or missing MIME types for uploads.
    # The actual image bytes are validated below, so we do not block on MIME metadata only.

    content = await image.read()
    if len(content) > MAX_UPLOAD_SIZE:
        raise HTTPException(status_code=413, detail="Image exceeds maximum size of 5 MB")

    uploads = ensure_uploads_dir()
    filename = f"{uuid.uuid4().hex}{file_extension}"
    dest = uploads / filename

    try:
        dest.write_bytes(content)
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to save uploaded file")

    image_path = f"/uploads/{filename}"
    image_url = f"{str(request.base_url).rstrip('/')}{image_path}"

    try:
        classifier_result = predict_food_classifier(dest)
        prediction = str(classifier_result.get("prediction", "")).lower()
        confidence_score = float(classifier_result.get("confidence", 0.0))
        is_food = prediction == "food"

        # Future food-name, ingredient, nutrition, and health analysis can use:
        # - image_path
        # - normalized_user_note
        # - prediction
        # - confidence_score
    except FileNotFoundError as exc:
        raise HTTPException(status_code=500, detail="Uploaded image could not be found") from exc
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid or corrupted image") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=500, detail="Model inference failed") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Failed to process image") from exc

    if not is_food:
        analysis = {
            "food_name": "Unknown",
            "user_note": normalized_user_note,
            "prediction": prediction,
            "is_food": False,
            "confidence_score": confidence_score,
            "image_path": image_path,
            "image_url": image_url,
            "ai_summary": "Uploaded image does not appear to contain food.",
        }
        saved = await save_analysis(str(current_user["_id"]), analysis)
        return FoodAnalysisOut(**saved)

    analysis = {
        "food_name": "Unknown Dish",
        "user_note": normalized_user_note,
        "prediction": prediction,
        "is_food": True,
        "confidence_score": confidence_score,
        "calories": 250.0,
        "protein": 12.0,
        "carbohydrates": 30.0,
        "fats": 10.0,
        "fiber": 3.0,
        "vitamins": "A, C",
        "health_status": "Moderate",
        "health_score": 72,
        "ai_summary": "Mock analysis: balanced meal with moderate calories.",
        "image_path": image_path,
        "image_url": image_url,
    }

    saved = await save_analysis(str(current_user["_id"]), analysis)
    return FoodAnalysisOut(**saved)


@router.get("/history")
async def history(current_user=Depends(get_current_user)):
    items = await list_history(str(current_user["_id"]))
    return items


@router.get("/history/{item_id}")
async def get_history(item_id: str, current_user=Depends(get_current_user)):
    item = await get_history_item(str(current_user["_id"]), item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
    return item


@router.delete("/history/{item_id}")
async def delete_history(item_id: str, current_user=Depends(get_current_user)):
    deleted = await delete_history_item(str(current_user["_id"]), item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Not found")
    return {"deleted": True}
