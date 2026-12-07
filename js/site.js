/* C4 Fitness Yard — site behaviour (v2). Data lives in js/config.js. */
(() => {
  'use strict';
  const C = window.C4;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const page = document.body.dataset.page || 'home';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const small = () => innerWidth < 761;
  const ss = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} } };
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  window.C4_BOOT = true;

  const ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.14 6.44 2.14 11.9c0 1.75.46 3.45 1.32 4.95L2.05 22l5.28-1.38a9.86 9.86 0 0 0 4.71 1.2c5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.95-4.37-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36l.55.01c.18.01.42-.07.65.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.09.2-.14.32-.28.49l-.42.49c-.14.14-.28.29-.12.57.16.29.72 1.18 1.54 1.91 1.06.94 1.95 1.23 2.23 1.37.28.15.44.12.6-.07.17-.2.7-.81.88-1.09.19-.29.37-.24.63-.14.25.09 1.62.76 1.9.9.28.15.46.22.53.34.07.12.07.68-.17 1.34z"/></svg>',
    arr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* same markup the pages use: rolling label + icon disk + sweeping fill */
  const btn = (label, href, cls = 'btn btn--acc btn--sm', icon = ICON.arr, attrs = '') =>
    `<a class="${cls}" href="${esc(href)}" ${attrs}><span class="btn-l"><span>${label}</span><span aria-hidden="true">${label}</span></span><span class="btn-fill" aria-hidden="true"></span><span class="btn-i" aria-hidden="true">${icon}${icon}</span></a>`;
  const waBtn = (text, label = 'Ask on WhatsApp') => btn(label, C.wa(text), 'btn btn--wa btn--sm', ICON.wa, 'target="_blank" rel="noopener"');

  /* ================= sound: soft, tuned, no whooshes =================
     tick = a felt tap on hover · tap = wooden click · plate = two iron plates kissing (big actions)
     open/close = a quiet bell pair · theme = low body + bell. Off until the visitor turns it on. */
  const Snd = (() => {
    let ctx = null, bus = null, on = ls.get('c4-sound') === '1', last = 0;
    const ensure = () => {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); bus = ctx.createGain(); bus.gain.value = .55;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4;
      bus.connect(comp); comp.connect(ctx.destination); return ctx;
    };
    const tone = (f, dur, vol, type = 'sine', when = 0, glide) => {
      const c = ensure(); if (!c) return;
      const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + .02);
    };
    const knock = (freq, q, vol, len, when = 0) => {
      const c = ensure(); if (!c) return;
      const t = c.currentTime + when, n = Math.floor(c.sampleRate * len), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(bus); s.start(t);
    };
    const bell = (f, vol, len = 1.2, when = 0) => [[1, 1], [2.76, .3], [5.4, .1]].forEach(([m, a]) => tone(f * m, len / (m > 1 ? m * .8 : 1), vol * a, 'sine', when));
    const plate = (vol = .14, when = 0) => { [[523, 1], [1347, .45], [2512, .22], [3790, .1]].forEach(([f, a]) => tone(f, .55, vol * a, 'sine', when)); knock(3200, 1.4, vol * .9, .03, when); };
    return {
      get on() { return on; },
      set(v) { on = !!v; ls.set('c4-sound', on ? '1' : '0'); if (on) { ensure(); bell(784, .09, 1.4); bell(1175, .06, 1.2, .08); } },
      tick() { if (!on || !fine) return; const n = performance.now(); if (n - last < 70) return; last = n; knock(2400, 6, .05, .018); },
      tap() { if (!on) return; knock(1700, 3, .18, .035); tone(660, .07, .04, 'triangle'); },
      plate() { if (!on) return; plate(); },
      open() { if (!on) return; bell(659, .07, 1); bell(988, .05, .9, .07); knock(1400, 2, .06, .03); },
      close() { if (!on) return; bell(494, .06, .8); },
      theme(t) { if (!on) return; if (t === 'light') { bell(880, .08, 1.3); bell(1319, .05, 1.1, .08); } else { tone(130, .35, .12, 'sine', 0, 70); bell(392, .06, 1.3, .05); } },
      ok() { if (!on) return; [0, .07, .14].forEach((w, i) => tone([784, 988, 1319][i], .4, .06, 'sine', w)); },
      send() { if (!on) return; knock(2000, 4, .1, .025); knock(2600, 4, .07, .02, .05); }
    };
  })();
  window.C4Sound = Snd;
  document.addEventListener('pointerover', e => { const t = e.target.closest('.btn,.icon-btn,[data-pop],.seg button,.tabs button,.filters button,.opt'); if (t && !t.contains(e.relatedTarget)) Snd.tick(); });
  document.addEventListener('click', e => {
    const t = e.target.closest('a,button,label.opt'); if (!t) return;
    if (t.matches('.btn--wa,.wa-fab,.btn--acc')) Snd.plate(); else if (!t.matches('[data-sound-btn],[data-theme-btn],[data-pop]')) Snd.tap();
  }, true);

  /* ================= theme (bottom-left switch) ================= */
  const meta = $('meta[name="theme-color"]');
  function setTheme(t, sound) {
    root.dataset.theme = t; ls.set('c4-theme', t);
    if (meta) meta.content = t === 'light' ? '#f4f2ec' : '#090c0a';
    $$('[data-theme-btn]').forEach(b => { b.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode'); b.setAttribute('aria-pressed', String(t === 'light')); });
    if (sound) Snd.theme(t);
  }
  setTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  $$('[data-theme-btn]').forEach(b => b.addEventListener('click', () => {
    const t = root.dataset.theme === 'light' ? 'dark' : 'light';
    if (document.startViewTransition && !reduce) document.startViewTransition(() => setTheme(t, true)); else setTheme(t, true);
  }));
  const sb = $('[data-sound-btn]');
  if (sb) {
    const paint = () => { sb.setAttribute('aria-pressed', String(Snd.on)); sb.setAttribute('aria-label', Snd.on ? 'Turn sound off' : 'Turn sound on'); };
    paint(); sb.addEventListener('click', () => { Snd.set(!Snd.on); paint(); });
  }

  /* ================= contact links ================= */
  const pageName = { home: 'the home page', membership: 'the membership page', yard: 'the yard page', fuelup: 'the FuelUp page', visit: 'the visit page', '404': 'the website' }[page] || 'the website';
  const wireContacts = (scope = document) => {
    $$('[data-wa]', scope).forEach(a => { const t = a.dataset.wa || 'Assalam o Alaikum! I saw C4 Fitness Yard on ' + pageName + ' and want to know more.'; a.href = C.wa(t); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-tel]', scope).forEach(a => { a.href = C.tel(); });
    $$('[data-maps]', scope).forEach(a => { const b = C.branch(a.dataset.maps) || C.branches[0]; a.href = b.maps; a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-phone]', scope).forEach(e => { e.textContent = C.phoneLocal; });
    $$('[data-email]', scope).forEach(a => { a.href = 'mailto:' + C.email; if (!a.children.length && !a.textContent.trim()) a.textContent = C.email; });
    $$('[data-ig]', scope).forEach(a => { a.href = C.instagram; a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-threads]', scope).forEach(a => { a.href = C.threads; a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-fb]', scope).forEach(a => { if (C.facebook) { a.href = C.facebook; a.target = '_blank'; a.rel = 'noopener'; } else a.remove(); });
  };
  wireContacts();
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ================= preloader / page curtain ================= */
  const lift = () => root.classList.remove('ld-on', 'pt-on');
  function preloader() {
    const l = $('.ldr');
    if (!l || !root.classList.contains('ld-on')) return Promise.resolve();
    ss.set('c4-seen', '1');
    return new Promise(res => {
      const burn = $('.ldr__burn', l), spark = $('.ldr__spark', l), lit = $('.ldr__mark .lit', l), n = $('#ldN', l), flash = $('.ldr__flash', l);
      const dur = reduce ? 300 : 1900, t0 = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 2.2);
        burn.style.width = e * 100 + '%'; spark.style.left = e * 100 + '%';
        lit.style.clipPath = 'inset(0 ' + (100 - e * 100) + '% 0 0)';
        n.textContent = String(Math.round(e * 100)).padStart(3, '0');
        if (p < 1) return requestAnimationFrame(tick);
        flash.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
        setTimeout(() => {
          l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).onfinish = () => { lift(); res(); };
          $('.ldr__stage', l).animate([{ transform: 'none' }, { transform: 'scale(1.25)', filter: 'blur(6px)' }], { duration: 600, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' });
        }, reduce ? 0 : 220);
      };
      requestAnimationFrame(tick);
    });
  }
  function curtainIn() {
    if (!root.classList.contains('pt-on')) return;
    const cur = $('.curtain'); if (!cur) return lift();
    const [a, b] = $$('i', cur), img = $('img', cur);
    ss.set('c4-pt', '');
    if (reduce) return lift();
    img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
    b.animate([{ transform: 'skewX(-12deg) translateX(0)' }, { transform: 'skewX(-12deg) translateX(130%)' }], { duration: 720, delay: 100, easing: 'cubic-bezier(.87,0,.13,1)', fill: 'forwards' }).onfinish = lift;
    a.style.transform = 'skewX(-12deg) translateX(-130%)';
  }
  function curtainOut(href) {
    const cur = $('.curtain'); if (!cur || reduce) { location.href = href; return; }
    const [a, b] = $$('i', cur), img = $('img', cur);
    cur.style.visibility = 'visible';
    a.animate([{ transform: 'skewX(-12deg) translateX(-130%)' }, { transform: 'skewX(-12deg) translateX(0)' }], { duration: 480, easing: 'cubic-bezier(.87,0,.13,1)', fill: 'forwards' });
    b.animate([{ transform: 'skewX(-12deg) translateX(-130%)' }, { transform: 'skewX(-12deg) translateX(0)' }], { duration: 520, delay: 80, easing: 'cubic-bezier(.87,0,.13,1)', fill: 'forwards' }).onfinish = () => {
      img.style.opacity = 1; ss.set('c4-pt', '1'); location.href = href;
    };
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || /^(tel|mailto):/.test(a.href)) return;
    if (u.pathname === location.pathname && u.hash) return;
    if (u.pathname === location.pathname && !u.hash) { e.preventDefault(); return; }
    e.preventDefault(); curtainOut(u.href);
  });
  addEventListener('pageshow', e => { if (e.persisted) { lift(); const c = $('.curtain'); if (c) { c.style.visibility = ''; $$('i', c).forEach(i => i.getAnimations().forEach(x => x.cancel())); $('img', c).style.opacity = ''; } } });

  /* ================= smooth scroll (desktop only — phones keep native momentum) ================= */
  let lenis = null;
  if (!reduce && fine && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = a.getAttribute('href'); if (t.length < 2) return;
    const el = $(t); if (!el) return; e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: -20 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ================= nav + menu ================= */
  const nav = $('.nav'), menu = $('#menu'), mt = $('.menu-t');
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open); menu.setAttribute('aria-hidden', !open); mt.setAttribute('aria-expanded', open);
    $('.t', mt).textContent = open ? 'Close' : 'Menu';
  }
  mt && mt.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('click', e => { if (menu && menu.classList.contains('is-open') && !e.target.closest('#menu,.menu-t')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeChat(); closeLb(); Pop.close(); } });

  /* ================= one scroll loop for everything scroll-linked ================= */
  const prog = $('.progress');
  const drifts = $$('[data-drift]').map(el => ({ el, track: $('.drift__track', el), dir: +el.dataset.drift || -1, on: false, max: 0 }));
  const cols = $$('[data-par]').map(el => ({ el, k: +el.dataset.par, on: false }));
  const vis = new IntersectionObserver(es => es.forEach(e => { const o = e.target._o; if (o) o.on = e.isIntersecting; }), { rootMargin: '120px 0px' });
  drifts.forEach(d => { d.el._o = d; vis.observe(d.el); });
  cols.forEach(c => { c.el._o = c; vis.observe(c.el); });
  const measure = () => { drifts.forEach(d => { d.max = Math.max(0, d.track.scrollWidth - d.el.clientWidth); }); frame(); };
  addEventListener('resize', measure); addEventListener('load', measure);
  let lastY = scrollY, ticking = false;
  const yard = $('.yard');
  let yardScroll = () => {};
  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight, H = document.documentElement.scrollHeight - vh;
    if (prog) prog.style.setProperty('--p', H > 0 ? (y / H).toFixed(4) : 0);
    if (nav && !(menu && menu.classList.contains('is-open'))) {
      if (y > 260 && y > lastY + 4) nav.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 260) nav.classList.remove('is-hidden');
    }
    lastY = y;
    if (!reduce) {
      drifts.forEach(d => {
        if (!d.on || !d.max) return;
        const r = d.el.getBoundingClientRect(), p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        d.track.style.setProperty('--x', (d.dir < 0 ? -p * d.max : -(1 - p) * d.max).toFixed(1) + 'px');
      });
      cols.forEach(c => {
        if (!c.on) return;
        const r = c.el.parentNode.getBoundingClientRect(), p = (vh - r.top) / (vh + r.height) - .5;
        c.el.style.setProperty('--y', (p * c.k * (small() ? .5 : 1)).toFixed(1) + 'px');
      });
    }
    yardScroll();
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });

  /* ================= reveals + count-ups ================= */
  function countUp(el) {
    const to = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (reduce) { el.textContent = pre + to.toLocaleString('en-PK') + suf; return; }
    const t0 = performance.now(), dur = 1400 + Math.min(900, to);
    const step = n => { const p = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = pre + Math.round(to * e).toLocaleString('en-PK') + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add('is-in'); io.unobserve(el);
    $$('[data-count]', el).forEach(countUp);
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rise],[data-fade],.facts').forEach(el => io.observe(el));

  /* ================= 3D tilt + spotlight (mouse only) ================= */
  const tiltOn = el => {
    const max = +el.dataset.tilt || 6;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.classList.add('tilting');
      el.style.transform = `perspective(900px) rotateX(${((.5 - y) * max).toFixed(2)}deg) rotateY(${((x - .5) * max).toFixed(2)}deg) translateZ(0)`;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.classList.remove('tilting'); el.style.transform = ''; });
  };
  if (fine && !reduce) {
    $$('[data-tilt]').forEach(tiltOn);
    $$('[data-spot]:not([data-tilt])').forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    }));
  }

  /* ================= hero video: wide cut on landscape, tall cut on portrait ================= */
  const hv = $('.hero video[data-wide]');
  if (hv) {
    const pick = () => {
      const tall = innerWidth / innerHeight < .9, src = tall ? hv.dataset.tall : hv.dataset.wide;
      if (hv.dataset.cur === src) return;
      hv.dataset.cur = src; hv.poster = (tall ? hv.dataset.tallPoster : hv.dataset.widePoster) || '';
      hv.src = src; hv.load(); const p = hv.play(); p && p.catch(() => {});
    };
    pick(); addEventListener('resize', () => { clearTimeout(hv._t); hv._t = setTimeout(pick, 200); });
    new IntersectionObserver(es => { es[0].isIntersecting ? hv.play().catch(() => {}) : hv.pause(); }).observe(hv);
  }
  /* preview loops: mouse devices only, and only on screen. Phones see posters (lag-free). */
  if (fine) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.addEventListener('loadeddata', () => v.classList.add('is-ready'), { once: true }); } const p = v.play(); p && p.catch(() => {}); }
      else v.pause();
    }), { rootMargin: '150px' });
    $$('video[data-loop]').forEach(v => { v.muted = true; v.loop = true; v.playsInline = true; vio.observe(v); });
  }

  /* click-to-load maps */
  $$('[data-embed]').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = b.dataset.embed; f.title = b.dataset.title || 'Map'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    b.replaceWith(f);
  }));

  /* ================= nearest branch ================= */
  $$('[data-near]').forEach(b => b.addEventListener('click', () => {
    const out = $(b.dataset.near);
    if (!navigator.geolocation) { out.textContent = 'Location is not available on this device.'; return; }
    out.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: la, longitude: lo } = pos.coords;
      const km = x => { const R = 6371, r = v => v * Math.PI / 180, dLa = r(x.lat - la), dLo = r(x.lng - lo); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(la)) * Math.cos(r(x.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
      const list = C.branches.map(x => ({ x, d: km(x) })).sort((p, q) => p.d - q.d), n = list[0];
      out.innerHTML = '<b>' + n.x.name + '</b> is closer — about ' + n.d.toFixed(1) + ' km away. ' + list[1].x.name + ' is ' + list[1].d.toFixed(1) + ' km.';
      $$('[data-branch]').forEach(c => c.classList.toggle('is-near', c.dataset.branch === n.x.id));
      const go = $('[data-branch="' + n.x.id + '"]'); go && go.scrollIntoView({ behavior: 'smooth', block: 'center' });
      Snd.ok();
    }, () => { out.textContent = 'Location was not shared — both branches are below with directions.'; }, { timeout: 9000, maximumAge: 600000 });
  }));

  /* ================= segmented switch (gents / ladies) with a sliding thumb ================= */
  $$('[data-seg]').forEach(seg => {
    const scope = $(seg.dataset.seg), bs = $$('button', seg);
    seg.style.setProperty('--n', bs.length);
    seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      bs.forEach(x => x.setAttribute('aria-pressed', x === b)); seg.style.setProperty('--i', bs.indexOf(b));
      $$('[data-for]', scope).forEach(p => { p.hidden = p.dataset.for !== b.dataset.v; });
    });
  });

  /* ================= pop-ups (grow from the card; bottom sheet on phones) ================= */
  const Pop = (() => {
    let el = null, from = null, lastFocus = null;
    const build = () => {
      el = document.createElement('div'); el.className = 'pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.hidden = true;
      el.innerHTML = '<div class="pop__card"><i class="pop__grab" aria-hidden="true"></i><button type="button" class="pop__x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="pop__img" hidden></div><div class="pop__in"><span class="pop__k" aria-hidden="true"></span><span class="pop__kk"></span><b class="pop__t"></b><div class="pop__b"></div><div class="pop__a"></div></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target === el || e.target.closest('.pop__x')) close(); });
      let sy = null; const card = $('.pop__card', el);
      card.addEventListener('touchstart', e => { sy = card.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
      card.addEventListener('touchmove', e => { if (sy == null) return; const d = e.touches[0].clientY - sy; if (d > 0) card.style.transform = `translateY(${d}px)`; }, { passive: true });
      card.addEventListener('touchend', e => { if (sy == null) return; const d = e.changedTouches[0].clientY - sy; card.style.transform = ''; sy = null; if (d > 110) close(); });
      el.addEventListener('keydown', e => {
        if (e.key !== 'Tab') return;
        const f = $$('a[href],button', el), k = f.indexOf(document.activeElement);
        if (e.shiftKey && k <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && k === f.length - 1) { e.preventDefault(); f[0].focus(); }
      });
    };
    const fromRect = (r, c) => { const b = c.getBoundingClientRect(); return `translate(${(r.left + r.width / 2) - (b.left + b.width / 2)}px,${(r.top + r.height / 2) - (b.top + b.height / 2)}px) scale(${Math.max(.25, Math.min(r.width / b.width, 1))},${Math.max(.2, Math.min(r.height / b.height, 1))})`; };
    function open(o) {
      if (!el) build(); lastFocus = document.activeElement; from = o.from || null;
      $('.pop__t', el).textContent = o.title || '';
      const kk = $('.pop__kk', el); kk.textContent = o.kicker || ''; kk.hidden = !o.kicker;
      const im = $('.pop__img', el); im.innerHTML = ''; im.hidden = !o.img;
      if (o.img) im.innerHTML = /\.mp4$/.test(o.img) ? `<video src="${esc(o.img)}" muted loop playsinline autoplay></video>` : `<img src="${esc(o.img)}" alt="">`;
      $('.pop__b', el).innerHTML = o.html || '';
      const a = $('.pop__a', el); a.innerHTML = o.actions || ''; a.hidden = !o.actions;
      wireContacts(el);
      el.setAttribute('aria-label', o.title || 'Details'); el.hidden = false; root.classList.add('pop-lock'); lenis && lenis.stop();
      const card = $('.pop__card', el); card.scrollTop = 0;
      if (from && !reduce && !small() && card.animate) {
        el.classList.add('in');
        card.animate([{ transform: fromRect(from.getBoundingClientRect(), card), opacity: .2, borderRadius: '30px' }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.9,.25,1.12)' });
        $$('.pop__kk,.pop__t,.pop__b>*,.pop__a>*', el).forEach((x, k) => x.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 140 + k * 40, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
      } else requestAnimationFrame(() => el.classList.add('in'));
      $('.pop__x', el).focus({ preventScroll: true }); Snd.open();
    }
    function close() {
      if (!el || el.hidden) return;
      const card = $('.pop__card', el);
      const done = () => { el.hidden = true; root.classList.remove('pop-lock'); lenis && lenis.start(); $('.pop__img', el).innerHTML = ''; lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); };
      el.classList.remove('in'); Snd.close();
      if (from && !reduce && !small() && card.animate && document.contains(from)) card.animate([{ transform: 'none', opacity: 1 }, { transform: fromRect(from.getBoundingClientRect(), card), opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.7,0,.84,0)' }).onfinish = done;
      else setTimeout(done, 300);
    }
    return { open, close };
  })();
  window.C4Pop = Pop;
  function openFromCard(card) {
    const tpl = $('template', card); if (!tpl) return;
    const wrap = document.createElement('div'); wrap.append(tpl.content.cloneNode(true));
    const acts = $('.pop-acts', wrap); let actions = ''; if (acts) { actions = acts.innerHTML; acts.remove(); }
    Pop.open({ title: card.dataset.pop, kicker: card.dataset.popK, img: card.dataset.popImg, html: wrap.innerHTML, actions, from: card });
  }
  document.addEventListener('click', e => {
    const card = e.target.closest('[data-pop]'); if (!card) return;
    if (e.target.closest('a[href]:not([data-pop]),button:not([data-pop]),.qty')) return;
    e.preventDefault(); openFromCard(card);
  });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-pop]')) { e.preventDefault(); openFromCard(e.target); } });

  /* ================= lightbox (photos + reels) ================= */
  const lb = $('.lb');
  let lbItems = [], lbI = 0;
  function showLb(i) {
    lbI = (i + lbItems.length) % lbItems.length;
    const it = lbItems[lbI], st = $('.lb__stage', lb); st.innerHTML = '';
    if (it.dataset.video) { const v = document.createElement('video'); v.src = it.dataset.video; v.controls = true; v.autoplay = true; v.playsInline = true; v.loop = true; v.poster = it.dataset.poster || ''; st.append(v); }
    else { const im = new Image(); im.src = it.dataset.full || $('img', it).src; im.alt = $('img', it) ? $('img', it).alt : ''; st.append(im); }
    $('.lb__cap', lb).textContent = it.dataset.cap || '';
  }
  function openLb(el) {
    if (!lb) return;
    const group = el.closest('[data-lb-group]');
    lbItems = group ? $$('[data-lb]', group).filter(x => !x.hidden) : [el];
    showLb(lbItems.indexOf(el)); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lenis && lenis.stop(); Snd.open();
    $('.lb__x', lb).focus();
  }
  function closeLb() { if (!lb || !lb.classList.contains('is-open')) return; lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); $('.lb__stage', lb).innerHTML = ''; lenis && lenis.start(); Snd.close(); }
  document.addEventListener('click', e => { const t = e.target.closest('[data-lb]'); if (t) { e.preventDefault(); openLb(t); } });
  if (lb) {
    $('.lb__x', lb).addEventListener('click', closeLb);
    $('.lb__nav--p', lb).addEventListener('click', () => showLb(lbI - 1));
    $('.lb__nav--n', lb).addEventListener('click', () => showLb(lbI + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (!lb.classList.contains('is-open')) return; if (e.key === 'ArrowLeft') showLb(lbI - 1); if (e.key === 'ArrowRight') showLb(lbI + 1); });
  }

  /* ================= gallery filters ================= */
  $$('[data-filter]').forEach(f => {
    const grid = $(f.dataset.filter);
    f.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      grid.classList.toggle('is-short', b.dataset.v === 'all' && !grid.dataset.open); const mr = $('[data-more]'); if (mr) mr.hidden = b.dataset.v !== 'all' || !!grid.dataset.open;
      $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('.tile', grid).forEach(t => { t.hidden = b.dataset.v !== 'all' && !t.dataset.tags.split(' ').includes(b.dataset.v); });
    });
  });

  $$('[data-more]').forEach(b => b.addEventListener('click', () => { const g = $(b.dataset.more); g.classList.remove('is-short'); g.dataset.open = '1'; b.hidden = true; measure(); }));

  /* ================= plan builder ================= */
  const bf = $('#builder');
  if (bf) {
    const P = C.plans;
    const els = { base: $('#b-base'), add: $('#b-add'), lines: $('#sum-lines'), total: $('#sum-total'), per: $('#sum-per'), tip: $('#sum-tip'), send: $('#b-send') };
    const st = { who: 'gents', base: 'complete', add: new Set(), branch: 'Either branch' };
    const opt = (type, name, o, checked, sub) => `<label class="opt"><input type="${type}" name="${name}" value="${o.id}"${checked ? ' checked' : ''}><span class="opt__box"><b>${o.name}</b><span>${C.rs(o.price)}${o.per === 'day' ? ' / day' : ' / month'}</span>${sub ? '<small>' + sub + '</small>' : ''}</span></label>`;
    function draw() {
      const set = P[st.who];
      if (!set.base.find(b => b.id === st.base)) st.base = set.base[0].id;
      els.base.innerHTML = set.base.map(b => opt('radio', 'base', b, b.id === st.base, b.desc)).join('');
      [...st.add].forEach(a => { if (!set.addons.find(x => x.id === a)) st.add.delete(a); });
      els.add.innerHTML = set.addons.map(a => opt('checkbox', 'add', a, st.add.has(a.id))).join('');
      calc();
    }
    let lastTotal = null;
    function calc() {
      const set = P[st.who], base = set.base.find(b => b.id === st.base), day = base.per === 'day';
      $$('input', els.add).forEach(i => { i.disabled = day; if (day) i.checked = false; });
      if (day) st.add.clear();
      const adds = set.addons.filter(a => st.add.has(a.id));
      const lines = [[base.name, base.price]]; let total = base.price;
      adds.forEach(a => { lines.push([a.name, a.price]); total += a.price; });
      const bundle = st.base === 'complete' && st.add.has('gpt');
      if (bundle) { lines.push(['Best value bundle', -P.bundle.save]); total -= P.bundle.save; }
      els.lines.innerHTML = lines.map(([n, v]) => `<li${v < 0 ? ' class="is-save"' : ''}><span>${n}</span><span>${v < 0 ? '− ' + C.rs(-v) : C.rs(v)}</span></li>`).join('');
      if (lastTotal !== null && lastTotal !== total && !reduce) {
        const from = lastTotal, t0 = performance.now();
        const step = n => { const p = Math.min(1, (n - t0) / 450), e = 1 - Math.pow(1 - p, 3); els.total.textContent = C.rs(Math.round(from + (total - from) * e)); if (p < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      } else els.total.textContent = C.rs(total);
      if (bundle && lastTotal !== null && !st.hadBundle) Snd.ok();
      st.hadBundle = bundle; lastTotal = total;
      els.per.textContent = day ? 'per day' : 'per month';
      const canTip = st.base === 'complete' && !st.add.has('gpt');
      els.tip.classList.toggle('is-on', canTip);
      els.tip.innerHTML = canTip ? `Add Group Personal Training and the bundle price kicks in: <b>${C.rs(P.bundle.price)}</b> instead of ${C.rs(P.bundle.was)}. <button type="button" id="tip-add">Add it</button>` : '';
      const ta = $('#tip-add'); ta && ta.addEventListener('click', () => { st.add.add('gpt'); draw(); });
      st.total = total; st.lines = lines; updSend();
    }
    function updSend() {
      const name = ($('#b-name').value || '').trim();
      const msg = ['Assalam o Alaikum! I built my plan on the C4 Fitness Yard website:', '',
        '• ' + (st.who === 'gents' ? 'Gents' : 'Ladies') + ' — ' + st.lines.map(l => l[0] + (l[1] < 0 ? ' (−' + C.rs(-l[1]) + ')' : ' (' + C.rs(l[1]) + ')')).join(', '),
        '• Total: ' + C.rs(st.total) + ' ' + els.per.textContent, '• Branch: ' + st.branch, '', name ? 'Name: ' + name : '', 'Please confirm and tell me how to join.']
        .filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
      els.send.href = C.wa(msg);
    }
    bf.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'who') { st.who = t.value; draw(); }
      else if (t.name === 'base') { st.base = t.value; calc(); }
      else if (t.name === 'add') { t.checked ? st.add.add(t.value) : st.add.delete(t.value); calc(); }
      else if (t.name === 'branch') { st.branch = t.value; updSend(); }
    });
    $('#b-name').addEventListener('input', updSend);
    els.send.target = '_blank'; els.send.rel = 'noopener';
    window.C4Pick = spec => {
      const [who, base, add] = spec.split(':');
      st.who = who; st.base = base; st.add = new Set(add ? add.split(',') : []);
      $$('input[name=who]', bf).forEach(i => { i.checked = i.value === who; });
      draw(); Pop.close();
      setTimeout(() => { lenis ? lenis.scrollTo('#builder', { offset: -20 }) : $('#builder').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); }, 320);
    };
    document.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b) { e.preventDefault(); e.stopPropagation(); window.C4Pick(b.dataset.pick); } }, true);
    draw();
  }

  /* ================= FuelUp: filters + protein counter ================= */
  const board = $('#board');
  if (board) {
    const items = C.cafe.items, q = items.map(() => 0);
    board.innerHTML = items.map((it, i) => `<article class="item card" data-cat="${it.cat}" data-i="${i}" data-tilt="4" data-spot>
      <div class="item__top"><h3>${it.name}</h3><span class="item__pr">${C.rs(it.price)}</span></div>
      <div class="macros"><div><b class="p">${it.p}g</b><small>Protein</small></div><div><b>${it.kcal}</b><small>Calories</small></div><div><b>${it.c}g</b><small>Carbs</small></div></div>
      <p class="item__what">${it.what}</p>
      <div class="item__foot"><small>${(it.p / it.price * 100).toFixed(1)}g protein / Rs. 100</small><span class="qty"><button type="button" data-q="-1" aria-label="Remove one ${it.name}">−</button><output>0</output><button type="button" data-q="1" aria-label="Add one ${it.name}">+</button></span></div>
    </article>`).join('');
    const draw = () => {
      let p = 0, k = 0, r = 0, n = 0;
      q.forEach((c, i) => { p += c * items[i].p; k += c * items[i].kcal; r += c * items[i].price; n += c; });
      $('#t-p').textContent = p + 'g'; $('#t-k').textContent = k; $('#t-r').textContent = C.rs(r); $('#t-n').textContent = n;
      $$('.item', board).forEach(el => { const i = +el.dataset.i; el.classList.toggle('is-picked', q[i] > 0); $('output', el).textContent = q[i]; });
      const order = q.map((c, i) => c ? c + ' × ' + items[i].name : '').filter(Boolean);
      $('#t-send').href = C.wa(order.length ? 'Assalam o Alaikum! From the FuelUp menu on your website:\n' + order.join('\n') + '\n\nTotal ' + C.rs(r) + ' · ' + p + 'g protein. Is this available today?' : 'Assalam o Alaikum! I want to ask about the FuelUp Protein Café menu.');
    };
    board.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const i = +b.closest('.item').dataset.i; q[i] = Math.max(0, q[i] + +b.dataset.q); draw(); });
    $('#mtabs').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('#mtabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const v = b.dataset.v, els = $$('.item', board);
      if (v === 'protein') els.sort((a, c) => items[c.dataset.i].p / items[c.dataset.i].price - items[a.dataset.i].p / items[a.dataset.i].price).forEach(el => board.append(el));
      else els.sort((a, c) => a.dataset.i - c.dataset.i).forEach(el => board.append(el));
      els.forEach(el => { el.hidden = !(v === 'all' || v === 'protein' || el.dataset.cat === v); });
    });
    $('#t-send').target = '_blank'; $('#t-send').rel = 'noopener';
    draw();
    if (fine && !reduce) $$('[data-tilt]', board).forEach(tiltOn);
  }

  /* ================= enquiry → WhatsApp ================= */
  const enq = $('#enquiry');
  if (enq) enq.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(enq);
    if (!(f.get('name') || '').trim()) { enq.name.focus(); return; }
    const msg = ['Assalam o Alaikum! New enquiry from the C4 Fitness Yard website:', '', 'Name: ' + f.get('name').trim(), f.get('phone') ? 'Phone: ' + f.get('phone') : '', 'For: ' + f.get('who'), 'Branch: ' + f.get('branch'),
      'Interested in: ' + f.get('plan'), f.get('when') ? 'Best time to visit: ' + f.get('when') : '', f.get('msg') ? 'Note: ' + f.get('msg') : ''].filter(Boolean).join('\n');
    Snd.plate(); open(C.wa(msg), '_blank', 'noopener');
  });

  /* ================= day-pass nudge (once per visit) ================= */
  const nudge = $('.nudge'), chat = $('.chat'), dockr = $('.dockr');
  if (nudge && !ss.get('c4-nudge')) {
    let shown = false;
    const show = () => { if (shown || (chat && chat.classList.contains('is-open')) || root.classList.contains('pop-lock')) return; shown = true; nudge.classList.add('is-on'); ss.set('c4-nudge', '1'); };
    const onS = () => { const h = document.documentElement.scrollHeight - innerHeight; if (h > 0 && scrollY / h > .5) { show(); removeEventListener('scroll', onS); } };
    addEventListener('scroll', onS, { passive: true });
    setTimeout(show, 60000);
    $('.x', nudge).addEventListener('click', () => nudge.classList.remove('is-on'));
    $('a', nudge).addEventListener('click', () => nudge.classList.remove('is-on'));
  }

  /* ================= front desk chat ================= */
  let opened = false;
  function openChat() {
    if (!chat) return;
    chat.classList.add('is-open'); chat.setAttribute('aria-hidden', 'false'); dockr && dockr.classList.add('is-hidden'); nudge && nudge.classList.remove('is-on'); Snd.open();
    if (!opened) { opened = true; greet(); }
    if (fine) setTimeout(() => $('.chat__f input').focus(), 250);
  }
  function closeChat() { if (!chat || !chat.classList.contains('is-open')) return; chat.classList.remove('is-open'); chat.setAttribute('aria-hidden', 'true'); dockr && dockr.classList.remove('is-hidden'); Snd.close(); }
  $$('.fab,[data-chat]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openChat(); if (b.dataset.chat) setTimeout(() => ask(b.dataset.chat), opened ? 0 : 900); }));
  chat && $('.chat__h button').addEventListener('click', closeChat);

  const log = chat && $('.chat__log'), chips = chat && $('.chat__chips');
  const say = (html, who = 'bot') => { const m = document.createElement('div'); m.className = 'msg msg--' + who; m.innerHTML = html; log.append(m); log.scrollTop = log.scrollHeight; return m; };
  const typing = (fn, ms = 520) => { const t = say('<i></i><i></i><i></i>'); t.classList.add('msg--typing'); setTimeout(() => { t.remove(); fn(); log.scrollTop = log.scrollHeight; }, reduce ? 0 : ms); };
  const setChips = list => { chips.innerHTML = list.map(c => `<button type="button">${c}</button>`).join(''); };
  let who = null;
  const MAIN = ['Fees', 'Branches', 'Ladies', 'Day pass', 'Timings', 'FuelUp café', 'Rules', 'Training'];
  function greet() { typing(() => { say(`Assalam o Alaikum! I'm the C4 front desk. Ask me about <b>fees, branches, ladies' packages, the café or rules</b>. Roman Urdu bhi chalegi.`); setChips(MAIN); }, 400); }
  const feeList = w => {
    const s = C.plans[w];
    return `<b>${w === 'gents' ? 'Gents' : 'Ladies'} packages</b><ul>${s.base.map(b => `<li><span>${b.name}</span><span>${C.rs(b.price)}/${b.per === 'day' ? 'day' : 'mo'}</span></li>`).join('')}</ul>
      <br><b>Add-ons</b><ul>${s.addons.map(a => `<li><span>${a.name}</span><span>${C.rs(a.price)}/mo</span></li>`).join('')}</ul>
      <br><b>Best value:</b> gym access + group personal training for <b>${C.rs(C.plans.bundle.price)}</b>/month (save ${C.rs(C.plans.bundle.save)}).`;
  };
  const buildBtn = () => '<br>' + btn('Build my plan', 'membership.html#builder');
  const wab = (t, l) => '<br>' + waBtn(t, l);
  const INTENTS = [
    { k: /(build my plan|calculator|total)/, a: () => { location.href = 'membership.html#builder'; } },
    { k: /^gents?$|\b(gents|male|men|boys|larka|larke|mard)\b/, a: () => { who = 'gents'; say(feeList('gents')); say('Get an exact total in the builder.' + buildBtn()); setChips(['Day pass', 'Branches', 'Lockers', 'Training']); } },
    { k: /(ladies|lady|female|women|woman|girl|larki|larkiy|aurat|khawateen|sister)/, a: () => { who = 'ladies'; say(feeList('ladies')); say("Ladies get full access to all facilities and zones on the monthly membership. The desk confirms ladies' timings on WhatsApp." + wab("Assalam o Alaikum! I want to know the ladies' timings and joining process at C4 Fitness Yard.", "Ask ladies' timings")); setChips(['Build my plan', 'Branches', 'Rules', 'Day pass']); } },
    { k: /(fee|fees|price|prices|rate|charges|kitn|kitna|kitni|paise|cost|package|packages|membership|monthly|plan)/, a: () => {
      if (!who) { say('Gents or ladies?'); setChips(['Gents', 'Ladies']); return; }
      say(feeList(who)); say('Want an exact total? Build your plan and send it straight to the desk.' + buildBtn()); setChips(['Day pass', 'Branches', 'Lockers', 'Training']);
    } },
    { k: /(day pass|daypass|one day|1 day|ek din|aik din|trial|try|visit once|guest)/, a: () => { say(`A <b>Day Pass is ${C.rs(1000)}</b> — one day of access to all facilities, for gents and ladies. Bring a towel and proper shoes.` + wab('Assalam o Alaikum! I want to come in on a Day Pass. Which day and time works?', 'Book a day pass')); setChips(['Branches', 'Rules', 'Fees']); } },
    { k: /(branch|branches|location|locations|address|where|kahan|kidhar|direction|map|gurumandir|guru mandir|north|nazimabad|five star|5 star|chowrangi)/, a: () => { say('Two yards, one fitness family:' + C.branches.map(b => `<br><br><b>${b.title}</b><br>${b.address}<br><span class="muted">${b.landmark}</span><br><a class="link" target="_blank" rel="noopener" href="${b.maps}">Directions</a>`).join('')); setChips(['Which is nearer?', 'Timings', 'Fees']); } },
    { k: /(near|nearest|closer|qareeb|kareeb)/, a: () => { say("Allow location and I'll tell you which branch is closer.<br>" + btn('Find my nearest branch', 'visit.html#branches', 'btn btn--line btn--sm')); } },
    { k: /(timing|timings|time|hours|open|close|khul|band|kab|subah|shaam|raat|morning|evening|night)/, a: () => { say('The front desk confirms timings directly so you always get the latest (they can differ for ladies and gents).' + wab('Assalam o Alaikum! What are the gym timings at C4 Fitness Yard' + (who ? ' for ' + who : '') + '?', 'Ask timings')); setChips(['Fees', 'Branches', 'Day pass']); } },
    { k: /(cafe|café|fuelup|fuel up|food|khana|meal|bowl|wrap|salad|shake|eat|menu|diet)/, a: () => { const top = C.cafe.items.slice().sort((a, b) => b.p - a.p).slice(0, 4); say(`<b>${C.cafe.name}</b> serves high-protein meals:<ul>${top.map(i => `<li><span>${i.name} · ${i.p}g</span><span>${C.rs(i.price)}</span></li>`).join('')}</ul>` + btn('Menu & protein counter', 'fuelup.html', 'btn btn--line btn--sm')); setChips(['Protein', 'Branches', 'Fees']); } },
    { k: /(protein|supplement|whey|creatine)/, a: () => { const b = C.cafe.items.slice().sort((x, y) => y.p - x.p)[0]; say(`Highest protein on the FuelUp menu: <b>${b.name}</b> — ${b.p}g for ${C.rs(b.price)}. For supplements in-house, ask the desk.` + wab('Assalam o Alaikum! Which supplements do you have available at C4?', 'Ask about supplements')); } },
    { k: /(rule|rules|towel|shoe|shoes|joota|joote|chappal|dress|kit|wear)/, a: () => { say('House rules: <b>towel and proper gym shoes are compulsory</b> — no access without them.'); setChips(['Day pass', 'Fees', 'Branches']); } },
    { k: /(locker|lockers|bag|saman)/, a: () => { say(`Lockers: <b>Permanent ${C.rs(3000)}/month</b> or <b>Temporary ${C.rs(1000)}/month</b>, for gents and ladies.`); setChips(['Fees', 'Training']); } },
    { k: /(train|trainer|trainers|coach|personal|pt\b|group|program|programme|guidance|instructor)/, a: () => { say(`Training options:<ul>${who !== 'ladies' ? `<li><span>General Training (gents)</span><span>${C.rs(3000)}/mo</span></li>` : ''}<li><span>Group Personal Training</span><span>${C.rs(5000)}/mo</span></li></ul>Special training packages are designed on demand.` + wab('Assalam o Alaikum! I want to discuss a special training package at C4 Fitness Yard.', 'Ask for a custom package')); setChips(['Best value', 'Fees']); } },
    { k: /(best|value|discount|offer|deal|bundle|sasta|cheap)/, a: () => { say(`Best value: <b>${C.plans.bundle.name}</b> — <s>${C.rs(C.plans.bundle.was)}</s> <b>${C.rs(C.plans.bundle.price)}/month</b>. You save ${C.rs(C.plans.bundle.save)}.` + buildBtn()); } },
    { k: /(equipment|machine|machines|cardio|treadmill|weights|dumbbell|turf|attachment|boxing|rack|zone|zones|facility|facilities)/, a: () => { say('Inside the yard: strength floor with racks and plate-loaded machines (100+ strength machines at North Chapter), cardio by the windows, a turf lane, the Attachment Station and a combat corner.<br>' + btn('See the yard', 'yard.html', 'btn btn--line btn--sm')); } },
    { k: /(join|admission|register|registration|signup|sign up|start|enroll|dakhla)/, a: () => { say('Joining is quick: pick a plan, come to your branch with a towel and proper shoes, and the desk sets you up. Registration details are confirmed on WhatsApp.' + wab('Assalam o Alaikum! I want to join C4 Fitness Yard. What is the process and is there a registration fee?', 'Start joining')); } },
    { k: /(contact|number|phone|call|whatsapp|email)/, a: () => { say(`Call or WhatsApp <b>${C.phoneLocal}</b> · email ${C.email}` + wab('Assalam o Alaikum!', 'Open WhatsApp')); } }
  ];
  function ask(text) {
    if (!text) return;
    say(esc(text), 'me'); Snd.send();
    const t = text.toLowerCase(), hit = INTENTS.find(i => i.k.test(t));
    typing(() => {
      if (hit) return hit.a(t);
      say("I don't have that one on file — the front desk will answer it on WhatsApp. I've typed your question for you:" + wab('Assalam o Alaikum! ' + text));
      setChips(MAIN);
    });
  }
  if (chat) {
    chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
    $('.chat__f').addEventListener('submit', e => { e.preventDefault(); const i = $('input', e.target), v = i.value.trim(); i.value = ''; ask(v); });
  }

  /* ================= the Yard (3D) ================= */
  if (yard) {
    const cards = $$('.ycard', yard), meters = $$('.yard__meter i', yard);
    let scene = null, last = -1;
    yardScroll = () => {
      const r = yard.getBoundingClientRect(); if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const tot = r.height - innerHeight, p = Math.max(0, Math.min(1, -r.top / tot)), n = cards.length;
      const idx = Math.min(n - 1, Math.floor(p * n * .999));
      if (idx !== last) { cards.forEach((c, i) => c.classList.toggle('is-on', i === idx)); if (last !== -1) Snd.tick(); last = idx; }
      meters.forEach((m, i) => m.style.setProperty('--p', Math.max(0, Math.min(1, p * n - i))));
      scene && scene.progress(p);
    };
    if (!reduce) {
      cards[0].classList.add('is-on'); last = 0;
      const near = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return; near.disconnect();
        import('./scene-yard.js').then(m => { scene = m.mount($('.yard__pin', yard)); if (scene) { yard.classList.add('has-3d'); yardScroll(); } }).catch(() => {});
      }, { rootMargin: '500px' });
      near.observe(yard);
    } else cards.forEach(c => c.classList.add('is-on'));
  }

  /* ================= boot ================= */
  measure();
  preloader().then(() => document.body.classList.add('ready'));
  if (!root.classList.contains('ld-on')) document.body.classList.add('ready');
  curtainIn();
})();
