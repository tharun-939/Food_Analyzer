from __future__ import annotations

import json
from pathlib import Path

from app.services.food_classifier import load_model, predict_image


def main() -> None:
    sample_image = (
        Path(__file__).resolve().parent.parent
        / "ai_training"
        / "dataset"
        / "val"
        / "food"
        / "0_10.jpg"
    )

    print("Checking model load...")
    model = load_model()
    print(f"Model loaded successfully: {model is not None}")

    if sample_image.is_file():
        print(f"Running sample prediction on: {sample_image}")
        result = predict_image(sample_image)
        print(json.dumps(result, indent=2))
    else:
        print(f"Sample image not found: {sample_image}")


if __name__ == "__main__":
    main()
