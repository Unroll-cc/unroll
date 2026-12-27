(() => {
  const dlg = document.getElementById('inq-dialog');
  const form = document.getElementById('inq-form');
  if (!dlg || !form) return;

  const trackInput = form.querySelector('[data-inq-track-val]');
  const companyLabel = form.querySelector('[data-inq-company-label]');
  const companyInput = form.elements.company;
  const detailsLabel = form.querySelector('[data-inq-details-label]');
  const detailsInput = form.elements.details;
  const submitBtn = form.querySelector('[data-inq-submit]');
  const msg = form.querySelector('[data-inq-msg]');

  const copy = {
    ai_lab: {
      companyLabel: 'AI lab or company',
      companyPh: 'Company or research team',
      detailsLabel: 'What model are you training or evaluating?',
      detailsPh: 'Share your modality (image, 3D, video, UI, voice), approximate volume, or timeline.',
    },
    publisher: {
      companyLabel: 'Game studio or ad network',
      companyPh: 'Studio or network name',
      detailsLabel: 'Tell us about your mobile game inventory',
      detailsPh: 'Share approximate monthly rewarded impressions, mediation stack (MAX, AdMob, LevelPlay), or regions.',
    },
    general: {
      companyLabel: 'Organization (optional)',
      companyPh: 'Company or fund',
      detailsLabel: 'How can we help?',
      detailsPh: 'Write a quick note and we will reply directly.',
    },
  };

  function setTrack(t) {
    const c = copy[t] || copy.ai_lab;
    trackInput.value = t;
    dlg.querySelectorAll('[data-inq-track]').forEach((b) => {
      b.classList.toggle('is-on', b.dataset.inqTrack === t);
    });
    companyLabel.textContent = c.companyLabel;
    companyInput.placeholder = c.companyPh;
    detailsLabel.textContent = c.detailsLabel;
    detailsInput.placeholder = c.detailsPh;
  }

  function openModal(track) {
    setTrack(track || 'ai_lab');
    msg.className = 'inq__msg';
    msg.textContent = '';
    if (typeof dlg.showModal === 'function') {
      dlg.showModal();
    } else {
      dlg.setAttribute('open', '');
    }
    setTimeout(() => form.elements.name.focus(), 60);
  }

  document.querySelectorAll('[data-open-inq]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(el.dataset.openInq);
    });
  });

  dlg.querySelectorAll('[data-inq-track]').forEach((b) => {
    b.addEventListener('click', () => setTrack(b.dataset.inqTrack));
  });

  dlg.querySelectorAll('[data-inq-close]').forEach((b) => {
    b.addEventListener('click', () => dlg.close());
  });

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.className = 'inq__msg';
    msg.textContent = '';

    const payload = {
      track: trackInput.value,
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      company: form.elements.company.value.trim(),
      details: form.elements.details.value.trim(),
      website: form.elements.website.value.trim(),
    };

    if (payload.name.length < 2) {
      msg.className = 'inq__msg is-err';
      msg.textContent = 'Please enter your name.';
      form.elements.name.focus();
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(payload.email)) {
      msg.className = 'inq__msg is-err';
      msg.textContent = 'Please enter a valid email address.';
      form.elements.email.focus();
      return;
    }
    if (payload.details.length < 6) {
      msg.className = 'inq__msg is-err';
      msg.textContent = 'Please add a short note about what you need.';
      form.elements.details.focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    try {
      const res = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not send right now. Please email hello@unroll.cc.');
      }
      form.reset();
      setTrack(payload.track);
      msg.className = 'inq__msg is-ok';
      msg.textContent = `Sent. We received your message and will reply to ${payload.email} from hello@unroll.cc.`;
    } catch (err) {
      msg.className = 'inq__msg is-err';
      msg.textContent = err.message || 'Could not send right now. Please email hello@unroll.cc.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send message';
    }
  });

  // Legal modal (Privacy & Terms)
  const legalDlg = document.getElementById('legal-dialog');
  if (legalDlg) {
    const legalTitle = legalDlg.querySelector('#legal-h');
    const legalK = legalDlg.querySelector('[data-legal-k]');
    const legalBody = legalDlg.querySelector('[data-legal-body]');
    const legalCopy = {
      privacy: {
        k: 'Privacy policy',
        title: 'Privacy',
        html: '<p class="inq__sub">When you contact us through unroll.cc or email <a href="mailto:hello@unroll.cc">hello@unroll.cc</a>, we store your name, work email, company, and message solely so our team can reply. We do not sell contact details or add you to mailing lists.</p><p class="inq__sub">Inside mobile game preference tasks, players are represented by internal identifiers rather than personal names, and tasks run strictly inside general-audience games excluding children.</p><p class="inq__sub">To request deletion of any inquiry data, write to <a href="mailto:hello@unroll.cc">hello@unroll.cc</a>.</p>',
      },
      terms: {
        k: 'Service terms',
        title: 'Terms',
        html: '<p class="inq__sub">Access to Unroll’s live human feedback API, SDK, custom task design, and mobile game publisher integrations is governed by individual service agreements between Unroll and each partner.</p><p class="inq__sub">Submitted evaluation pairs must comply with applicable law and mobile app store content guidelines. For full enterprise terms or security documentation, email <a href="mailto:hello@unroll.cc">hello@unroll.cc</a>.</p>',
      },
    };
    document.querySelectorAll('[data-open-legal]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        const item = legalCopy[el.dataset.openLegal] || legalCopy.privacy;
        legalK.textContent = item.k;
        legalTitle.textContent = item.title;
        legalBody.innerHTML = item.html;
        if (typeof legalDlg.showModal === 'function') legalDlg.showModal();
        else legalDlg.setAttribute('open', '');
      });
    });
    legalDlg.querySelectorAll('[data-legal-close]').forEach((b) => {
      b.addEventListener('click', () => legalDlg.close());
    });
    legalDlg.addEventListener('click', (e) => {
      if (e.target === legalDlg) legalDlg.close();
    });
  }
})();
