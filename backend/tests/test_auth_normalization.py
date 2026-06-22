import unittest

from app.auth import normalize_username


class AuthNormalizationTests(unittest.TestCase):
    def test_normalize_username_trims_and_lowercases(self):
        self.assertEqual(normalize_username("  NewUser  "), "newuser")


if __name__ == "__main__":
    unittest.main()
