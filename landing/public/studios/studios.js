// The page for games and ad networks. It reads in full without this file.

/* ---------- the phone: a tap on a horse gives the reward, as in a game ---------- */
(() => {
  const phone = document.querySelector('[data-ask]');
  if (!phone) return;
  const answers = phone.querySelectorAll('.ask a');
  const nextLink = phone.querySelector('.won a');
  let timer = 0;

  function reset() {
    clearTimeout(timer);
    timer = 0;
    phone.classList.remove('is-won');
    answers.forEach((a) => a.classList.remove('is-on'));
  }

  function win() {
    phone.classList.add('is-won');
    if (phone.contains(document.activeElement)) nextLink.focus({ preventScroll: true });
  }

  answers.forEach((answer) => {
    answer.addEventListener('click', (e) => {
      e.preventDefault();
      if (timer) return;
      answer.classList.add('is-on');
      timer = setTimeout(win, 520);
    });
  });

  // Out of sight it gets ready for the next look.
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) reset();
  }).observe(phone);
})();

/* ---------- the note: what the reader fills in goes into the message ---------- */
(() => {
  const note = document.querySelector('[data-note]');
  const sendButton = document.querySelector('[data-note-send]');
  const message = document.getElementById('contact-details');
  if (!note || !sendButton || !message) return;

  const versions = [...note.querySelectorAll('[data-as]')];
  const switches = note.querySelectorAll('[data-who]');
  const allFields = note.querySelectorAll('input');
  const visibleFields = () => [...versions.find((v) => !v.hidden).querySelectorAll('input')];

  // Copies the note into the message, unless the reader changed the message.
  let copied = '';
  function copyNote() {
    if (message.value && message.value !== copied) return;
    copied = visibleFields()
      .filter((field) => field.value.trim())
      .map((field) => field.dataset.say.replace('%', () => field.value.trim()))
      .join(' ');
    message.value = copied;
    message.dispatchEvent(new Event('input'));
  }

  // A cursor stands in the next empty field.
  function markNext() {
    const next = visibleFields().find((field) => !field.value);
    allFields.forEach((field) => field.classList.toggle('is-next', field === next));
  }

  // Long words get smaller, so that nothing is cut.
  const fieldsGrow = CSS.supports('field-sizing', 'content');
  const ruler = document.createElement('canvas').getContext('2d');
  function fit(field) {
    field.style.fontSize = field.style.width = '';
    if (!field.value) return;
    const style = getComputedStyle(field);
    let size = parseFloat(style.fontSize);
    if (!fieldsGrow) {
      ruler.font = style.font;
      field.style.width = `${Math.ceil(ruler.measureText(field.value).width + size)}px`;
    }
    while (field.scrollWidth > field.clientWidth && size > 16) field.style.fontSize = `${--size}px`;
  }

  function show(who) {
    switches.forEach((s) => s.setAttribute('aria-pressed', String(s.dataset.who === who)));
    versions.forEach((v) => (v.hidden = v.dataset.as !== who));
    visibleFields().forEach(fit);
    markNext();
  }

  switches.forEach((s) => s.addEventListener('click', () => show(s.dataset.who)));
  document.querySelectorAll('[data-open-inq="publisher"]').forEach((b) => b.addEventListener('click', copyNote));
  note.addEventListener('input', (e) => {
    fit(e.target);
    markNext();
  });
  note.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    e.preventDefault();
    sendButton.click();
  });
  addEventListener('resize', () => allFields.forEach(fit));
  document.fonts.ready.then(() => allFields.forEach(fit));
  markNext();
  new IntersectionObserver(([entry]) => note.classList.toggle('is-seen', entry.isIntersecting), {
    threshold: 0.6,
  }).observe(note);
})();
