"""Writes the studio page, the guides and the sitemap into ../public.

Run from anywhere: python -X utf8 build.py
The header, the contact form and the legal note are taken from public/docs/index.html, so they stay the same everywhere.
Edit the words here, never in the generated files.
"""
import json
import re
from pathlib import Path

PUBLIC = Path(__file__).resolve().parent.parent / "public"
BASE = "https://unroll.cc"
DAY = "2026-12-26"
DAY_TEXT = "26 December 2026"
ARROW = '<i class="btn__tile" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4.5 11.5l7-7M6 4.5h5.5V10"/></svg></i>'

docs = (PUBLIC / "docs/index.html").read_text(encoding="utf-8")
header = re.search(r'<header class="top".*?</header>', docs, re.S)[0]
dialogs = "\n\n".join(re.findall(r'<dialog class="inq".*?</dialog>', docs, re.S))
header = (header.replace('href="/#publishers"', 'href="/studios/"')
          .replace(' aria-current="page"', "")
          .replace('data-open-inq="ai_lab"', 'data-open-inq="publisher"')
          .replace("Request API key", "Talk to us").replace("API key", "Talk to us"))


def button(text):
    return (f'<a class="btn" href="mailto:hello@unroll.cc" data-open-inq="publisher"><span>{text}</span>{ARROW}</a>')


def footer(credit):
    note = f'\n      <p class="foot__credits">{credit}</p>' if credit else ""
    return f'''<footer class="foot" data-theme="deep" aria-labelledby="foot-h">
  <h2 class="visually-hidden" id="foot-h">Unroll</h2>
  <div class="frame">
    <div class="foot__base">
      <p class="foot__legal"><span>© 2026 Unroll</span><a href="/">Overview</a><a href="/studios/">For game studios</a><a href="/guides/">Guides</a><a href="mailto:hello@unroll.cc">hello@unroll.cc</a><a href="#privacy" data-open-legal="privacy">Privacy</a><a href="#terms" data-open-legal="terms">Terms</a></p>{note}
    </div>
  </div>
</footer>'''


def page(path, title, desc, body, graph, og_type="website", credit="", script=""):
    ld = json.dumps({"@context": "https://schema.org", "@graph": graph}, separators=(",", ":"), ensure_ascii=False)
    html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{BASE}{path}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Unroll">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{BASE}{path}">
<meta property="og:image" content="{BASE}/assets/share-home.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Unroll logo above an engraving of a crowd looking at paintings">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F2F2EE">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/site.css">
<link rel="stylesheet" href="/inquiry.css">
<link rel="stylesheet" href="/docs/docs.css">
<link rel="stylesheet" href="/pages.css">
<script type="application/ld+json">{ld}</script>
</head>
<body class="docs-page">
<a class="skip" href="#main">Skip to content</a>

{header}

<main class="docs-band" id="main">
{body}
</main>

{footer(credit)}

{dialogs}

