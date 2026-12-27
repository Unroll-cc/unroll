"""Run the examples for real: each against its own local server, while this test votes through the API as named
test raters (the examples themselves never vote).

    python -m unittest tests.test_examples -v
"""
from __future__ import annotations

import os
import re
import subprocess
import sys
import time
import unittest
import urllib.request

from tests._support import REPO, LocalServer, free_port

import unroll

EXAMPLES = REPO / "examples"


def run_example(name: str, *args: str) -> subprocess.Popen:
    env = {k: v for k, v in os.environ.items() if not k.startswith("UNROLL_")}
    return subprocess.Popen([sys.executable, str(EXAMPLES / name), *args], cwd=str(REPO), env=env, text=True,
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT)


def next_job(client: unroll.Client, done: set[str], proc: subprocess.Popen, timeout: float = 30) -> unroll.Job:
    """The first job on the server that this test has not voted on yet."""
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        for status in client.list_jobs():
            if status.id not in done and status.pairs:
                done.add(status.id)
                return client.get_job(status.id)
        if proc.poll() is not None:
            raise AssertionError("the example exited early:\n" + (proc.stdout.read() if proc.stdout else ""))
        time.sleep(0.2)
    raise AssertionError("the example did not create a job")


def finish(proc: subprocess.Popen, timeout: float = 60) -> str:
    out, _ = proc.communicate(timeout=timeout)
    assert proc.returncode == 0, out
    return out


class Examples(unittest.TestCase):
    def test_judge_quickstart(self) -> None:
        with LocalServer() as srv:
            client = unroll.Client(srv.url)
            proc = run_example("judge_quickstart.py", "--url", srv.url, "--votes", "1", "--timeout", "60")
            job = next_job(client, set(), proc)
            self.assertEqual(job.status().pairs, 2)
            for _ in range(2):
                ballot = job.next_pair("test-rater-example")
                assert ballot is not None
                job.vote(ballot.pair_id, "b", "test-rater-example", ms=700)
            out = finish(proc)
            self.assertIn("vote here: " + job.vote_url, out)
            self.assertIn("2 votes, complete", out)
            self.assertEqual(len(re.findall(r"winner b ", out)), 2)
            self.assertIn("deleted job " + job.id, out)
            with self.assertRaises(unroll.NotFoundError):
                job.status()

    def test_toy_live_training_loop_moves_towards_what_raters_pick(self) -> None:
        # the test raters always prefer the reply that apologises; the toy's greeting probabilities must follow
        sorry = "Sorry about the wait."
        with LocalServer() as srv:
            client = unroll.Client(srv.url)
            proc = run_example("live_training_loop.py", "--url", srv.url, "--rounds", "2", "--pairs", "4",
                               "--votes", "1", "--timeout", "60", "--seed", "3")
            done: set[str] = set()
            splits = 0
            for rnd in (1, 2):
                job = next_job(client, done, proc)
                rater = f"test-rater-loop-{rnd}"
                # vote exactly once per pair: after the last vote the example deletes the job, so asking for one
                # more pair (to see None) would race with that delete
                for _ in range(job.status().pairs):
                    ballot = job.next_pair(rater)
                    assert ballot is not None
                    a_sorry, b_sorry = ballot.a["text"].startswith(sorry), ballot.b["text"].startswith(sorry)
                    splits += a_sorry != b_sorry
                    job.vote(ballot.pair_id, "b" if b_sorry and not a_sorry else "a", rater)
            out = finish(proc)
        self.assertIn("TOY live training loop", out)
        greeting = [line for line in out.splitlines() if line.strip().startswith("greeting")]
        self.assertEqual(len(greeting), 2)
        p_sorry = [float(re.search(re.escape(sorry) + r" ([0-9.]+)", line).group(1)) for line in greeting]  # type: ignore[union-attr]
        self.assertGreater(splits, 0, "the seed gave no pair that differs in the greeting")
        self.assertGreater(p_sorry[-1], 1 / 3)
        self.assertGreaterEqual(p_sorry[1], p_sorry[0] - 1e-9)

    def test_game_button_opens_an_ad_with_four_tasks(self) -> None:
        with LocalServer() as srv:
            port = free_port()
            proc = run_example("game_button.py", "--url", srv.url, "--host", "127.0.0.1", "--port", str(port))
            try:
                assert proc.stdout is not None
                self.assertIn(f"http://127.0.0.1:{port}", proc.stdout.readline())
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/", timeout=20) as res:
                    page = res.read().decode("utf-8")
                job = unroll.Client(srv.url).list_jobs()[0]
                self.assertIn(f'var link = "{srv.url}/ad/{job.id}?questions=4";', page)
                self.assertNotIn("__", re.sub(r"<style>.*?</style>", "", page, flags=re.S))
                self.assertEqual(job.pairs, 13)
                with urllib.request.urlopen(f"{srv.url}/ad/{job.id}?questions=4", timeout=20) as res:
                    self.assertEqual(res.status, 200)
            finally:
                proc.terminate()
                proc.communicate(timeout=10)


if __name__ == "__main__":
    unittest.main()
