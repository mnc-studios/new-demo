/* MNC Studios: page behaviour (header, headings, drips, form) */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const params = new URLSearchParams(location.search);

  const T = document.documentElement.lang === 'es'
    ? { menu: 'Menú', close: 'Cerrar', add: n => `Escriba su ${n} para que podamos responderle.`, email: 'El correo debe tener una @ y un dominio.' }
    : { menu: 'Menu', close: 'Close', add: n => `Add your ${n} so we can reply.`, email: 'This email needs an @ and a domain.' };

  // Review mode (?review) highlights content that still needs confirming
  if (params.has('review')) {
    document.documentElement.classList.add('review');
    $$('a[href*=".html"]').forEach(a => { const u = new URL(a.href); u.searchParams.set('review', ''); a.href = u; });
  }

  // Header takes the colour of the scene beneath it; drips lengthen as they scroll in, then draw back up
  const header = $('.site-header'), scenes = $$('[data-bg]'), drips = $$('.drip');
  let queued = false;
  const onScroll = () => {
    queued = false;
    let cur = scenes[0];
    for (const s of scenes) if (s.getBoundingClientRect().top <= 40) cur = s;
    if (cur) { header.style.setProperty('--hb', cur.dataset.bg); header.classList.toggle('on-dark', cur.hasAttribute('data-dark')); }
    if (reduce) for (const d of drips) d.style.visibility = d.parentElement.getBoundingClientRect().top < 160 ? 'hidden' : '';
    else for (const d of drips) { const y = d.parentElement.getBoundingClientRect().top; d.style.setProperty('--d', Math.max(0, Math.min(1, (innerHeight - y) / innerHeight * 2.2, (y - 60) / innerHeight * 3.2))); }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); onScroll();

  // Mobile menu
  const nav = $('.nav'), toggle = $('.menu-toggle');
  const setMenu = open => { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); toggle.textContent = open ? T.close : T.menu; };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('.nav-links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  // Also close on a tap outside, when focus moves on, and when the wide menu takes over
  addEventListener('pointerdown', e => { if (nav.classList.contains('open') && !nav.contains(e.target)) setMenu(false); });
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) setMenu(false); });
  matchMedia('(max-width:860px)').addEventListener('change', () => setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });

  // Headings arrive thin and gain weight letter by letter. Letter widths are fixed first so
  // lines never jump; screen readers get the full sentence; the plain text is restored after.
  const thicken = h => {
    const txt = h.textContent, sr = document.createElement('span'), vis = document.createElement('span');
    const range = document.createRange(), node = h.firstChild, widths = []; let at = 0;
    if (h.childNodes.length !== 1 || node.nodeType !== 3) { h.classList.add('in'); return; }
    const words = txt.split(' ');
    const measure = (i, n) => { range.setStart(node, i); range.setEnd(node, i + n); return range.getBoundingClientRect().width; };
    words.forEach(w => { widths.push([...w].map((_, k) => measure(at + k, 1))); at += w.length + 1; });
    sr.className = 'sr-only'; sr.textContent = txt; vis.setAttribute('aria-hidden', 'true'); vis.className = 'thick';
    let n = 0; const step = Math.min(22, 200 / txt.length); // last letter starts within 200ms
    words.forEach((w, i) => { const s = document.createElement('span'); s.className = 'w';
      [...w].forEach((ch, k) => { const c = document.createElement('i'); c.textContent = ch; c.style.width = widths[i][k] + 'px'; c.style.animationDelay = n++ * step + 'ms'; s.append(c); }); vis.append(s, ' '); });
    h.replaceChildren(sr, vis); h.classList.add('in');
    setTimeout(() => { h.textContent = txt; }, n * step + 600);
  };
  if (!reduce) Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 1200))]).then(() => {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.matches('h1,h2') ? thicken(e.target) : e.target.classList.add('in'); }), { threshold: .2, rootMargin: '0px 0px -6% 0px' });
    $$('.txt,.rows,.cols').forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
    $$('.txt h1,.txt h2,.txt p,.txt .acts,.rows,.cols').forEach(e => io.observe(e));
  });

  // Language link: stay on the same part of the page, with the same service chosen
  $('.lang')?.addEventListener('click', e => { const u = new URL(e.currentTarget.href); u.search = location.search; u.hash = location.hash; e.currentTarget.href = u; });

  // Detail blocks (.more) open in a side panel
  const block = id => document.getElementById('more-' + id);
  const panel = document.createElement('dialog'); panel.className = 'panel'; panel.setAttribute('aria-labelledby', 'panel-title');
  panel.innerHTML = '<button class="panel-close" type="button"></button><div class="panel-body"></div>'; document.body.append(panel);
  $('.panel-close', panel).textContent = T.close; $('.panel-close', panel).addEventListener('click', () => panel.close());
  panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });   // a click outside the panel lands on the dialog itself
  const openPanel = m => { const body = $('.panel-body', panel); body.replaceChildren(...[...m.children].map(c => c.cloneNode(true))); $('h2', body).id = 'panel-title';
    panel.style.background = m.style.background; panel.classList.toggle('dark', m.classList.contains('dark')); panel.showModal(); panel.scrollTop = 0; };
  $$('[data-more]').forEach(a => a.addEventListener('click', e => {
    const b = block(a.dataset.more); if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); openPanel(b);
  }));
  // Clicking a picture opens the detail of its scene
  $$('.scene>canvas').forEach(cv => { const a = $('.txt .acts [data-more],.mid [data-more]', cv.parentElement); if (a) { cv.style.cursor = 'pointer'; cv.addEventListener('click', () => a.click()); } });
  // A link such as about.html#more-why opens that detail straight away
  { const b = location.hash.startsWith('#more-') && document.getElementById(location.hash.slice(1)); if (b) openPanel(b); }

  // Pre-select a service from ?service=
  if (params.get('service')) { const r = document.getElementById('i-' + params.get('service')); if (r) r.checked = true; }

  // Contact form (front end only; connect a form service before launch)
  const form = $('#inquiry');
  if (form) {
    const validate = f => {
      const input = $('input,textarea', f); let msg = '';
      if (input.required && !input.value.trim()) msg = T.add(f.dataset.name);
      else if (input.type === 'email' && input.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) msg = T.email;
      f.classList.toggle('invalid', !!msg); $('.err', f).textContent = msg; input.setAttribute('aria-invalid', !!msg);
      return !msg;
    };
    const fields = $$('.field[data-name]', form);
    fields.forEach(f => { const i = $('input', f); i.addEventListener('blur', () => { if (i.value) validate(f); }); i.addEventListener('input', () => { if (f.classList.contains('invalid')) validate(f); }); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const bad = fields.filter(f => !validate(f));
      if (bad.length) { $('input', bad[0]).focus(); return; }
      form.closest('.form').classList.add('sent'); $('.success h2').focus();
    });
  }
  $$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
})();
