import unittest
from backend.main import BUILTIN_TRANSITIONS, health


class TestMorphFlowBackend(unittest.TestCase):
    def test_health(self):
        res = health()
        self.assertEqual(res["status"], "ok")
        self.assertEqual(res["service"], "morphflow-api")

    def test_builtin_transitions(self):
        self.assertGreaterEqual(len(BUILTIN_TRANSITIONS), 4)


if __name__ == "__main__":
    unittest.main()
