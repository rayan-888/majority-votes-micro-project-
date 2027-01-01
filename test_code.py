import unittest

from code import count_votes, find_majority


class MajorityVoteTests(unittest.TestCase):
    def test_majority_exists(self):
        votes = ["A", "B", "A", "A", "C", "A", "A"]
        self.assertEqual(find_majority(votes, 0, len(votes) - 1), "A")

    def test_no_majority_exists(self):
        votes = ["A", "B", "C", "A", "B", "C"]
        self.assertIsNone(find_majority(votes, 0, len(votes) - 1))

    def test_empty_range(self):
        self.assertIsNone(find_majority([], 0, -1))

    def test_count_votes_in_inclusive_range(self):
        votes = ["A", "B", "A", "C"]
        self.assertEqual(count_votes(votes, 1, 3, "A"), 1)


if __name__ == "__main__":
    unittest.main()
