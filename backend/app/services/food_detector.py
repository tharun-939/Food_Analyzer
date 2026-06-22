from __future__ import annotations

from pathlib import Path
from threading import Lock
from typing import Any

from PIL import Image, UnidentifiedImageError
from ultralytics import YOLO

DEFAULT_MODEL_NAME = "yolov8n-cls.pt"

FOOD_KEYWORDS = {
    "apple", "banana", "bread", "burger", "cake", "carrot", "cheese", "chicken",
    "curry", "donut", "egg", "fish", "fruit", "grapes", "hamburger", "ice cream",
    "juice", "lemon", "meat", "milk", "noodle", "orange", "pasta",
    "pizza", "rice", "salad", "sandwich", "soup", "steak", "sushi", "tea",
    "veggie", "vegetable", "waffle", "watermelon", "burrito", "cookie", "croissant",
    "muffin", "pickle", "dumpling", "taco", "falafel", "samosa", "lasagna",
    "pancake", "omelet", "omelette", "bagel", "pretzel", "hotdog", "pie"
}

GENERIC_NEGATIVE_KEYWORDS = {
    "meal", "dish", "plate", "food", "snack", "breakfast", "lunch", "dinner", "bowl"
}

NON_FOOD_KEYWORDS = {
    "laptop", "notebook", "phone", "cell", "mobile", "screen", "monitor", "keyboard",
    "mouse", "computer", "camera", "headphone", "watch", "book", "person", "people",
    "animal", "car", "building", "tree", "sky", "text", "logo", "sign", "chair",
    "table", "desk", "bottle", "jar", "can", "box", "tool", "weapon", "toilet",
    "bed", "sofa", "tv", "television", "remote", "speaker", "helmet", "wallet",
    "wallet", "keyboard", "glasses", "shoe", "pants"
}


class FoodDetector:
    """Loads and runs the YOLO classification model for food detection."""

    def __init__(self, model_name: str = DEFAULT_MODEL_NAME):
        self.model_name = model_name
        self._model: YOLO | None = None
        self._lock = Lock()

    def load(self) -> YOLO:
        if self._model is None:
            with self._lock:
                if self._model is None:
                    self._model = YOLO(self.model_name, task="classify")
        return self._model

    def detect(self, image_path: str | Path) -> dict[str, Any]:
        path = Path(image_path)
        if not path.exists():
            raise FileNotFoundError(f"Image does not exist: {path}")

        try:
            with Image.open(path) as img:
                img.verify()
        except (UnidentifiedImageError, OSError, ValueError) as exc:
            raise ValueError("Corrupted or unreadable image") from exc

        model = self.load()
        try:
            results = model(str(path), imgsz=224, verbose=False)
            if not results:
                raise RuntimeError("Model inference failed")
            result = results[0]
        except Exception as exc:
            raise RuntimeError("Model inference failed") from exc

        probs = getattr(result, "probs", None)
        if probs is None:
            raise RuntimeError("Model inference failed")

        top1_idx = int(probs.top1)
        top1_conf = float(probs.top1conf)

        raw_top5_idx = getattr(probs, "top5", None)
        raw_top5_conf = getattr(probs, "top5conf", None)

        if raw_top5_idx is None:
            top5_idx = []
        else:
            top5_idx = [int(idx) for idx in raw_top5_idx.tolist()] if hasattr(raw_top5_idx, "tolist") else [int(idx) for idx in raw_top5_idx]

        if raw_top5_conf is None:
            top5_conf = []
        else:
            top5_conf = [float(conf) for conf in raw_top5_conf.tolist()] if hasattr(raw_top5_conf, "tolist") else [float(conf) for conf in raw_top5_conf]

        names = getattr(model, "names", None) or getattr(result, "names", None) or {}

        def label_for(idx: int) -> str:
            return names.get(int(idx), str(int(idx))) if isinstance(names, dict) else str(int(idx))

        top_labels = [label_for(idx) for idx in top5_idx]
        top_scores = [float(conf) for conf in top5_conf]

        is_food = self._is_food_prediction(
            labels=top_labels,
            scores=top_scores,
            top1_label=label_for(top1_idx),
            top1_confidence=top1_conf,
        )

        confidence = max(top_scores, default=top1_conf)
        return {
            "is_food": is_food,
            "confidence_score": round(float(confidence), 4),
            "predicted_label": label_for(top1_idx),
            "model_name": self.model_name,
        }

    @staticmethod
    def _is_food_prediction(
        labels: list[str],
        scores: list[float],
        top1_label: str,
        top1_confidence: float,
    ) -> bool:
        normalized_top1 = top1_label.lower().strip()

        # Immediate hard rejects for obvious non-food objects.
        for token in NON_FOOD_KEYWORDS:
            if token in normalized_top1:
                return False

        # If the model is just giving generic serving/container words, reject.
        if any(token in normalized_top1 for token in GENERIC_NEGATIVE_KEYWORDS):
            return False

        # Strong food-like signals from top labels.
        for label, score in zip(labels, scores):
            normalized = label.lower().strip()
            if any(keyword in normalized for keyword in FOOD_KEYWORDS):
                return score >= 0.03

        # If top1 is food-like and confident, accept.
        if any(keyword in normalized_top1 for keyword in FOOD_KEYWORDS):
            return top1_confidence >= 0.50

        return False


_detector_instance: FoodDetector | None = None


def get_food_detector() -> FoodDetector:
    global _detector_instance
    if _detector_instance is None:
        _detector_instance = FoodDetector()
    return _detector_instance


def initialize_food_detector() -> FoodDetector:
    detector = get_food_detector()
    detector.load()
    return detector
