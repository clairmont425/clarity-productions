{
  const $ = (id) => document.getElementById(id), root = document.documentElement, S = window.ClarityStage;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- switch ----------
  const before = ['Missed call', 'Orders tracked by hand', 'Regulars go unnoticed', 'No posts this month', 'No marketing plan', 'One lead, gone cold'];
  const after = ['Answered and booked', 'Orders on their way', 'Regulars rewarded', 'Three videos ready', 'Ads and posts scheduled', 'New leads found'];
  const tags = [...$('tags').children], power = $('power');
  let on = false, touched = false;
  const flip = (v, now) => {
    on = v; root.classList.toggle('lit', v); S.setOn(v, now);
    power.setAttribute('aria-checked', v); power.lastElementChild.textContent = v ? 'AI is on' : 'Switch the AI on';
    tags.forEach((t, i) => setTimeout(() => { t.textContent = (on ? after : before)[i]; t.classList.toggle('ok', on); }, now ? 0 : v ? 500 + i * 260 : i * 80));
  };
  power.onclick = () => { touched = true; flip(!on); };
  S.onLabels = (pts, wide) => pts.forEach(([x, y], i) => {
    const w = tags[i].offsetWidth, lim = innerWidth - w - 8, k = Math.max(0, (wide - 0.6) / 0.4);
    tags[i].style.opacity = scrollY > innerHeight * 2 ? 0 : k;
    if (innerWidth < 860 && [1, 2, 5].includes(i)) tags[i].style.opacity = 0; // one label per floor on phones
    tags[i].style.transform = `translate(${Math.max(8, Math.min(lim, x - w / 2))}px,${y - 18}px)`;
  });
  if (!S.ok || calm) flip(true, true); else { flip(false, true); setTimeout(() => { if (!touched && scrollY < 80) flip(true); }, 2600); }

  // ---------- scroll drives the camera ----------
  const steps = [...document.querySelectorAll('.step')], show = $('show');
  const middle = (s) => s.getBoundingClientRect().top + scrollY + s.offsetHeight / 2 - innerHeight / 2;
  const shotAt = (y) => {
    const marks = [0, ...steps.map(middle), $('out').getBoundingClientRect().top + scrollY];
    let i = 0; while (i < marks.length - 2 && y > marks[i + 1]) i++;
    const f = Math.min(1, Math.max(0, (y - marks[i]) / (marks[i + 1] - marks[i])));
    return i + Math.min(1, Math.max(0, (f - 0.18) / 0.64));
  };
  let trip = 0; // above zero while a menu click is moving the page
  const track = () => {
    const y = scrollY;
    if (!trip) S.setShot(shotAt(y));
    if (y > innerHeight * 0.3 && !on) { touched = true; flip(true); }
    root.classList.toggle('inside', y > innerHeight * 0.3);
    root.classList.toggle('past', y > show.offsetTop + show.offsetHeight - 90);
  };
  addEventListener('scroll', track, { passive: true }); addEventListener('resize', track); track();
  const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? S.start() : S.stop())); seen.observe(show);
  document.addEventListener('visibilitychange', () => (document.hidden ? S.stop() : show.getBoundingClientRect().bottom > 0 && S.start()));

  // ---------- menu links ----------
  // The stage stays pinned behind the tour, so with the text cards tucked away the page can change place unseen
  // while the camera makes a single move. Sections below the tour then slide up with the same easing.
  let trips = 0;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const jump = (y) => scrollTo({ top: y, behavior: 'instant' });
  const glide = (y, ms, id) => new Promise((done) => {
    const from = scrollY, t0 = performance.now();
    const go = (now) => { if (id !== trip) return done(); const u = Math.min(1, Math.max(0, (now - t0) / ms)), k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; jump(from + (y - from) * k); u < 1 ? requestAnimationFrame(go) : done(); };
    requestAnimationFrame(go);
  });
  const land = () => { trip = 0; root.classList.remove('flying'); track(); };
  const travel = async (y) => {
    const id = trip = ++trips, end = show.offsetTop + show.offsetHeight - innerHeight, from = scrollY, live = () => id === trip;
    const inTour = from < end, toTour = y < end;
    if (inTour) {
      if (!on) { touched = true; flip(true); }
      root.classList.add('flying'); S.fly(toTour ? shotAt(y) : S.last, toTour ? 1.7 : 1.5);
      await wait(200); if (!live()) return;
      if (toTour) { jump(y); await wait(950); if (!live()) return; root.classList.remove('flying'); await wait(560); }
      else { jump(end); await wait(620); if (!live()) return; await glide(y, 1250, id); }
    } else if (toTour) {
      const ms = Math.min(1500, 900 + (from - end) * 0.12); root.classList.add('flying');
      const up = glide(end, ms, id); await wait(ms * 0.62); if (!live()) return; S.fly(shotAt(y), 1.8);
      await up; if (!live()) return; jump(y); await wait(700); if (!live()) return; root.classList.remove('flying'); await wait(560);
    } else await glide(y, Math.min(1500, 700 + Math.abs(y - from) * 0.18), id);
    if (live()) land();
  };
  // the visitor can take over at any moment
  ['wheel', 'touchstart', 'keydown'].forEach((n) => addEventListener(n, (e) => { if (trip && !(n === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Enter'].includes(e.key))) land(); }, { passive: true }));
  document.addEventListener('click', async (e) => {
    const a = e.target.closest('a[href^="#"]'), to = a && $(a.getAttribute('href').slice(1)); if (!to || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const y = to.id === 'top' ? 0 : to.id === 'systems' ? middle(steps[0]) : Math.min(to.getBoundingClientRect().top + scrollY - pad, root.scrollHeight - innerHeight);
    if (calm || !S.ok) { jump(y); track(); } else await travel(Math.round(y));
    to.tabIndex = -1; to.focus({ preventScroll: true });
  });

  // ---------- windows ----------
  const fill = (el, n) => {
    el.innerHTML = '<i></i>'.repeat(100);
    const w = [...el.children], order = w.map((_, i) => i).sort((a, b) => Math.abs(Math.sin(a * 12.99 + 4) * 43758.5) % 1 - Math.abs(Math.sin(b * 12.99 + 4) * 43758.5) % 1).slice(0, n);
    const go = (step) => order.forEach((k, i) => (step ? setTimeout(() => w[k].classList.add('lit'), i * step) : w[k].classList.add('lit')));
    if (calm) return go(0);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); go(n > 50 ? 18 : 95); } }, { threshold: 0.35 }); io.observe(el);
  };
  fill($('t76'), 76); fill($('t14'), 14);

  // ---------- shop slip prints one line at a time ----------
  const slip = document.querySelector('.slip');
  if (!calm) { slip.classList.add('wait'); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); slip.classList.remove('wait'); } }, { threshold: 0.3 }); io.observe(slip); }

  // ---------- industries ----------
  const days = {
    'Home services': [['7:30 am', 'Texts and paper decide who goes where', "Today's route and job notes are on each tech's phone"], ['11:00 am', 'Two calls ring out while you are on a roof', 'The voice agent answers, quotes your call-out fee and books both'], ['4:00 pm', 'Photos of the finished job sit in your camera roll', 'They become a before-and-after post for you to approve'], ['8:00 pm', 'You write invoices at the kitchen table', 'Invoices went out when each job was marked done']],
    'Cafes and restaurants': [['6:30 am', 'Your holiday hours are wrong online again', 'Hours are updated everywhere you are listed'], ['10:00 am', 'Happy regulars leave without a review', 'A QR card on the table opens your review page'], ['12:30 pm', 'Paper punch cards get lost and regulars go unnoticed', 'Every visit is counted, and the reward unlocks on its own'], ['2:00 pm', 'The menu, sign and posts all look different', 'One brand kit makes every new piece match'], ['5:00 pm', 'Reviews sit without an answer', 'Replies are drafted for you to approve']],
    'Real estate': [['8:00 am', 'New inquiries wait until after the first showing', 'Each one gets a reply and a tour time within minutes'], ['10:00 am', 'A listing video needs a crew and a week', 'Your listing photos become a finished video for review'], ['2:00 pm', 'You rewrite the same listing for four sites', 'One description is adapted to every site'], ['6:00 pm', 'Old contacts sit untouched in a spreadsheet', 'Follow-ups are drafted for the people most worth calling']],
    'Clinics and salons': [['8:45 am', 'The front desk opens to a full voicemail box', 'Overnight callers already have appointments'], ['12:00 pm', 'A no-show leaves an empty hour', 'The waitlist is texted and the slot is filled'], ['3:00 pm', 'Intake forms are typed in by hand', 'Forms are read and entered for staff to check'], ['5:30 pm', 'Asking for reviews is forgotten again', 'Happy clients get a polite request the same day']],
    'Ad agencies': [['9:00 am', 'A new brief means a day of research', 'A first research pack is waiting for the strategist'], ['11:30 am', 'One concept takes a week to mock up', 'Several rough cuts are ready to react to by the afternoon'], ['3:00 pm', 'Someone resizes the same ad for hours', 'Every size and caption version is generated for checking'], ['5:00 pm', 'Client reports are built by copy and paste', 'Reports are drafted from live numbers']],
    'Online shops': [['8:00 am', 'You check five dashboards for problems', 'One summary lists the orders that need you'], ['10:00 am', 'A new product needs a photo shoot', 'Product shots and a short ad are ready to review'], ['1:00 pm', '"Where is my order?" fills the inbox', 'Tracking questions are answered from real order data'], ['4:00 pm', 'A return request means digging through old messages', 'The order, photos and your policy are pulled together for you to approve'], ['7:00 pm', 'Late shipments surface when buyers complain', 'Delays are flagged before the customer notices']],
  };
  const names = Object.keys(days), bar = document.querySelector('.tabs'), day = $('day');
  bar.innerHTML = names.map((n, i) => `<button type="button" role="tab" id="tab-${i}" aria-controls="day" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${n}</button>`).join('');
  $('f-type').innerHTML = [...names, 'Something else'].map((n) => `<option>${n}</option>`).join('');
  const pick = (i, focus) => {
    [...bar.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; if (k === i && focus) b.focus(); });
    day.setAttribute('aria-labelledby', 'tab-' + i); $('f-type').selectedIndex = i;
    day.innerHTML = '<div class="hour heads"><span></span><span>Today</span><span></span><span>With AI built in</span></div>' + days[names[i]].map(([t, a, b]) => `<div class="hour"><time>${t}</time><div class="was">${a}</div><svg viewBox="0 0 56 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H20L48 30 20 60H0Z" fill="#ddd4c5"/></svg><div class="now">${b}</div></div>`).join('');
    if (!calm) [...day.querySelectorAll('.now')].forEach((n, k) => n.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, delay: k * 110, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
  };
  bar.onclick = (e) => { const i = [...bar.children].indexOf(e.target.closest('button')); if (i >= 0) pick(i); };
  bar.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick(([...bar.children].findIndex((b) => b.tabIndex === 0) + d + names.length) % names.length, true); } };
  pick(0);

  // ---------- contact ----------
  // Only the published site sends. Web3Forms forwards to Nico's inbox; its key is meant to be public.
  const LIVE_HOSTS = ['ai.clairmontmedia.com', 'clairmont425.github.io'], INBOX = 'Clairmont425@gmail.com', KEY = '2516bf94-812d-4d25-9faf-cd9f5f2adf04';
  const form = $('ask'), note = $('f-note'), send = form.querySelector('button');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const bad = [...form.querySelectorAll('[required]')].filter((f) => { const no = !f.checkValidity(); f.setAttribute('aria-invalid', no); return no; });
    if (bad.length) { note.textContent = 'Please add your name, a valid email and a short description.'; bad[0].focus(); return; }
    if ($('f-trap').value) return;
    if (!LIVE_HOSTS.includes(location.hostname)) { note.textContent = 'This is a preview, so nothing was sent.'; return; }
    send.disabled = true; note.textContent = 'Sending…';
    try {
      const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), _honey: undefined, access_key: KEY, subject: 'Clarity website inquiry', from_name: 'Clarity website' }) });
      const d = await r.json(); if (!r.ok || String(d.success) !== 'true') throw new Error(d.message || r.status);
      form.reset(); note.textContent = 'Sent. Nico will reply by email.';
    } catch (err) { note.textContent = `That didn't send. Please email ${INBOX} or call (425) 299-0029.`; }
    send.disabled = false;
  };
}
