const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

/* The menu gets lower once the reader leaves the top. Two limits, so it never flickers between both heights. */
const bar = document.querySelector('[data-top]');
const stick = () => bar.classList.toggle('is-stuck', scrollY > (bar.classList.contains('is-stuck') ? 40 : 80));
addEventListener('scroll', stick, { passive: true });
stick();

/* A part that moves gets is-seen once it is in view. The styles do the rest. */
const seen = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.classList.add('is-seen');
    seen.unobserve(target);
  }
}, { threshold: 0.45 });
document.querySelectorAll('[data-seen]').forEach((part) => seen.observe(part));

/* The code card plays once: six people answer, then the scores are back. */
const state = document.querySelector('[data-call-state]');
const picks = document.querySelector('[data-call-picks]');
if (!calm) {
  const done = state.textContent;
  state.textContent = 'waiting for people';
  state.classList.add('is-waiting');
  picks.classList.add('is-running');
  [...picks.children].forEach((pick, i) => setTimeout(() => pick.classList.add('is-in'), 900 + i * 180));
  setTimeout(() => {
    state.textContent = done;
    state.classList.remove('is-waiting');
  }, 2100);
}

/* People rarely stop at the exact start of a part. When a scroll ends between two parts, the page glides on to the next one,
   or back if the start was only just passed. Small careful scrolls are left alone. */
if (!calm) {
  const film = document.querySelector('#how');
  const sections = document.querySelectorAll('main > section:not(#top, #how), .foot');
  let from = scrollY;
  let timer = 0;
  let touching = false;

  const stops = () => {
    const line = parseFloat(getComputedStyle(root).scrollPaddingTop);
    const filmEnd = film.offsetTop + film.offsetHeight - innerHeight;
    return [0, film.offsetTop, filmEnd, ...[...sections].map((part) => part.offsetTop - line), root.scrollHeight - innerHeight];
  };

  const settle = () => {
    const start = from;
    const way = Math.sign(scrollY - start);
    const moved = Math.abs(scrollY - start);
    from = scrollY;
    if (touching || moved < innerHeight * 0.2) return;

    const gaps = stops().map((stop) => (stop - scrollY) * way);
    const ahead = Math.min(...gaps.filter((gap) => gap >= 0));
    const behind = Math.min(...gaps.filter((gap) => gap < 0).map(Math.abs));
    const reach = innerHeight * (ahead + behind > innerHeight * 1.2 ? 0.3 : 0.7);   /* a tall part is read in several scrolls */

    let glide = 0;
    if (ahead < reach) glide = ahead;
    if (behind < moved && behind < innerHeight * 0.4 && behind < ahead) glide = -behind;
    if (Math.abs(glide) > 8) scrollBy({ top: glide * way, behavior: 'smooth' });
  };
  const later = () => { clearTimeout(timer); timer = setTimeout(settle, 140); };

  addEventListener('scroll', later, { passive: true });
  addEventListener('touchstart', () => { touching = true; }, { passive: true });
  for (const end of ['touchend', 'touchcancel']) addEventListener(end, () => { touching = false; later(); }, { passive: true });
}

/* While the explanation is open, the keyboard stays in it. */
const proxy = document.querySelector('#proxy');
proxy.addEventListener('beforetoggle', ({ newState }) => {
  for (const part of document.body.children) part.inert = part !== proxy && newState === 'open';
});

/* On a phone the words may be out of view when the lower print is tapped. */
document.querySelector('#taste').addEventListener('change', ({ currentTarget }) => {
  if (currentTarget.getBoundingClientRect().top < 40) currentTarget.scrollIntoView();
});
