import unittest

import unroll
from examples.pilot_report import report
from tests._support import LocalServer


class PilotReportTests(unittest.TestCase):
    def test_empty_partial_and_filled(self):
        with LocalServer() as server:
            job = unroll.Client(server.url).judge([("one", "two")], votes_per_pair=2)
            self.assertIsNone(report(job)["seconds_from_job_creation_to_first_choice"])
            for rater, choice in [("p1", "skip"), ("p2", "a"), ("p3", "b")]:
                job.vote("p1", choice, rater=rater)
                stats = report(job)
                self.assertEqual(stats["seconds_from_job_creation_to_all_pair_targets"] is not None, rater == "p3")
            self.assertEqual((stats["rater_ids"], stats["votes"], stats["skips"]), (3, 2, 1))
