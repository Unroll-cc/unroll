// The docs page: code tabs, the copy buttons, and the section names at the side.

/* ---------- tabs with code ---------- */
document.querySelectorAll('[data-tabs]').forEach((box) => {
  const tabs = [...box.querySelectorAll('[role="tab"]')];

  function show(tab) {
    tabs.forEach((other) => {
      const on = other === tab;
      other.classList.toggle('is-active', on);
      other.setAttribute('aria-selected', String(on));
      other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
    });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => show(tab));
    tab.addEventListener('keydown', (e) => {
      const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: -1 }[e.key];
      if (target === undefined) return;
      e.preventDefault();
      const next = tabs.at(target % tabs.length);
      show(next);
      next.focus();
    });
  });
});

/* ---------- copy buttons ---------- */
document.querySelectorAll('[data-copy]').forEach((button) => {
  let timer;
  button.addEventListener('click', async () => {
    const code = [...button.closest('.codeblock').querySelectorAll('pre')].find((pre) => pre.offsetParent);
    try {
      await navigator.clipboard.writeText(code.textContent);
    } catch {
      button.textContent = 'Select and copy';
      return;
    }
    button.textContent = 'Copied';
    button.classList.add('is-copied');
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = 'Copy';
      button.classList.remove('is-copied');
    }, 1600);
  });
});

/* ---------- the line under the top bar, and the current section at the side ---------- */
(() => {
  const bar = document.querySelector('[data-top]');
  const links = [...document.querySelectorAll('.docs-nav a')];
  const sections = links.map((link) => document.querySelector(link.getAttribute('href')));
  let waiting = false;

  function update() {
    waiting = false;
    bar.classList.toggle('is-stuck', scrollY > (bar.classList.contains('is-stuck') ? 0 : 12));
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 24;
    const reached = sections.findLastIndex((section) => section.getBoundingClientRect().top <= 128);
    const current = atEnd ? links.length - 1 : Math.max(reached, 0);
    links.forEach((link, i) => link.classList.toggle('is-cur', i === current));
  }

  function onScroll() {
    if (!waiting) requestAnimationFrame(update);
    waiting = true;
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();
})();
