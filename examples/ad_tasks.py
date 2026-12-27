"""Thirteen playful tasks for the ad page: drag, cut, dress up, reply, find it, and tap the better one.

    python examples/ad_tasks.py          make a job with them and print its ad link (server: as in unroll.Client)

Each one is an ordinary pair with a "task" that says how the player answers it (docs/API.md, "Tasks"). The pictures
were generated for Unroll. examples/game_button.py shows the same ad inside a pretend game.
"""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Any

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))         # run from a clone without installing; an installed unroll works the same
import unroll  # noqa: E402


def img(name: str) -> Path:
    return HERE / "images" / f"{name}.webp"


def dress(name: str, ask: str, a: str, b: str, start: str, lines: tuple[str, str]) -> dict[str, Any]:
    return {"id": name, "a": img(a), "b": img(b),
            "task": {"type": "dress", "ask": ask, "start": img(start), "lines": {"a": lines[0], "b": lines[1]}}}


def reply(name: str, who: str, photo: str, says: str, a: tuple[str, str], b: tuple[str, str]) -> dict[str, Any]:
    return {"id": name, "a": a[0], "b": b[0],
            "task": {"type": "reply", "ask": "Choose your reply", "name": who, "says": says, "photo": img(photo),
                     "lines": {"a": a[1], "b": b[1]}}}


def spot(name: str, ask: str, photo: str, box: list[float], found: str, what: str) -> dict[str, Any]:
    return {"id": name, "a": "Found it", "b": "Tapped somewhere else",
            "task": {"type": "spot", "ask": ask, "photo": img(photo), "box": box, "right": "a",
                     "lines": {"a": f"Right. {found}", "b": f"Nope. {what}"}}}


TASKS: list[dict[str, Any]] = [
    {"id": "hat", "a": "On the cat", "b": "Somewhere else",
     "task": {"type": "drag", "ask": "Drag the hat onto the cat", "photo": img("cat"), "piece": img("party_hat"),
              "box": [20, 0, 79, 74], "place": [51, 23],
              "lines": {"a": "Perfect. The cat hates it", "b": "That is not where hats go"}}},
    {"id": "sneaker", "a": "Shoe", "b": "Cake",
     "task": {"type": "cut", "ask": "Shoe or cake?", "photo": img("sneaker"), "inside": img("sneaker_cut"), "right": "b",
              "lines": {"a": "Nope, it is cake", "b": "Right, it is cake"}}},
    {"id": "corgi", "a": img("corgi_lobster"), "b": img("corgi_cake"),
     "task": {"type": "tap", "ask": "Which costume wins?", "lines": {"a": "The lobster wins", "b": "The cake wins"}}},
    {"id": "cat-bed", "a": img("cat_bed_velvet"), "b": img("cat_bed_box"),
     "task": {"type": "tap", "ask": "Which bed will the cat choose?", "right": "b", "after": img("cat_in_box"),
              "lines": {"a": "Nope, always the box", "b": "Right, always the box"}}},
    dress("parents", "Dress him to meet her parents", "parents_jumper", "parents_shirt", "parents_dinosaur",
          ("They will love him", "Ready for a holiday")),
    dress("wedding", "Dress her for a beach wedding", "wedding_dress", "wedding_suit", "wedding_diver",
          ("Beautiful choice", "Cool and simple")),
    dress("snow", "Dress her for a snowy day", "snow_puffer", "snow_patchwork", "snow_bear",
          ("No cold today", "Warm and colourful")),
    reply("haircut", "Leo", "haircut", "New haircut. Be honest.",
          ("You look like a very proud pineapple.", "Proud works for me."), ("It is hair. It grows back.", "That is not a yes.")),
    reply("dinner", "Mum", "dinner", "Come over. I made a small snack.",
          ("Small? The whole street can smell it.", "Bring the street."),
          ("I just ate. Give me ten minutes.", "Good. There is also cake.")),
    reply("pug", "Maya", "kayak_pug", "This is Bruno. He must like you first.",
          ("Tell him I bring snacks.", "Bruno says yes."), ("Do I need a kayak too?", "Bruno is thinking about it.")),
    spot("cake-thief", "Tap the dog that ate the cake", "dogs_and_cake", [61, 47, 98, 82],
         "Cream on the nose", "Look at that nose"),
    spot("mirror", "Tap what is wrong here", "cat_mirror", [36, 20, 80, 78], "The cat sees a dog", "Look in the mirror"),
    spot("bike", "Tap what is wrong here", "bike", [48, 56, 90, 93], "No front wheel", "The front wheel is gone"),
]


def main() -> None:
    job = unroll.judge(TASKS, votes_per_pair=100, metadata={"example": "ad_tasks"})
    print(job.ad_url())


if __name__ == "__main__":
    main()
