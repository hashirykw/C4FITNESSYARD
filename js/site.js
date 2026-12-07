/* C4 Fitness Yard — site behaviour. Data lives in js/config.js. */
(() => {
  'use strict';
  const C = window.C4;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const page = document.body.dataset.page || 'home';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  const store = {
    get: (k, s = sessionStorage) => { try { return s.getItem(k); } catch (e) { return null; } },
    set: (k, v, s = sessionStorage) => { try { s.setItem(k, v); } catch (e) {} }
  };
  window.C4_BOOT = true;

  const ICON = {
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.14 6.44 2.14 11.9c0 1.75.46 3.45 1.32 4.95L2.05 22l5.28-1.38a9.86 9.86 0 0 0 4.71 1.2c5.46 0 9.9-4.44 9.9-9.9S17.5 2 12.04 2zm5.8 14.06c-.24.68-1.4 1.3-1.94 1.35-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.17-4.95-4.37-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.26-.29.58-.36.77-.36l.55.01c.18.01.42-.07.65.5.24.58.82 2 .89 2.14.07.15.12.32.02.51-.09.2-.14.32-.28.49l-.42.49c-.14.14-.28.29-.12.57.16.29.72 1.18 1.54 1.91 1.06.94 1.95 1.23 2.23 1.37.28.15.44.12.6-.07.17-.2.7-.81.88-1.09.19-.29.37-.24.63-.14.25.09 1.62.76 1.9.9.28.15.46.22.53.34.07.12.07.68-.17 1.34z"/></svg>'
  };

  /* ---------- contact links ---------- */
  const pageName = { home: 'the home page', membership: 'the membership page', yard: 'the yard page', fuelup: 'the FuelUp page', visit: 'the visit page', '404': 'the website' }[page] || 'the website';
  $$('[data-wa]').forEach(a => {
    const t = a.dataset.wa || 'Assalam o Alaikum! I saw C4 Fitness Yard on ' + pageName + ' and want to know more.';
    a.href = C.wa(t); a.target = '_blank'; a.rel = 'noopener';
  });
  $$('[data-tel]').forEach(a => { a.href = C.tel(); });
  $$('[data-maps]').forEach(a => { const b = C.branch(a.dataset.maps) || C.branches[0]; a.href = b.maps; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-phone]').forEach(e => { e.textContent = C.phoneLocal; });
  $$('[data-email]').forEach(a => { a.href = 'mailto:' + C.email; if (!a.children.length && !a.textContent.trim()) a.textContent = C.email; });
  $$('[data-ig]').forEach(a => { a.href = C.instagram; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-threads]').forEach(a => { a.href = C.threads; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-fb]').forEach(a => { if (C.facebook) { a.href = C.facebook; a.target = '_blank'; a.rel = 'noopener'; } else a.remove(); });
  $$('[data-year]').forEach(e => { e.textContent = new Date().getFullYear(); });

  /* ---------- preloader (first visit per session) / curtain (page to page) ---------- */
  const lift = () => root.classList.remove('ld-on', 'pt-on');
  function preloader() {
    const l = $('.ldr');
    if (!l || !root.classList.contains('ld-on')) return Promise.resolve();
    store.set('c4-seen', '1');
    return new Promise(res => {
      const burn = $('.ldr__burn', l), spark = $('.ldr__spark', l), lit = $('.ldr__mark .lit', l), n = $('#ldN', l), flash = $('.ldr__flash', l);
      const dur = reduce ? 300 : 2100, t0 = performance.now();
      const vid = $('.hero video');
      let ready = false;
      if (vid) vid.addEventListener('canplay', () => { ready = true; }, { once: true }); else ready = true;
      const tick = now => {
        let p = Math.min(1, (now - t0) / dur);
        if (p > .9 && !ready && now - t0 < 4200) p = .9 + (p - .9) * .2;
        const e = 1 - Math.pow(1 - p, 2.2);
        burn.style.width = e * 100 + '%'; spark.style.left = e * 100 + '%';
        lit.style.clipPath = 'inset(0 ' + (100 - e * 100) + '% 0 0)';
        n.textContent = String(Math.round(e * 100)).padStart(3, '0');
        if (p < 1) return requestAnimationFrame(tick);
        flash.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
        const halves = $$('.ldr__half', l);
        setTimeout(() => {
          l.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).onfinish = () => { lift(); res(); };
          $('.ldr__stage', l).animate([{ transform: 'none' }, { transform: 'scale(1.25)', filter: 'blur(6px)' }], { duration: 650, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'forwards' });
        }, reduce ? 0 : 260);
      };
      requestAnimationFrame(tick);
    });
  }
  function curtainIn() {
    if (!root.classList.contains('pt-on')) return;
    const cur = $('.curtain'); if (!cur) return lift();
    const [a, b] = $$('i', cur), img = $('img', cur);
    store.set('c4-pt', '');
    if (reduce) return lift();
    img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
    b.animate([{ transform: 'skewX(-12deg) translateX(0)' }, { transform: 'skewX(-12deg) translateX(130%)' }], { duration: 750, delay: 120, easing: 'cubic-bezier(.87,0,.13,1)', fill: 'forwards' }).onfinish = lift;
    a.style.transform = 'skewX(-12deg) translateX(-130%)';
  }
  function curtainOut(href) {
    const cur = $('.curtain'); if (!cur || reduce) { location.href = href; return; }
    const [a, b] = $$('i', cur), img = $('img', cur);
    cur.style.visibility = 'visible';
    a.animate([{ transform: 'skewX(-12deg) translateX(-130%)' }, { transform: 'skewX(-12deg) translateX(0)' }], { duration: 520, easing: 'cubic-bezier(.87,0,.13,1)', fill: 'forwards' });
    b.animate([{ transform: 'skewX(-12deg) translateX(-130%)' }, { transform: 'skewX(-12deg) translateX(0)' }], { duration: 560, delay: 90, easing: 'cubic-bezier(.87,0,.13,1)', fill: 'forwards' }).onfinish = () => {
      img.style.opacity = 1; store.set('c4-pt', '1'); location.href = href;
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
  addEventListener('pageshow', e => { if (e.persisted) { lift(); const c = $('.curtain'); if (c) { c.style.visibility = ''; $$('i', c).forEach(i => i.getAnimations().forEach(a => a.cancel())); $('img', c).style.opacity = ''; } } });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  if (!reduce && !touch && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const t = a.getAttribute('href'); if (t.length < 2) return;
    const el = $(t); if (!el) return; e.preventDefault();
    lenis ? lenis.scrollTo(el, { offset: -20 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------- nav: hide on scroll down, menu dropdown ---------- */
  const nav = $('.nav'), menu = $('#menu'), mt = $('.menu-t');
  let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (nav && !(menu && menu.classList.contains('is-open'))) nav.classList.toggle('is-hidden', y > 260 && y > lastY + 4);
    if (y < lastY - 4 || y < 260) nav && nav.classList.remove('is-hidden');
    lastY = y;
    dock && dock.classList.toggle('is-on', y > 380);
  }, { passive: true });
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle('is-open', open); menu.setAttribute('aria-hidden', !open); mt.setAttribute('aria-expanded', open);
    $('.t', mt).textContent = open ? 'Close' : 'Menu';
  }
  mt && mt.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  document.addEventListener('click', e => { if (menu && menu.classList.contains('is-open') && !e.target.closest('#menu,.menu-t')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeChat(); closeLb(); } });

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-rise],[data-fade]').forEach(el => io.observe(el));

  /* ---------- hero video: wide on landscape screens, tall on portrait ---------- */
  const hv = $('.hero video[data-wide]');
  if (hv) {
    const pick = () => {
      const tall = innerWidth / innerHeight < .9;
      const src = tall ? hv.dataset.tall : hv.dataset.wide;
      if (hv.dataset.cur === src) return;
      hv.dataset.cur = src; hv.poster = (tall ? hv.dataset.tallPoster : hv.dataset.widePoster) || '';
      hv.src = src; hv.load(); const p = hv.play(); p && p.catch(() => {});
    };
    pick(); addEventListener('resize', () => { clearTimeout(hv._t); hv._t = setTimeout(pick, 200); });
  }

  /* lazy loops: [data-loop] videos load and play only on screen */
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src && v.dataset.src) { v.src = v.dataset.src; v.addEventListener('loadeddata', () => v.classList.add('is-ready'), { once: true }); }
      const p = v.play(); p && p.catch(() => {});
    } else v.pause();
  }), { rootMargin: '200px' });
  $$('video[data-loop]').forEach(v => { v.muted = true; v.loop = true; v.playsInline = true; vio.observe(v); });

  /* click-to-load maps (keeps Google off the page until asked) */
  $$('[data-embed]').forEach(b => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = b.dataset.embed; f.title = b.dataset.title || 'Map'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    b.replaceWith(f);
  }));

  /* ---------- nearest branch ---------- */
  $$('[data-near]').forEach(btn => btn.addEventListener('click', () => {
    const out = $(btn.dataset.near);
    if (!navigator.geolocation) { out.textContent = 'Location is not available on this device.'; return; }
    out.textContent = 'Finding you…';
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: la, longitude: lo } = pos.coords;
      const km = b => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - la), dLo = r(b.lng - lo); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(la)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
      const list = C.branches.map(b => ({ b, d: km(b) })).sort((x, y) => x.d - y.d);
      const n = list[0];
      out.innerHTML = '<b>' + n.b.name + '</b> is closer, about ' + n.d.toFixed(1) + ' km away (straight line). ' + list[1].b.name + ' is ' + list[1].d.toFixed(1) + ' km.';
      $$('[data-branch]').forEach(c => c.classList.toggle('is-near', c.dataset.branch === n.b.id));
      const go = $('[data-branch="' + n.b.id + '"]'); go && go.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, () => { out.textContent = 'Location was not shared. Both branches are listed below with directions.'; }, { timeout: 9000, maximumAge: 600000 });
  }));

  /* ---------- plans toggle (home + membership tables) ---------- */
  $$('[data-seg]').forEach(seg => {
    const scope = $(seg.dataset.seg);
    seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('[data-for]', scope).forEach(p => { p.hidden = p.dataset.for !== b.dataset.v; });
    });
  });

  /* ---------- reels rail controls ---------- */
  $$('[data-rail]').forEach(ctl => {
    const rail = $(ctl.dataset.rail);
    $$('button', ctl).forEach(b => b.addEventListener('click', () => rail.scrollBy({ left: (b.dataset.dir === 'p' ? -1 : 1) * rail.clientWidth * .8, behavior: 'smooth' })));
  });

  /* ---------- lightbox (photos + reels) ---------- */
  const lb = $('.lb');
  let lbItems = [], lbI = 0;
  function showLb(i) {
    lbI = (i + lbItems.length) % lbItems.length;
    const it = lbItems[lbI], st = $('.lb__stage', lb);
    st.innerHTML = '';
    if (it.dataset.video) {
      const v = document.createElement('video');
      v.src = it.dataset.video; v.controls = true; v.autoplay = true; v.playsInline = true; v.loop = true; v.poster = it.dataset.poster || '';
      st.append(v);
    } else {
      const img = new Image(); img.src = it.dataset.full || it.querySelector('img').src; img.alt = it.querySelector('img') ? it.querySelector('img').alt : '';
      st.append(img);
    }
    $('.lb__cap', lb).textContent = it.dataset.cap || '';
  }
  function openLb(el) {
    if (!lb) return;
    const group = el.closest('[data-lb-group]');
    lbItems = group ? $$('[data-lb]', group).filter(x => !x.hidden && !x.closest('[hidden]')) : [el];
    showLb(lbItems.indexOf(el)); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lenis && lenis.stop();
    $('.lb__x', lb).focus();
  }
  function closeLb() { if (!lb || !lb.classList.contains('is-open')) return; lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); $('.lb__stage', lb).innerHTML = ''; lenis && lenis.start(); }
  document.addEventListener('click', e => { const t = e.target.closest('[data-lb]'); if (t) { e.preventDefault(); openLb(t); } });
  if (lb) {
    $('.lb__x', lb).addEventListener('click', closeLb);
    $('.lb__nav--p', lb).addEventListener('click', () => showLb(lbI - 1));
    $('.lb__nav--n', lb).addEventListener('click', () => showLb(lbI + 1));
    lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', e => { if (!lb.classList.contains('is-open')) return; if (e.key === 'ArrowLeft') showLb(lbI - 1); if (e.key === 'ArrowRight') showLb(lbI + 1); });
  }

  /* ---------- gallery filters ---------- */
  $$('[data-filter]').forEach(f => {
    const grid = $(f.dataset.filter);
    f.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('.tile', grid).forEach(t => { t.hidden = b.dataset.v !== 'all' && !t.dataset.tags.split(' ').includes(b.dataset.v); });
    });
  });

  /* ---------- mobile dock ---------- */
  const dock = $('.dock');

  /* ---------- plan builder (membership) ---------- */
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
    function calc() {
      const set = P[st.who], base = set.base.find(b => b.id === st.base), day = base.per === 'day';
      $$('input', els.add).forEach(i => { i.disabled = day; if (day) i.checked = false; });
      if (day) st.add.clear();
      const adds = set.addons.filter(a => st.add.has(a.id));
      let lines = [[base.name, base.price]], total = base.price;
      adds.forEach(a => { lines.push([a.name, a.price]); total += a.price; });
      const bundle = st.base === 'complete' && st.add.has('gpt');
      if (bundle) { lines.push(['Best value bundle', -P.bundle.save]); total -= P.bundle.save; }
      els.lines.innerHTML = lines.map(([n, v]) => `<li${v < 0 ? ' class="is-save"' : ''}><span>${n}</span><span>${v < 0 ? '− ' + C.rs(-v) : C.rs(v)}</span></li>`).join('');
      els.total.textContent = C.rs(total);
      els.per.textContent = day ? 'per day' : 'per month';
      const canTip = st.base === 'complete' && !st.add.has('gpt');
      els.tip.classList.toggle('is-on', canTip);
      els.tip.innerHTML = canTip ? `Add Group Personal Training and the bundle price kicks in: <b>${C.rs(P.bundle.price)}</b> instead of ${C.rs(P.bundle.was)}. <button type="button" id="tip-add">Add it</button>` : '';
      const ta = $('#tip-add'); ta && ta.addEventListener('click', () => { st.add.add('gpt'); draw(); });
      st.total = total; st.lines = lines;
      updSend();
    }
    function updSend() {
      const name = ($('#b-name').value || '').trim();
      const msg = ['Assalam o Alaikum! I built my plan on the C4 Fitness Yard website:', '',
        '• ' + (st.who === 'gents' ? 'Gents' : 'Ladies') + ' — ' + st.lines.map(l => l[0] + (l[1] < 0 ? ' (−' + C.rs(-l[1]) + ')' : ' (' + C.rs(l[1]) + ')')).join(', '),
        '• Total: ' + C.rs(st.total) + ' ' + els.per.textContent,
        '• Branch: ' + st.branch, '', name ? 'Name: ' + name : '', 'Please confirm and tell me how to join.'].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n');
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
    $$('[data-pick]').forEach(b => b.addEventListener('click', () => {
      const [who, base, add] = b.dataset.pick.split(':');
      st.who = who; st.base = base; st.add = new Set(add ? add.split(',') : []);
      $$('input[name=who]', bf).forEach(i => { i.checked = i.value === who; });
      draw(); $('#builder').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
    draw();
  }

  /* ---------- FuelUp menu: filters + protein tally ---------- */
  const board = $('#board');
  if (board) {
    const items = C.cafe.items, q = items.map(() => 0);
    board.innerHTML = items.map((it, i) => `<article class="item" data-cat="${it.cat}" data-i="${i}">
      <div class="item__top"><h3>${it.name}</h3><span class="item__pr">${C.rs(it.price)}</span></div>
      <div class="macros"><div><b class="p">${it.p}g</b><small>Protein</small></div><div><b>${it.kcal}</b><small>Calories</small></div><div><b>${it.c}g</b><small>Carbs</small></div></div>
      <p>${it.what}</p>
      <div class="item__foot"><small>${(it.p / it.price * 100).toFixed(1)}g protein per Rs. 100</small><span class="qty"><button type="button" data-q="-1" aria-label="Remove one ${it.name}">−</button><output>0</output><button type="button" data-q="1" aria-label="Add one ${it.name}">+</button></span></div>
    </article>`).join('');
    const tally = $('#tally');
    const draw = () => {
      let p = 0, k = 0, r = 0, n = 0;
      q.forEach((c, i) => { p += c * items[i].p; k += c * items[i].kcal; r += c * items[i].price; n += c; });
      $('#t-p').textContent = p + 'g'; $('#t-k').textContent = k; $('#t-r').textContent = C.rs(r); $('#t-n').textContent = n;
      $$('.item', board).forEach((el, i) => { el.classList.toggle('is-picked', q[i] > 0); $('output', el).textContent = q[i]; });
      const order = q.map((c, i) => c ? c + ' × ' + items[i].name : '').filter(Boolean);
      $('#t-send').href = C.wa(order.length ? 'Assalam o Alaikum! From the FuelUp menu on your website:\n' + order.join('\n') + '\n\nTotal ' + C.rs(r) + ' · ' + p + 'g protein. Is this available today?' : 'Assalam o Alaikum! I want to ask about the FuelUp Protein Café menu.');
    };
    board.addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const i = +b.closest('.item').dataset.i; q[i] = Math.max(0, q[i] + +b.dataset.q); draw(); });
    $('#mtabs').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('#mtabs button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const v = b.dataset.v;
      const els = $$('.item', board);
      if (v === 'protein') els.sort((a, c) => items[c.dataset.i].p / items[c.dataset.i].price - items[a.dataset.i].p / items[a.dataset.i].price).forEach(el => board.append(el));
      else els.sort((a, c) => a.dataset.i - c.dataset.i).forEach(el => board.append(el));
      els.forEach(el => { el.hidden = !(v === 'all' || v === 'protein' || el.dataset.cat === v); });
    });
    $('#t-send').target = '_blank'; $('#t-send').rel = 'noopener';
    draw();
  }

  /* ---------- enquiry form → WhatsApp ---------- */
  const enq = $('#enquiry');
  if (enq) enq.addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(enq);
    if (!(f.get('name') || '').trim()) { enq.name.focus(); return; }
    const msg = ['Assalam o Alaikum! New enquiry from the C4 Fitness Yard website:', '',
      'Name: ' + f.get('name').trim(), f.get('phone') ? 'Phone: ' + f.get('phone') : '', 'For: ' + f.get('who'), 'Branch: ' + f.get('branch'),
      'Interested in: ' + f.get('plan'), f.get('when') ? 'Best time to visit: ' + f.get('when') : '', f.get('msg') ? 'Note: ' + f.get('msg') : ''].filter(Boolean).join('\n');
    open(C.wa(msg), '_blank', 'noopener');
  });

  /* ---------- day-pass nudge (once per session, after real interest) ---------- */
  const nudge = $('.nudge');
  if (nudge && !store.get('c4-nudge')) {
    let shown = false;
    const show = () => { if (shown || (chat && chat.classList.contains('is-open'))) return; shown = true; nudge.classList.add('is-on'); store.set('c4-nudge', '1'); };
    const onS = () => { const h = document.documentElement.scrollHeight - innerHeight; if (h > 0 && scrollY / h > .45) { show(); removeEventListener('scroll', onS); } };
    addEventListener('scroll', onS, { passive: true });
    setTimeout(show, 50000);
    $('.x', nudge).addEventListener('click', () => nudge.classList.remove('is-on'));
    $('a', nudge).addEventListener('click', () => nudge.classList.remove('is-on'));
  }

  /* ---------- front desk chat ---------- */
  const fab = $('.fab'), chat = $('.chat');
  let opened = false;
  function openChat() {
    if (!chat) return;
    chat.classList.add('is-open'); chat.setAttribute('aria-hidden', 'false'); fab.classList.add('is-hidden'); nudge && nudge.classList.remove('is-on');
    if (!opened) { opened = true; greet(); }
    if (!touch) setTimeout(() => $('.chat__f input').focus(), 250);
  }
  function closeChat() { if (!chat || !chat.classList.contains('is-open')) return; chat.classList.remove('is-open'); chat.setAttribute('aria-hidden', 'true'); fab.classList.remove('is-hidden'); }
  fab && fab.addEventListener('click', openChat);
  $$('[data-chat]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openChat(); if (b.dataset.chat) setTimeout(() => ask(b.dataset.chat), opened ? 0 : 900); }));
  chat && $('.chat__h button').addEventListener('click', closeChat);

  const log = chat && $('.chat__log'), chips = chat && $('.chat__chips');
  const say = (html, who = 'bot') => { const m = document.createElement('div'); m.className = 'msg msg--' + who; m.innerHTML = html; log.append(m); log.scrollTop = log.scrollHeight; return m; };
  const typing = (fn, ms = 520) => { const t = say('<i></i><i></i><i></i>'); t.classList.add('msg--typing'); setTimeout(() => { t.remove(); fn(); }, reduce ? 0 : ms); };
  const setChips = list => { chips.innerHTML = list.map(c => `<button type="button">${c}</button>`).join(''); };
  const waBtn = (text, label = 'Ask on WhatsApp') => `<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="${C.wa(text)}">${ICON.wa}<span>${label}</span></a>`;
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let who = null, pending = null;
  const MAIN = ['Fees', 'Branches', 'Ladies', 'Day pass', 'Timings', 'FuelUp café', 'Rules', 'Training'];

  function greet() {
    typing(() => {
      say(`Assalam o Alaikum! I'm the C4 front desk. Ask me about <b>fees, branches, ladies' packages, the café or rules</b>. Roman Urdu bhi chalegi.`);
      setChips(MAIN);
    }, 400);
  }
  const feeList = w => {
    const s = C.plans[w];
    return `<b>${w === 'gents' ? 'Gents' : 'Ladies'} packages</b><ul>${s.base.map(b => `<li><span>${b.name}</span><span>${C.rs(b.price)}/${b.per === 'day' ? 'day' : 'mo'}</span></li>`).join('')}</ul>
      <br><b>Add-ons</b><ul>${s.addons.map(a => `<li><span>${a.name}</span><span>${C.rs(a.price)}/mo</span></li>`).join('')}</ul>
      <br><b>Best value:</b> gym access + group personal training for <b>${C.rs(C.plans.bundle.price)}</b>/month (save ${C.rs(C.plans.bundle.save)}).`;
  };
  const INTENTS = [
    { k: /\b(hi|hello|salam|assalam|aoa|hey)\b/, a: () => { say('Walaikum Assalam! What would you like to know?'); setChips(MAIN); } },
    { k: /(build my plan|calculator|total)/, a: () => { location.href = 'membership.html#builder'; } },
    { k: /^gents?$|\b(gents|male|men|boys|larka|larke|mard)\b/, a: () => { who = 'gents'; pending = null; say(feeList('gents')); say('<a class="btn btn--sm btn--g" href="membership.html#builder"><span>Build my plan</span></a>'); setChips(['Day pass', 'Branches', 'Lockers', 'Training']); } },
    { k: /(ladies|lady|female|women|woman|girl|larki|larkiy|aurat|khawateen|sister)/, a: () => { who = 'ladies'; say(feeList('ladies')); say('Ladies get full access to all facilities and zones on the monthly membership. For ladies\' timings, the front desk will confirm on WhatsApp.<br>' + waBtn('Assalam o Alaikum! I want to know the ladies\' timings and joining process at C4 Fitness Yard.', 'Ask ladies\' timings')); setChips(['Build my plan', 'Branches', 'Rules', 'Day pass']); } },
    { k: /(fee|fees|price|prices|rate|charges|kitn|kitna|kitni|paise|cost|package|packages|membership|monthly|plan)/, a: () => {
      if (!who) { pending = 'fees'; say('Gents or ladies?'); setChips(['Gents', 'Ladies']); return; }
      say(feeList(who)); say('Want an exact total? Build your plan and send it straight to the desk.<br><a class="btn btn--sm btn--g" href="membership.html#builder"><span>Build my plan</span></a>'); setChips(['Day pass', 'Branches', 'Lockers', 'Training']);
    } },
    { k: /(day pass|daypass|one day|1 day|ek din|aik din|trial|try|visit once|guest)/, a: () => { say(`A <b>Day Pass is ${C.rs(1000)}</b> and gives one day of access to all facilities — for gents and ladies. Just bring a towel and proper shoes.<br>` + waBtn('Assalam o Alaikum! I want to come in on a Day Pass. Which day and time works?', 'Book a day pass')); setChips(['Branches', 'Rules', 'Fees']); } },
    { k: /(branch|branches|location|locations|address|where|kahan|kidhar|direction|map|gurumandir|guru mandir|north|nazimabad|five star|5 star|chowrangi)/, a: () => {
      say('Two yards, one fitness family:' + C.branches.map(b => `<br><br><b>${b.title}</b><br>${b.address}<br><span class="muted">${b.landmark}</span><br><a class="link" target="_blank" rel="noopener" href="${b.maps}">Directions</a>`).join(''));
      setChips(['Which is nearer?', 'Timings', 'Fees']);
    } },
    { k: /(near|nearest|closer|qareeb|kareeb)/, a: () => { say('Tap below and allow location — I\'ll tell you which branch is closer.<br><a class="btn btn--sm btn--ghost" href="visit.html#branches"><span>Find my nearest branch</span></a>'); } },
    { k: /(timing|timings|time|hours|open|close|khul|band|kab|subah|shaam|raat|morning|evening|night)/, a: () => { say('Timings are confirmed directly by the front desk so you always get the latest (they can differ for ladies and gents). Message them and they\'ll reply on WhatsApp.<br>' + waBtn('Assalam o Alaikum! What are the gym timings at C4 Fitness Yard' + (who ? ' for ' + who : '') + '?', 'Ask timings')); setChips(['Fees', 'Branches', 'Day pass']); } },
    { k: /(cafe|café|fuelup|fuel up|food|khana|meal|bowl|wrap|salad|shake|eat|menu|diet)/, a: () => { const top = C.cafe.items.slice().sort((a, b) => b.p - a.p).slice(0, 4); say(`<b>${C.cafe.name}</b> serves high-protein meals:<ul>${top.map(i => `<li><span>${i.name} · ${i.p}g protein</span><span>${C.rs(i.price)}</span></li>`).join('')}</ul><a class="btn btn--sm btn--ghost" href="fuelup.html"><span>Full menu & protein counter</span></a>`); setChips(['Protein', 'Branches', 'Fees']); } },
    { k: /(protein|supplement|whey|creatine)/, a: () => { const best = C.cafe.items.slice().sort((a, b) => b.p - a.p)[0]; say(`Highest protein on the FuelUp menu: <b>${best.name}</b> — ${best.p}g protein for ${C.rs(best.price)}. For supplements available in-house, ask the desk.<br>` + waBtn('Assalam o Alaikum! Which supplements do you have available at C4?', 'Ask about supplements')); } },
    { k: /(rule|rules|towel|shoe|shoes|joota|joote|chappal|dress|kit|wear)/, a: () => { say('House rules: <b>towel and proper gym shoes are compulsory</b> — no access without them.'); setChips(['Day pass', 'Fees', 'Branches']); } },
    { k: /(locker|lockers|bag|saman)/, a: () => { say(`Lockers: <b>Permanent ${C.rs(3000)}/month</b> or <b>Temporary ${C.rs(1000)}/month</b>, for gents and ladies.`); setChips(['Fees', 'Training']); } },
    { k: /(train|trainer|trainers|coach|personal|pt\b|group|program|programme|guidance|instructor)/, a: () => { say(`Training options:<ul>${who !== 'ladies' ? `<li><span>General Training (gents)</span><span>${C.rs(3000)}/mo</span></li>` : ''}<li><span>Group Personal Training</span><span>${C.rs(5000)}/mo</span></li></ul>Special training packages are designed on demand.<br>` + waBtn('Assalam o Alaikum! I want to discuss a special training package at C4 Fitness Yard.', 'Ask for a custom package')); setChips(['Best value', 'Fees']); } },
    { k: /(best|value|discount|offer|deal|bundle|sasta|cheap)/, a: () => { say(`Best value: <b>${C.plans.bundle.name}</b> — <s>${C.rs(C.plans.bundle.was)}</s> <b>${C.rs(C.plans.bundle.price)}/month</b>. You save ${C.rs(C.plans.bundle.save)}.<br><a class="btn btn--sm btn--g" href="membership.html#builder"><span>Build this plan</span></a>`); } },
    { k: /(equipment|machine|machines|cardio|treadmill|weights|dumbbell|turf|attachment|boxing|bag|rack|zone|zones|facility|facilities)/, a: () => { say('Inside the yard: strength floor with racks and plate-loaded machines (100+ strength machines at North Chapter), cardio by the windows, a turf lane, the Attachment Station, and a boxing corner.<br><a class="btn btn--sm btn--ghost" href="yard.html"><span>See the yard</span></a>'); } },
    { k: /(join|admission|register|registration|signup|sign up|start|enroll|dakhla)/, a: () => { say('Joining is quick: pick a plan, come to your branch with a towel and proper shoes, and the desk sets you up. Registration details are confirmed on WhatsApp.<br>' + waBtn('Assalam o Alaikum! I want to join C4 Fitness Yard. What is the process and is there a registration fee?', 'Start joining')); } },
    { k: /(contact|number|phone|call|whatsapp|email)/, a: () => { say(`Call or WhatsApp <b>${C.phoneLocal}</b> · email ${C.email}<br>` + waBtn('Assalam o Alaikum!', 'Open WhatsApp')); } }
  ];
  function ask(text) {
    if (!text) return;
    say(esc(text), 'me');
    const t = text.toLowerCase();
    const hit = INTENTS.find(i => i.k.test(t));
    typing(() => {
      if (hit) return hit.a(t);
      say("I don't have that one on file — the front desk will answer it on WhatsApp. I've typed your question for you:<br>" + waBtn('Assalam o Alaikum! ' + text));
      setChips(MAIN);
    });
  }
  if (chat) {
    chips.addEventListener('click', e => { const b = e.target.closest('button'); if (b) ask(b.textContent); });
    $('.chat__f').addEventListener('submit', e => { e.preventDefault(); const i = $('input', e.target); const v = i.value.trim(); i.value = ''; ask(v); });
  }

  /* ---------- the Yard (3D) ---------- */
  const yard = $('.yard');
  if (yard) {
    const cards = $$('.ycard', yard), meters = $$('.yard__meter i', yard);
    let scene = null, last = -1;
    const setP = p => {
      const n = cards.length, idx = Math.min(n - 1, Math.floor(p * n * .999));
      if (idx !== last) { cards.forEach((c, i) => c.classList.toggle('is-on', i === idx)); last = idx; }
      meters.forEach((m, i) => m.style.setProperty('--p', Math.max(0, Math.min(1, p * n - i))));
      scene && scene.progress(p);
    };
    const onScroll = () => {
      const r = yard.getBoundingClientRect(), tot = r.height - innerHeight;
      setP(Math.max(0, Math.min(1, -r.top / tot)));
    };
    if (!reduce) {
      addEventListener('scroll', onScroll, { passive: true }); onScroll();
      const near = new IntersectionObserver(es => {
        if (!es[0].isIntersecting) return; near.disconnect();
        import('./scene-yard.js').then(m => {
          scene = m.mount($('.yard__pin', yard));
          if (scene) { yard.classList.add('has-3d'); onScroll(); }
        }).catch(() => {});
      }, { rootMargin: '600px' });
      near.observe(yard);
    } else cards.forEach(c => c.classList.add('is-on'));
  }

  /* ---------- boot ---------- */
  preloader().then(() => {});
  curtainIn();
})();
