import unittest

from app.services.food_detector import FoodDetector


class FoodDetectorTests(unittest.TestCase):
    def test_explicit_non_food_labels_are_rejected(self):
        self.assertFalse(
            FoodDetector._is_food_prediction(
                labels=["laptop", "keyboard", "screen"],
                scores=[0.9, 0.08, 0.01],
                top1_label="laptop",
                top1_confidence=0.9,
            )
        )

    def test_food_keywords_with_enough_confidence_are_accepted(self):
        self.assertTrue(
            FoodDetector._is_food_prediction(
                labels=["pizza", "plate", "table"],
                scores=[0.35, 0.2, 0.1],
                top1_label="pizza",
                top1_confidence=0.35,
            )
        )

    def test_ambiguous_low_confidence_results_are_rejected(self):
        self.assertFalse(
            FoodDetector._is_food_prediction(
                labels=["dish", "plate", "object"],
                scores=[0.12, 0.1, 0.08],
                top1_label="dish",
                top1_confidence=0.12,
            )
        )


if __name__ == "__main__":
    unittest.main()
