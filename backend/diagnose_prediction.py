from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from ai_training.test_model import load_model as load_test_model, predict_image_with_model
from app.services.food_classifier import load_model as load_classifier_model, predict_image as classify_predict
from app.services.food_detector import get_food_detector

image_path = ROOT / 'ai_training' / 'dataset' / 'val' / 'food' / '0_10.jpg'

print('IMAGE_PATH=', image_path)
print('IMAGE_EXISTS=', image_path.exists())

# Test script prediction
model_test = load_test_model()
print('TEST_MODEL_LOADED=', model_test is not None)
if model_test and image_path.exists():
    pred_test, conf_test = predict_image_with_model(model_test, str(image_path))
    print('TEST_MODEL_RESULT=', json.dumps({'prediction': pred_test, 'confidence': conf_test}, default=str))

# Service classifier prediction
model_service = load_classifier_model()
print('SERVICE_MODEL_LOADED=', model_service is not None)
if image_path.exists():
    try:
        service_result = classify_predict(image_path)
        print('SERVICE_CLASSIFIER_RESULT=', json.dumps(service_result, default=str))
    except Exception as exc:
        print('SERVICE_CLASSIFIER_ERROR=', repr(exc))

# Detector service prediction
try:
    detector = get_food_detector()
    detection = detector.detect(image_path)
    print('SERVICE_DETECTOR_RESULT=', json.dumps(detection, default=str))
except Exception as exc:
    print('SERVICE_DETECTOR_ERROR=', repr(exc))
