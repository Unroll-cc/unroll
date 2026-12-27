(() => {
  const section = document.getElementById('uses');
  if (!section) return;
  const cards = [...section.querySelectorAll('[data-pairs] > .pc')];
  const line = section.querySelector('[data-pairs-askline]');
  const text = line && line.querySelector('[data-pairs-ask-text]');
  const hint = section.querySelector('[data-pairs-hint-text]');
  if (!cards.length || !text) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const qs = cards.map((c) => c.querySelector('.pc__q').textContent.replace(/\s+/g, ' ').trim());

  /* ---------- the call: which question it shows, and typing it ---------- */
  let shown = 0;          // index of the card whose question is in the call
  let timer = 0;
  let inView = false;
  let hovered = null;     // card under the mouse
  let focused = null;     // card holding keyboard focus
  let lastVoted = null;   // card the visitor voted on last
  let hoverTimer = 0;

  const mark = (i) => cards.forEach((c, j) => c.classList.toggle('is-asked', j === i));
  const hold = (on) => line.classList.toggle('is-holding', on);

  function setNow(i) {
    clearTimeout(timer);
    shown = i;
    text.textContent = qs[i];
    mark(i);
    hold(true);
  }

  // Erase what is there, then type question i. `fast` is for a card the visitor points at: it must keep up with them.
  function goTo(i, fast, then) {
    clearTimeout(timer);
    if (reduced) { setNow(i); if (then) then(); return; }
    if (text.textContent === qs[i]) { shown = i; mark(i); hold(true); if (then) then(); return; }
    shown = i;
    mark(i);
    hold(false);
    const eraseMs = fast ? 7 : 16;
    const erase = () => {
      const cur = text.textContent;
      if (cur.length && !qs[i].startsWith(cur)) { text.textContent = cur.slice(0, -1); timer = setTimeout(erase, eraseMs); return; }
      type(text.textContent.length);
    };
    const type = (n) => {
      text.textContent = qs[i].slice(0, n);
      if (n < qs[i].length) { timer = setTimeout(() => type(n + 1), fast ? 16 + Math.random() * 10 : 38 + Math.random() * 34); return; }
      hold(true);
      if (then) then();
    };
    erase();
  }

  // Idle: walk through the questions, one every few seconds, while the section is on screen.
  function cycle(delay) {
    clearTimeout(timer);
    if (reduced || !inView || target()) return;
    timer = setTimeout(() => goTo((shown + 1) % qs.length, false, () => cycle(2300)), delay);
  }

  const target = () => hovered || focused || lastVoted;

  function follow() {
    const t = target();
    if (t) goTo(cards.indexOf(t), true);
    else cycle(1600);
  }

  cards.forEach((card) => {
    card.addEventListener('pointerenter', (ev) => {
      card.dataset.enteredAt = String(performance.now());
      if (ev.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      // A short rest before the call follows, so sweeping across the grid does not set off every card.
      hoverTimer = setTimeout(() => { hovered = card; follow(); }, 90);
    });
    card.addEventListener('pointerleave', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      clearTimeout(hoverTimer);
      if (hovered === card) { hovered = null; hoverTimer = setTimeout(follow, 120); }
    });
    card.addEventListener('focusin', () => {
      if (!card.dataset.enteredAt) card.dataset.enteredAt = String(performance.now());
      focused = card;
      follow();
    });
    card.addEventListener('focusout', (ev) => {
      if (card.contains(ev.relatedTarget)) return;
      if (focused === card) { focused = null; follow(); }
    });
  });

  /* ---------- voting ---------- */
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  cards.forEach((card) => {
    const pair = card.querySelector('.pc__pair');
    if (!pair) return;
    const opts = [...pair.querySelectorAll('.pc__opt')];
    const check = pair.querySelector('.pc__check');
    const plus = pair.querySelector('.pc__plus');
    const say = card.querySelector('[data-pairs-say]');

    let mine = null; // the visitor's own pick on this card

    opts.forEach((opt) => opt.addEventListener('click', () => {
      const side = opt.dataset.side;
      const first = mine === null;
      const same = side === mine;
      mine = side;
      pair.dataset.pick = side;
      opts.forEach((o) => {
        const on = o === opt;
        o.classList.toggle('is-on', on);
        o.setAttribute('aria-pressed', String(on));
      });
      card.classList.add('is-voted');

      const checkKind = opt.dataset.check;
      if (checkKind === 'fail') {
        card.classList.remove('is-check-pass');
        card.classList.add('is-check-fail');
        say.textContent = 'Failed check · session discarded';
        if (!same) {
          plus.textContent = 'Check failed';
          restart(plus, 'is-go');
        }
        if (hint) hint.textContent = 'Check caught it. Try the intact chair.';
      } else if (checkKind === 'pass') {
        card.classList.remove('is-check-fail');
        card.classList.add('is-check-pass');
        say.textContent = 'Passed check · reliability +1';
        if (!same) {
          plus.textContent = 'Reliability +1';
          restart(plus, 'is-go');
        }
        if (hint) hint.textContent = 'Check passed. Try another pair.';
      } else {
        const entered = Number(card.dataset.enteredAt || 0);
        const rawSec = entered ? (performance.now() - entered) / 1000 : 0.9;
        const sec = (rawSec >= 0.4 && rawSec <= 2.9 ? rawSec : 0.9).toFixed(1);
        say.textContent = `Picked ${side.toUpperCase()} · ${sec}s · streamed to run`;
        if (!same) {
          plus.textContent = first ? '+1 pick' : 'Pick moved';
          restart(plus, 'is-go');
        }
        if (hint) hint.textContent = 'Now try another pair.';
      }

      if (!reduced) restart(check, 'is-pop');
      lastVoted = card;
      follow();
    }));
  });

  /* ---------- start ---------- */
  setNow(0);
  if (reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && !inView) { inView = true; cycle(1400); }
      else if (!e.isIntersecting && inView) {
        inView = false;
        clearTimeout(timer);
        // Off screen the question is written out in full, so a still frame never shows half a word.
        setNow(target() ? cards.indexOf(target()) : shown);
      }
    });
  }, { threshold: 0.2 });
  io.observe(section);
})();

/* ---------- Player Fingerprints: interactive audience slice tabs ---------- */
(() => {
  const root = document.querySelector('[data-fp-tabs]');
  if (!root) return;
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  if (!tabs.length || !panels.length) return;

  function select(idx, moveFocus) {
    tabs.forEach((tab, i) => {
      const active = i === idx;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      const panelId = tab.getAttribute('aria-controls');
      const panel = panelId && document.getElementById(panelId);
      if (panel) panel.hidden = !active;
    });
    if (moveFocus) tabs[idx].focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i, false));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
      else if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      else if (e.key === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
    });
  });
})();
