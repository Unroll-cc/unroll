// On every page: the menu of a phone, the contact window, and the Privacy and Terms window.

/* ---------- menu ---------- */
(() => {
  const button = document.querySelector('[data-menu]');
  const bar = button?.closest('.top');
  if (!bar) return;

  const isOpen = () => bar.classList.contains('is-open');
  const setOpen = (open) => {
    bar.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.textContent = open ? 'Close' : 'Menu';
  };

  button.addEventListener('click', () => setOpen(!isOpen()));
  bar.querySelector('.top__links').addEventListener('click', () => setOpen(false));
  bar.addEventListener('focusout', (e) => {
    if (e.relatedTarget && !bar.contains(e.relatedTarget)) setOpen(false);
  });
  matchMedia('(min-width: 60.01rem)').addEventListener('change', () => setOpen(false));
  addEventListener('pointerdown', (e) => {
    if (isOpen() && !bar.contains(e.target)) setOpen(false);
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen()) return;
    setOpen(false);
    button.focus();
  });
})();

/* ---------- windows ---------- */
const MAIL = '<a href="mailto:hello@unroll.cc">hello@unroll.cc</a>';

function addWindow({ id, bar, body }) {
  const win = document.createElement('dialog');
  win.className = 'inq';
  win.id = id;
  win.dataset.theme = 'paper';
  win.setAttribute('aria-labelledby', `${id}-h`);
  win.innerHTML = `
    <div class="inq__bar">
      <h2 id="${id}-h">${bar}</h2>
      <button class="inq__close" type="button">Close</button>
    </div>
    <div class="inq__body">
      ${body}
    </div>`;
  document.body.append(win);

  win.querySelector('.inq__close').addEventListener('click', () => win.close());
  // A press on the dark area closes it. A text selection that only ends there does not.
  let pressed;
  win.addEventListener('pointerdown', (e) => (pressed = e.target));
  win.addEventListener('click', (e) => {
    if (e.target === win && pressed === win) win.close();
  });
  return win;
}

