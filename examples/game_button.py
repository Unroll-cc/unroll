"""A pretend game with one "Get an extra life" button, to try the ad the way a player would meet it.

    python -m unroll serve               (in another terminal: the local server, port 8800)
    python examples/game_button.py       then open the printed address on a phone on the same Wi-Fi

The button opens the ad page with ?questions=4. After 4 tasks the page tells the game that the player earned the
reward, and the game gives the life. A real game does the same from its own code (docs/API.md, "Inside a game").
Every page load starts a new job, so you can try it again and again. The jobs are deleted when you stop it.
"""
from __future__ import annotations

import argparse
import json
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))         # run from a clone without installing; an installed unroll works the same
import unroll  # noqa: E402
from unroll.server import lan_ip  # noqa: E402

if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))
from ad_tasks import TASKS  # noqa: E402

jobs: list[unroll.Job] = []


def new_job(client: unroll.Client) -> unroll.Job:
    job = client.judge(TASKS, votes_per_pair=1, metadata={"example": "game_button"}, ttl_hours=1)
    jobs.append(job)
    threading.Thread(target=print_votes, args=(job,), daemon=True).start()
    return job


def print_votes(job: unroll.Job) -> None:
    try:
        for vote in job.stream(timeout=600):
            print(f"  {vote.pair_id}: {vote.choice} ({vote.ms} ms)", flush=True)
    except unroll.UnrollError:
        pass                                   # nobody answered in time, or the job was deleted


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--url", default=None, help="server (default: as in unroll.Client)")
    parser.add_argument("--questions", type=int, default=4, choices=range(1, len(TASKS) + 1),
                        metavar=f"1-{len(TASKS)}", help="tasks per ad (default 4)")
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8810)
    args = parser.parse_args()
    client = unroll.Client(args.url)

    class Game(BaseHTTPRequestHandler):
        def do_GET(self) -> None:
            if self.path.split("?")[0] != "/":
                self.send_error(404)
                return
            try:
                link = new_job(client).ad_url(args.questions)
            except unroll.UnrollError as e:
                print(f"no job: {e}", file=sys.stderr)
                self.send_error(502, "The Unroll server did not answer")
                return
            page = (HERE / "game_button.html").read_text(encoding="utf-8")
            body = page.replace("__LINK__", json.dumps(link)[1:-1]).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *_: object) -> None:
            pass

    server = ThreadingHTTPServer((args.host, args.port), Game)
    shown = lan_ip() if args.host in ("0.0.0.0", "") else args.host
    print(f"Open the game: http://{shown}:{server.server_address[1]}")
    print("Answers show up here. Stop with Ctrl+C.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        for job in jobs:
            try:
                job.delete()
            except unroll.UnrollError:
                pass                           # already expired


if __name__ == "__main__":
    main()