<script src="/inquiry.js"></script>{script}
</body>
</html>
'''
    out = PUBLIC / path.strip("/") / "index.html"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8", newline="\n")


def crumbs(*items):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + p} for i, (n, p) in enumerate(items)]}


def table(head, rows, compact=False):
    th = "".join(f'<th scope="col">{h}</th>' for h in head)
    tr = "".join("<tr>" + f'<th scope="row">{r[0]}</th>' + "".join(f'<td data-h="{h}">{c}</td>' for h, c in zip(head[1:], r[1:])) + "</tr>" for r in rows)
    return f'<table class="pg-table{" pg-table--two" if compact else ""}"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'


# ---------------------------------------------------------------- studios and ad networks
STUDIOS = f'''  <div class="frame pg">
    <div class="pg-hero">
      <div class="pg-hero__say">
        <h1>A rewarded ad that players finish by tapping.</h1>
        <p class="lead">Players see two pictures, tap the one that looks better, and get their reward. AI companies use the answers to teach their models what people like. The game is paid for the slot, as with any rewarded ad.</p>
        <div class="pg-acts">{button("Talk to us about a pilot")}</div>
      </div>
      <div class="pg-task" data-task>
        <p class="pg-task__q" id="task-q">Which chair looks more natural?</p>
        <div class="pg-task__pair" role="group" aria-labelledby="task-q">
          <button type="button" data-side="left" aria-pressed="false" aria-label="Left, an oak armchair with mustard fabric in soft daylight"><img src="/assets/examples/c2_a_n03.webp" width="720" height="507" alt=""></button>
          <button type="button" data-side="right" aria-pressed="false" aria-label="Right, a glossy armchair with harsh yellow highlights"><img src="/assets/examples/c2_g_n03.webp" width="720" height="507" alt=""></button>
        </div>
        <p class="pg-task__say" role="status" data-say>Tap one to try it.</p>
      </div>
    </div>

    <div class="pg-body pg-body--split">
      <section class="doc-sec">
        <h2>What the player gets</h2>
        <div>
        <ul class="doc-list">
          <li>The same reward as for a video ad.</li>
          <li>A short task in place of a long video. One answer takes about a second.</li>
          <li>No trip to an app store. The player stays in your game.</li>
          <li>A choice. The task starts when the player taps the reward button.</li>
        </ul>
        </div>
      </section>
      <section class="doc-sec">
        <h2>What the studio gets</h2>
        <div>
        <ul class="doc-list">
          <li>Payment per 1,000 finished breaks. We agree the rate with you before a pilot starts, because video pays very different amounts in different countries.</li>
          <li>A rewarded format that does not advertise other games to your players.</li>
          <li>Something to offer when no video ad loads.</li>
        </ul>
        <p>You keep your video ads. In a pilot, a small share of players sees the task and everyone else sees video, so you can compare the two.</p>
        </div>
      </section>
      <section class="doc-sec">
        <h2>What a pilot needs</h2>
        <div>
        <ul class="doc-list">
          <li>One game made for adults that already has a rewarded button.</li>
          <li>Players in Europe or emerging markets, where we are starting.</li>
          <li>A developer on your side. There is no SDK to download yet, so we connect the button together.</li>
        </ul>
        <p>Tell us your game engine, your mediation platform, your main countries and how many rewarded ads you show in a month.</p>
        </div>
      </section>
      <section class="doc-sec">
        <h2>What players are asked</h2>
        <div>
        <p>Everyday things such as rooms, products, drawings and page designs. We do not ask players to judge how real people look. Some questions have a known answer, which shows us who is paying attention and who is tapping at random.</p>
        </div>
      </section>
      <section class="doc-sec" id="ad-networks">
        <h2>For ad networks</h2>
        <div>
        <p>Label tasks can be a new kind of rewarded demand for your publishers. The buyer is an AI company that needs answers from people, so a task does not depend on app install budgets.</p>
        <p>We want to test this with networks that reach game players in Europe and emerging markets. Tell us which rewarded formats you accept, and we will fit the test to them.</p>
        <div class="pg-acts">{button("Talk to us as a network")}</div>
        </div>
      </section>
      <section class="doc-sec">
        <h2>Read before you decide</h2>
        <div>
        <ul class="pg-links">
          <li><a href="/guides/labeling-task-instead-of-rewarded-ad/">Can a short labeling task replace a rewarded ad?</a></li>
          <li><a href="/guides/rewarded-video-alternatives/">What can you put in a rewarded slot besides video?</a></li>
          <li><a href="/guides/rewarded-ad-no-fill/">Rewarded ad has no fill. What should the player see?</a></li>
        </ul>
        </div>
      </section>
    </div>
  </div>'''

TASK_JS = '''
<script>
(() => {
  const task = document.querySelector('[data-task]');
  const say = task.querySelector('[data-say]');
  const options = [...task.querySelectorAll('button')];
  options.forEach((b) => b.addEventListener('click', () => {
    options.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    say.textContent = 'Done. In a game, the reward comes now.';
  }));
})();
</script>'''

# ---------------------------------------------------------------- guides
GUIDES = []


def guide(slug, title, h1, desc, short, art, alt, credit, answer, body, sources):
    GUIDES.append((slug, h1, short))
    path = f"/guides/{slug}/"
    src = "".join(f'<li><a href="{u}">{t}</a></li>' for t, u in sources)
    html = f'''  <article class="frame pg pg--guide">
    <header class="pg-head">
      <h1>{h1}</h1>
      <p class="lead">{answer}</p>
      <p class="pg-by">By Unroll, {DAY_TEXT}. We make labeling tasks for rewarded slots, so we have an interest in this subject.</p>
    </header>
    <img class="pg-art" src="/assets/art/{art[0]}" width="{art[1]}" height="{art[2]}" alt="{alt}">
    <div class="pg-body">
{body}
      <section class="doc-sec">
        <h2>Sources</h2>
        <ul class="pg-links pg-links--src">{src}</ul>
      </section>
      <section class="doc-sec">
        <h2>Try a labeling task in your game</h2>
        <p>We are looking for pilot studios with rewarded ads and adult players. <a href="/studios/">See what a player sees and what a pilot needs</a>.</p>
        <div class="pg-acts">{button("Talk to us about a pilot")}</div>
      </section>
    </div>
  </article>'''
    graph = [{"@type": "Article", "headline": h1, "description": desc, "datePublished": DAY, "dateModified": DAY,
              "image": BASE + "/assets/share-home.jpg", "mainEntityOfPage": BASE + path,
              "author": {"@type": "Organization", "name": "Unroll", "url": BASE + "/"},
              "publisher": {"@type": "Organization", "name": "Unroll", "url": BASE + "/", "logo": BASE + "/assets/logo-512.png"}},
             crumbs(("Unroll", "/"), ("Guides", "/guides/"), (h1, path))]
    page(path, title, desc, html, graph, "article", credit)


def sec(h, inner):
    return f'      <section class="doc-sec">\n        <h2>{h}</h2>\n        {inner}\n      </section>\n'


def ul(*items):
    return '<ul class="doc-list">' + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def ol(*items):
    return '<ol class="pg-steps">' + "".join(f"<li>{i}</li>" for i in items) + "</ol>"


guide(
    "labeling-task-instead-of-rewarded-ad",
    "Can a labeling task replace a rewarded ad? What two studies found",
    "Can a short labeling task replace a rewarded ad?",
    "Two published studies let mobile game players label pictures for a reward. How accurate the answers were, what it cost the game, and how to test it in your own.",
    "What two published studies found, and how to test it in your own game.",
    ("hogarth-1733-1400.webp", 1400, 723), "Engraving of a theatre audience laughing together", "Print by W. Hogarth, public domain, recoloured by us.",
    "For some players, yes. In two published studies, people playing mobile games labeled pictures for a reward inside the game. In the study that compared them with paid online workers, both were about equally accurate. The studies do not show what happens to a game over many months, so start with a small share of your players.",
    sec("What a labeling task is",
        "<p>The player answers a small question with a tap. For example, the screen shows two pictures of a chair and asks which one looks more natural. AI companies use such answers to train and test models that make pictures, text or sound. The player gets a reward, as with a video ad.</p>")
    + sec("Study 1, a strategy game with 188 players",
          "<p>In 2024 Jonathan Zhou published GameLabel-10K, a set of picture labels made inside Armchair Commander, a mobile strategy game about history. Players labeled five items at a time. They were paid in the game’s own currency, and more accurate players earned more.</p>"
          + table(["What was measured", "Result"], [
              ["Players", "188"],
              ["Collection time", "Three weeks"],
              ["Labels in the final set", "Slightly under 10,000"],
              ["Average accuracy of a player on questions with a known answer", "74%"],
              ["Average accuracy of the player behind each label", "83%, because players who did badly were removed quickly"],
              ["Estimated ad income the game gave up", "About $8, based on what the game earns on average from one rewarded ad"]], True)
          + "<p>The $8 does not include indirect losses. The author tried to measure those, but the results were not statistically significant. Players also had trouble with questions that named very specific things.</p>")
    + sec("Study 2, tasks in place of ads with 296 people",
          "<p>In 2022 Chandramohan Sudar, Michael Froehlich and Florian Alt tested TruEyes, which shows short labeling tasks in an Android game in place of ads. They compared three groups of about 100 people.</p>"
          + table(["Group", "Median share of correct labels"], [
              ["Labeled in a web browser, with no game", "82%"],
              ["Could choose a task for bonus points", "80%"],
              ["Had to do a task to go on playing", "84%"]], True)
          + "<p>In the group with a choice, 72 of 100 people did at least one task. Both game groups were asked if they prefer task ads to normal ads, and the average answer was 3.8 out of 5. Some disagreed. One person would rather have a break than a task.</p>"
          "<p>Everyone in this study was recruited on Amazon Mechanical Turk, a site for paid online work. They were not the game’s own players, so a different share of your players may say yes.</p>")
    + sec("What the studies do not tell you",
          ul("How much a task earns compared with video in your countries.",
             "Whether players stay longer or leave sooner after a few months.",
             "How it works in other kinds of games. Each study used one game."))
    + sec("How to test it in your own game",
          ol("Show the task to a small random group of adult players, for example 5%. Everyone else keeps video.",
             "Use the same button and the same reward in both groups.",
             "Compare income per player per day, rewards claimed, and how many players come back after 7 days.",
             "Run it for at least two full weeks, so weekdays and weekends are both covered.",
             "Decide before you start which result would make you stop."))
    + sec("When it is worth it",
          "<p>Compare what each finished break earns. Say your rewarded video earns $10 for 1,000 views. That is one cent for each view. A task is worth it if it earns you more than one cent each time a player finishes it, or if it reaches players who skip video or get no ad at all. The $10 is an example, so put in your own number.</p>"),
    [("GameLabel-10K, Collecting Image Preference Data Through Mobile Game Crowdsourcing, 2024", "https://arxiv.org/abs/2409.19830"),
     ("TruEyes, Utilizing Microtasks in Mobile Apps for Crowdsourced Labeling of Machine Learning Datasets, 2022", "https://arxiv.org/abs/2209.14708")])

guide(
    "rewarded-video-alternatives",
    "Alternatives to rewarded video ads in mobile games, compared",
    "What can you put in a rewarded slot besides video?",
    "Playable ads, surveys, offerwalls, labeling tasks and your own rewards compared with rewarded video. When each one fits and how to compare what they earn.",
    "Playables, surveys, offerwalls, labeling tasks and your own rewards, side by side.",
    ("theatre-rise-1600.webp", 1600, 669), "Engraving of a full theatre seen from the stage", "Print by T. Rowlandson, public domain, recoloured by us.",
    "You can use a playable ad, a survey, an offerwall, a short labeling task or a reward from your own game. If video loads reliably and pays well in your countries, keep it as the main option. Add one of the others for players who get no video, or who do not want to watch one.",
    sec("The options side by side",
        table(["Option", "What the player does", "Fits when", "Watch out for"], [
            ["Rewarded video", "Watches an ad to the end", "Ads load reliably and pay well in your countries", "Long waits, and nothing to show when no ad loads"],
            ["Playable ad", "Tries a small piece of another game", "You want something active from the ad networks you already use", "It usually advertises another game"],
            ["Survey", "Answers questions about themselves", "You can give a bigger reward for more time", "Some players start and then turn out not to fit the survey"],
            ["Offerwall", "Picks an offer from a list, such as installing an app and reaching a level", "You have a shop screen and valuable rewards", "It takes players out of your game, sometimes for days"],
            ["Labeling task", "Answers short questions about pictures, text or sound for an AI company", "You want a short break that keeps players in your game", "It is a new format with few suppliers, so run your own test"],
            ["Your own reward", "Collects a gift or finishes a small goal in the game", "Nothing else is available", "It earns no money directly"]]))
    + sec("Some of these may already be on",
          "<p>In AdMob, a rewarded ad can be a video, an image or an interactive ad such as a playable ad or a survey. Interactive ads are included by default, and you can switch them off. Check your ad unit settings before you add a new supplier.</p>")
    + sec("Rules that apply to every option",
          "<p>Google sets these rules for rewarded ads. They are a good standard for any reward.</p>"
          + ul("The player clearly chooses to start.",
               "The button says what the player must do and what they will get.",
               "The reward arrives as soon as the action is done."))
    + sec("How to choose",
          ul("Many players get no ad. Fix that before anything else. <a href=\"/guides/rewarded-ad-no-fill/\">Start with the no fill guide</a>.",
             "Players complain that ads are too long. Test a labeling task or a playable ad.",
             "Players want large rewards. Put an offerwall in the shop, away from the quick reward button.",
             "Video works well for you. Keep it, and test one other option on a small group."))
    + sec("Compare them with the same number",
          "<p>Rates are quoted in different ways, so compare the income from 1,000 taps on your reward button. Here is an example with made up numbers.</p>"
          + table(["Option", "What happens after 1,000 taps", "Income"], [
              ["Video at $10 for 1,000 views", "An ad loads for 900 players", "$9.00"],
              ["Survey at $0.50 each", "15 players finish one", "$7.50"]])
          + "<p>Then look at how many players come back the next week. An option that earns a little more and drives players away costs you money.</p>"),
    [("AdMob Help, Rewarded ads", "https://support.google.com/admob/answer/7372450"),
     ("AdMob Help, Policies for ads that offer rewards", "https://support.google.com/admob/answer/7313578")])

guide(
    "rewarded-ad-no-fill",
    "Rewarded ad no fill, what it means and what to show the player",
    "Rewarded ad has no fill. What should the player see?",
    "What no fill means in AdMob, AppLovin MAX and LevelPlay, what to show the player at each moment, how to retry, and what to offer when no rewarded ad loads.",
    "What the error means, what to show, how to retry and what to offer in its place.",
    ("eye-1650-1600.webp", 1600, 1079), "Engraving of a human eye", "Print by W. Hollar, public domain, recoloured by us.",
    "Do not show the reward button until something is ready to play. If an ad still fails after the tap, say so in one line and give a smaller reward or another way to earn it. Meanwhile, keep trying to load an ad with longer waits each time, and add a second source.",
    sec("What no fill means",
        "<p>Your request worked, but there was no ad to send back. Google describes it as a successful request where “no ad was returned due to lack of ad inventory”. On Android, the Google Mobile Ads SDK reports it as error code 3. Code 9 means that a mediation adapter did not fill the request.</p>"
        "<p>A price floor can also cause it. If no ad meets the minimum price you set for the ad unit, the request is not filled.</p>")
    + sec("What to show at each moment",
          table(["Moment", "What the player sees"], [
              ["No ad is loaded yet", "No button, or a grey button that says “Back soon”"],
              ["An ad is ready", "The button, with the exact reward on it"],
              ["The player taps and the ad fails", "“No ad right now. Here is a smaller reward.”"],
              ["The ad is finished", "The reward, at once"]], True)
          + "<p>Put a daily limit on the smaller reward, so nobody turns off their internet to collect it again and again.</p>")
    + sec("What to do in the code",
          ul("Load the next ad as soon as the last one closes, so it is ready before the player wants it.",
             "Ask the SDK if an ad is ready before you show the button. In AppLovin MAX this is <code>isReady()</code>. In LevelPlay it is <code>IsAdReady</code>.",
             "After a failed load, wait longer before each new try. AppLovin recommends this, and its example stops growing the wait at 64 seconds.",
             "Replace old ads. Google’s iOS guide says that ads expire after an hour.",
             "In LevelPlay, give the reward even if the reward event arrives after the ad has closed."))
    + sec("What to offer when no ad loads",
          ul("Another ad network, added through your mediation platform.",
             "A lower price floor in countries where ads often fail to load.",
             "A gift or a small goal from your own game, with a daily limit.",
             "A survey or a short labeling task, which do not come from video advertisers. <a href=\"/guides/rewarded-video-alternatives/\">Compare the options</a>."))
    + sec("Measure how often it happens",
          "<p>Count three things for each country every day. How often the button was shown, how often it was tapped, and how many ads played. If 100 players tap and 80 see an ad, then 20 players asked for a reward and got nothing. Start with the country where that gap is largest.</p>"),
    [("Google Mobile Ads SDK, AdRequest error codes", "https://developers.google.com/android/reference/com/google/android/gms/ads/AdRequest"),
     ("AdMob Help, ad serving issues for new ad units", "https://support.google.com/admob/answer/9905175"),
     ("Google Mobile Ads SDK for iOS, Rewarded ads", "https://developers.google.com/admob/ios/rewarded"),
     ("AppLovin MAX, Rewarded ads", "https://support.applovin.com/en/max/android/ad-formats/rewarded-ads"),
     ("Unity LevelPlay, Rewarded ads integration", "https://docs.unity.com/en-us/grow/levelplay/sdk/unity/rewarded-ad-integration-package")])

page("/studios/", "Rewarded ad alternative for mobile games and ad networks, Unroll",
     "Unroll gives players a quick picture task in place of a rewarded video. The player gets the reward, the game is paid for the slot. For studios and ad networks.",
     STUDIOS,
     [{"@type": "WebPage", "name": "Unroll for game studios and ad networks", "url": BASE + "/studios/", "publisher": {"@id": BASE + "/#org"}},
      crumbs(("Unroll", "/"), ("For game studios", "/studios/"))], script=TASK_JS)

rows = "".join(f'<li><a href="/guides/{s}/"><strong>{h}</strong><span>{d}</span></a></li>' for s, h, d in GUIDES)
page("/guides/", "Rewarded ad guides for mobile game studios, Unroll",
     "Short guides for mobile game studios about rewarded ads. What to do when no ad loads, what to use besides video, and whether labeling tasks work.",
     f'''  <div class="frame pg">
    <header class="pg-head"><h1>Rewarded ad guides for game studios</h1></header>
    <ul class="pg-index">{rows}</ul>
  </div>''',
     [crumbs(("Unroll", "/"), ("Guides", "/guides/"))])

urls = ["/", "/studios/", "/guides/"] + [f"/guides/{s}/" for s, _, _ in GUIDES] + ["/docs/"]
(PUBLIC / "sitemap.xml").write_text(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"  <url><loc>{BASE}{u}</loc><lastmod>{DAY}</lastmod></url>\n" for u in urls) + "</urlset>\n",
    encoding="utf-8", newline="\n")
print("wrote", len(urls) - 2, "pages and the sitemap")