/* ---------- contact ---------- */
(() => {
  // What the form asks, by who is writing.
  const TRACKS = {
    ai_lab: {
      button: 'AI company',
      company: ['Company', 'Company or research team'],
      details: ['What should people judge?', 'For example, which of two images follows the prompt better.'],
    },
    publisher: {
      button: 'Game or ad network',
      company: ['Company', 'Game studio or ad network'],
      details: ['Tell us about your game or network', 'For example, its name and where you show rewarded ads.'],
    },
    general: {
      button: 'Other',
      company: ['Company (optional)', 'Company name'],
      details: ['How can we help?', 'Write a short note.'],
    },
  };

  const win = addWindow({
    id: 'contact',
    bar: 'Write to the founders',
    body: `
      <p class="inq__h"></p>
      <p class="inq__sub">Send a note below or email ${MAIL} directly.</p>
      <div class="inq__tracks" role="group" aria-label="Inquiry type">
        ${Object.entries(TRACKS)
          .map(([track, { button }]) => `<button class="inq__track" type="button" data-track="${track}">${button}</button>`)
          .join('')}
      </div>
      <form novalidate>
        <div class="inq__hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>
        <div class="inq__row">
          <div class="inq__field">
            <label for="contact-name">Name</label>
            <input id="contact-name" name="name" required autocomplete="name" placeholder="Your name">
          </div>
          <div class="inq__field">
            <label for="contact-email">Work email</label>
            <input id="contact-email" name="email" type="email" required autocomplete="email" placeholder="you@company.com">
          </div>
        </div>
        <div class="inq__field">
          <label for="contact-company"></label>
          <input id="contact-company" name="company" autocomplete="organization">
        </div>
        <div class="inq__field">
          <label for="contact-details"></label>
          <textarea id="contact-details" name="details" required maxlength="2000"></textarea>
        </div>
        <button class="inq__submit" type="submit">Send message</button>
        <div class="inq__msg" id="contact-msg" role="status"></div>
      </form>`,
  });

  const form = win.querySelector('form');
  const { name, email, company, details, website } = form.elements;
  const submit = form.querySelector('.inq__submit');
  const message = form.querySelector('.inq__msg');
  const trackButtons = win.querySelectorAll('[data-track]');
  let track;

  function setTrack(next) {
    track = next;
    trackButtons.forEach((b) => {
      b.classList.toggle('is-on', b.dataset.track === track);
      b.setAttribute('aria-pressed', String(b.dataset.track === track));
    });
    for (const field of [company, details]) {
      [field.labels[0].textContent, field.placeholder] = TRACKS[track][field.name];
    }
  }

  function say(text, kind = '') {
    message.className = `inq__msg ${kind}`;
    message.textContent = text;
    message.scrollIntoView({ block: 'nearest' });
  }

  function clearErrors() {
    form.append(message);
    message.className = 'inq__msg';
    message.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach((field) => {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    });
  }

  function showError(field, text) {
    field.closest('.inq__field').append(message);
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', message.id);
    field.focus();
    say(text, 'is-err');
  }

  // The message box is as high as its text, also where the browser does not do this alone.
  function fitDetails() {
    if (CSS.supports('field-sizing', 'content')) return;
    details.style.height = 'auto';
    details.style.height = `${details.scrollHeight + 2}px`;
  }

  async function send(e) {
    e.preventDefault();
    clearErrors();
    const note = { track };
    for (const field of [name, email, company, details, website]) note[field.name] = field.value.trim();

    if (note.name.length < 2) return showError(name, 'Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(note.email)) return showError(email, 'Please enter a valid email address.');
    if (note.details.length < 6) return showError(details, 'Please add a short note.');

    submit.disabled = true;
    submit.textContent = 'Sending...';
    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(note),
      });
      const answer = await response.json().catch(() => ({}));
      if (!answer.ok) throw new Error(answer.error || 'Could not send right now. Please email hello@unroll.cc.');
      form.reset();
      say(`We got your message. We will reply to ${note.email}.`, 'is-ok');
    } catch (error) {
      const offline = error instanceof TypeError;
      say(offline ? 'Could not send. Check your connection, or email hello@unroll.cc.' : error.message, 'is-err');
    }
    submit.disabled = false;
    submit.textContent = 'Send message';
    submit.focus({ preventScroll: true });
  }

  details.addEventListener('input', fitDetails);
  form.addEventListener('submit', send);
  trackButtons.forEach((b) => b.addEventListener('click', () => setTrack(b.dataset.track)));
  document.querySelectorAll('[data-open-inq]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      setTrack(link.dataset.openInq);
      win.querySelector('.inq__h').textContent = link.dataset.title ?? 'Work with Unroll.';
      clearErrors();
      win.showModal();
      fitDetails();
      name.focus();
    });
  });
})();

/* ---------- Privacy and Terms ---------- */
(() => {
  const TEXTS = {
    privacy: {
      title: 'Privacy',
      paragraphs: [
        `When you contact us through unroll.cc or email ${MAIL}, we store your name, work email, company and message so our team can reply. We also store your country and browser type, and keep your IP address for 10 minutes to limit repeated messages. We do not sell contact details or add you to mailing lists.`,
        'Our tasks in games are only for adults. With each answer we keep a random ID instead of a name, the time, and how long it took. Files and answers of a job are deleted after 7 days at most.',
        `To have your data deleted, write to ${MAIL}.`,
      ],
    },
    terms: {
      title: 'Terms',
      paragraphs: [
        'Our Python SDK is open source under the MIT License. Paid runs, tasks in games and use of our hosted API are covered by a separate agreement with each company.',
        `Anything you send for people to judge must be legal and must follow the app store content rules. For questions about these terms, write to ${MAIL}.`,
      ],
    },
  };

  const win = addWindow({ id: 'legal', bar: '', body: '' });
  const inAddress = () => TEXTS[location.hash.slice(1)];

  function open({ title, paragraphs }) {
    win.querySelector('h2').textContent = title;
    win.querySelector('.inq__body').innerHTML = paragraphs.map((p) => `<p class="inq__sub">${p}</p>`).join('');
    if (!win.open) win.showModal();
  }

  document.querySelectorAll('[data-open-legal]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      open(TEXTS[link.dataset.openLegal]);
    });
  });

  // An address that ends in #privacy or #terms opens the window. Closing it cleans the address.
  function followAddress() {
    if (inAddress()) open(inAddress());
    else win.close();
  }
  addEventListener('hashchange', followAddress);
  followAddress();
  win.addEventListener('close', () => {
    if (inAddress()) history.replaceState(history.state, '', location.pathname + location.search);
  });
})();
