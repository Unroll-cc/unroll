# Unroll

AI models can learn by attempting tasks, receiving scores, and improving based on those scores. For a math problem, it’s often easy to check whether an answer is correct. But if a model designs two versions of a website, how do you score which one looks better?

One way AI labs handle this is to ask people which outputs they prefer, then train a separate AI to predict their choices. Collecting those examples takes time and money. And a model can learn to earn a higher score from the AI judge even when people like its work less.

**Unroll lets people give feedback while a model is training.** A person opens a link, sees two outputs side by side, and taps the one they prefer. The training code receives that vote as soon as it arrives.

We plan to reach players through mobile games. Picture a player earning an extra life by spending five seconds choosing between two designs instead of watching a 30-second ad. With around 3 billion mobile gamers worldwide, even a small share could give AI labs a new way to reach people while their models train. [Newzoo’s 2026 games market forecast](https://newzoo.com/articles/executive-summary-ggmr-2026-free-edition)

**Human taste isn’t an API. We’re making it one.**

<div align="center">

[**See the demo**](https://tap.unroll-pitch.workers.dev/) &nbsp;·&nbsp;
[**Landing page**](https://landing.unroll-pitch.workers.dev) &nbsp;·&nbsp;
[**Pitch deck**](https://brief.unroll-pitch.workers.dev)

<br>

<a href="https://tap.unroll-pitch.workers.dev"><img src="docs/vote-page.png" width="300" alt="The Unroll voting page on a phone: two pictures of the same armchair under the question Which looks better?"></a>

<sub>Try the vote we plan to offer players in a rewarded ad. Tap the one you prefer.</sub>

</div>

---

## How it works

A lab comparing two image edits can invite its intended users to a private panel and stream their choices back through the SDK. It can give a second panel the same pairs and compare where the two audiences agree. [Private panels and cohort reports](docs/PILOTS.md)

The voting demo checks vote quality separately from taste. Some of its pairs have a known answer, because one of the two pictures is plainly broken. If a browser fails a check, the demo excludes its votes from the session scores. It also keeps a record of distinct checks across sessions. A preference for an unusual picture carries no penalty. [Voting and calibration code](tap_app/worker/)

**Taste fingerprints.** Can ten choices help predict a person's eleventh? In the SUSHI food-preference survey, a model that learned a short profile for each respondent predicted 72.9% of held-out choices when the items could recur, versus 66.5% for one population ranking. A simpler per-item model reached 78.3%. On items absent from that person's ten choices, the fingerprint reached 66.9% versus 66.3%. Labs can invite a panel today. Using taste profiles to recruit a panel for new AI outputs is a research goal. [Experiment, baselines and all three splits](research/fingerprint/)

![The model makes several attempts. Voters compare two at a time. The votes rank the attempts. The model trains on the preferred attempts, then a separate check keeps or rolls back the update before the next round.](docs/how-it-works.svg)

## What's in this repo

- **Voting app.** Pick between two AI outputs and see your vote count. Hidden check pairs help flag careless taps. The hosted app counts demo votes. [App code](tap_app/)
- **Landing page.** The public website has an interactive preview. [Website source](landing/)
- **SDK and API.** `unroll.judge(pairs, ask=...)` sends pairs of your model's tries to people and streams their votes back while your code runs, through a local server or the hosted API. [SDK](docs/SDK.md) · [HTTP API](docs/API.md)

## Python SDK and HTTP API

Send pairs of your model's tries and a question; people open a link and tap the better one; their votes stream back
while your code runs. Standard library only, Python 3.10+.

```bash
git clone https://github.com/Antony-X/unroll && cd unroll
pip install -e .
unroll serve                      # local server + phone vote page on your Wi-Fi (port 8800)
```

```python
from pathlib import Path
import unroll

img = Path("examples/images")
job = unroll.judge([(img / "armchair_natural.webp", img / "armchair_glossy.webp")],
                   ask="Which looks better?", votes_per_pair=3)
print(job.vote_url)                               # open on a phone, or share
for vote in job.stream(timeout=600):              # votes as people cast them
    print(vote.pair_id, vote.choice)
for pair in job.results():                        # per pair: votes, winner, interval, confidence
    print(pair.id, pair.votes_a, pair.votes_b, pair.winner, round(pair.confidence, 2))
```

A `Path` is a file to upload; a plain string is always text. Without a key, the local server takes lab calls (create,
read, delete jobs) only from this computer; phones on the Wi-Fi can vote but cannot read your jobs. Set
`UNROLL_SERVE_KEY` to allow lab calls from elsewhere ([details](docs/SDK.md#who-can-reach-it)).

With an API key (`UNROLL_API_KEY`), the same code uses the hosted API at `https://api.unroll-pitch.workers.dev`, and
the public demo accepts voters with the job link. The repository also supports self-service lab keys and
invitation-only voter deployments through Cloudflare Access. These modes require operator configuration.
[Set up registration and private panels](docs/PILOTS.md)

What is real today: the SDK, the local server and the hosted API work, and are tested end to end. Votes come from
whoever opens the vote link. The planned source of raters, ad slots in mobile games, is not live, and there are no
customers yet.

- [docs/SDK.md](docs/SDK.md): the Python SDK, the local server, and how results are computed
- [docs/API.md](docs/API.md): every HTTP endpoint, with curl examples
- `python -m unittest discover -s tests -t . -v` runs the tests; `examples/` has a quickstart and a toy live
  training loop that learns from real votes

## Try it as a player would

A pretend game with one button. Tap it, answer 4 questions, and the game gives you an extra life. Run each command in
its own terminal from the repo root, then open the address the second one prints on a phone on the same Wi-Fi.

```bash
unroll serve
python examples/game_button.py
```

A real game opens the same page. [How a game opens it and learns that the player finished](docs/API.md#inside-a-game)

## Research evidence

We report **25,000 completed human votes across all Unroll projects** as of November 29, 2026. The underlying vote export hasn’t been verified.

A benchmark uses preference rankings from 5,000 public survey respondents to measure how panel size
and audience selection affect preference estimates. Pilot operators can run the cohort report to measure vote arrival, participation
and completion. [Benchmark and results](research/) · [Pilot protocol](docs/PILOTS.md)

## What's next

In the planned mobile-game pilot, players would compare image edits in a rewarded ad slot, and the publisher would earn a payout for opt-in feedback. We plan to measure how many votes pass quality checks, how quickly each request fills, and what each usable vote costs. The lab would then test the resulting model on fresh outputs with independently recruited target users. [Pilot protocol](docs/PILOTS.md#evaluating-a-paid-pilot) · [Compare two panels and calculate observed cost per accepted vote](research/pilot_compare.md)

## Team

| Name | Role | Highlights |
| --- | --- | --- |
| **Antoni Ingorokva** | Founder, ML research | IOAI 2026 silver · 8+ hackathon wins |
| **Nikoloz Gegenava** | MLOps and infrastructure | IOAI 2026 gold · EUCYS 2025 Special Jury Award · YC Startup School · 3 hackathon wins |
| **Gigi Molashkia** | Partnerships and communications | 9 hackathon and bootcamp wins · Hack Days Georgia 2023 Social Impact Award |
| **Davit Buki** | Partnerships and communications | 3 hackathon wins · 4 GITA startup grants |

[MIT License](LICENSE) · [Third-party credits](NOTICE.md)
