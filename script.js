(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const wide = matchMedia('(min-width: 60rem)');

  // tabs: the install line and the provider switcher
  document.querySelectorAll('[data-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    const select = (i, focus) => {
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
      panels.forEach((p, n) => { p.hidden = n !== i; });
      if (focus) tabs[i].focus({ preventScroll: true });
      if (focus) tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false));
      t.addEventListener('keydown', (e) => {
        const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault(); select((to + tabs.length) % tabs.length, true);
      });
    });
    select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')), false);
  });

  // copy: the command that is showing, or the one the button names
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('[data-copy-label]');
    const idle = label ? label.textContent : '';
    let timer;
    btn.addEventListener('click', async () => {
      const scope = btn.closest('[data-install]') || btn.parentElement;
      const shown = [...scope.querySelectorAll('code')].find((c) => !c.closest('[hidden]'));
      const text = btn.dataset.copy || (shown ? shown.textContent.trim() : '');
      try { await navigator.clipboard.writeText(text); } catch { return; }
      btn.classList.add('is-done');
      if (label) label.textContent = 'Copied';
      clearTimeout(timer);
      timer = setTimeout(() => { btn.classList.remove('is-done'); if (label) label.textContent = idle; }, 1400);
    });
  });

  // the bar: it retracts on the way down, returns on the way up
  const bar = document.querySelector('[data-bar]');
  if (bar) {
    const menu = bar.querySelector('[data-menu]');
    let last = scrollY, ticking = false;
    addEventListener('scroll', () => {
      if (ticking) return; ticking = true;
      requestAnimationFrame(() => {
        const y = scrollY, open = bar.classList.contains('is-open');
        if (!open && Math.abs(y - last) > 6) bar.classList.toggle('is-away', y > last && y > 240);
        last = y; ticking = false;
      });
    }, { passive: true });
    bar.addEventListener('focusin', () => bar.classList.remove('is-away'));
    if (menu) {
      const set = (open) => { bar.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', String(open)); };
      menu.addEventListener('click', () => set(!bar.classList.contains('is-open')));
      bar.querySelectorAll('.bar__links a').forEach((a) => a.addEventListener('click', () => set(false)));
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('is-open')) { set(false); menu.focus(); } });
    }
  }

  // the map lights up node by node, once
  const map = document.querySelector('[data-map]');
  if (map && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { map.classList.add('is-in'); io.disconnect(); } }), { rootMargin: '0px 0px -20% 0px' });
    io.observe(map);
  } else if (map) map.classList.add('is-in');

  // the pinned run: one well held while its five beats pass
  const pin = document.querySelector('[data-pin]');
  if (pin) {
    const stage = pin.querySelector('[data-pin-stage]');
    const beats = [...pin.querySelectorAll('[data-beat]')];
    const figs = beats.map((b) => b.querySelector('figure'));
    const show = (i) => { beats.forEach((b, n) => b.classList.toggle('is-on', n === i)); figs.forEach((f, n) => f.classList.toggle('is-on', n === i)); };
    let ticking = false;
    const pick = () => {
      ticking = false;
      if (!pin.classList.contains('is-pinned')) return;
      const mid = innerHeight / 2;
      let at = 0;
      beats.forEach((b, n) => { if (b.getBoundingClientRect().top <= mid) at = n; });
      show(at);
    };
    const place = () => {
      const on = wide.matches;
      pin.classList.toggle('is-pinned', on);
      figs.forEach((f, n) => (on ? stage : beats[n]).append(f));
      if (on) pick();
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(pick); } }, { passive: true });
    wide.addEventListener('change', place); place();
  }

  // the glyph picture: the letter pi, each lit cell one character of pi's provider names
  const art = document.querySelector('[data-art]');
  if (art && window.ART) {
    const canvas = art.querySelector('canvas'), ctx = canvas.getContext('2d');
    const { cols, rows, text } = window.ART, nrows = rows.length;
    const css = getComputedStyle(document.documentElement);
    const ramp = Array.from({ length: 8 }, (_, i) => css.getPropertyValue(`--glyph-${i}`).trim());
    const accent = css.getPropertyValue('--color-accent').trim();
    const family = css.getPropertyValue('--font-display').trim();
    const cells = [];
    let n = 0;
    rows.forEach((row, r) => { for (let c = 0; c < cols; c++) { const l = +row[c]; if (l) cells.push({ r, c, l, ch: text[n++ % text.length], heat: 0 }); } });
    let w = 0, h = 0, cw = 0, chh = 0, raf = 0, resolved = 0, start = 0;
    const noise = '+-|/.:=#';
    const size = () => {
      const box = art.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      w = box.width; h = box.height; cw = w / cols; chh = h / nrows;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const big = `500 ${(chh * 0.86).toFixed(2)}px ${family}`, small = `500 ${(chh * 0.86 * 0.62).toFixed(2)}px ${family}`;
      let hot = false, font = '';
      for (const cell of cells) {
        const live = cell.r < resolved;
        const f = cell.l <= 3 && cell.heat < 0.05 ? small : big;
        if (f !== font) { ctx.font = f; font = f; }
        ctx.fillStyle = cell.heat > 0.05 ? accent : ramp[live ? cell.l - 1 : Math.max(0, cell.l - 3)];
        ctx.globalAlpha = cell.heat > 0.05 ? 0.55 + 0.45 * cell.heat : 1;
        const ch = live ? cell.ch : noise[(cell.r * 7 + cell.c * 13 + (resolved | 0)) % noise.length];
        ctx.fillText(ch, (cell.c + 0.5) * cw, (cell.r + 0.5) * chh);
        if (cell.heat > 0.05) { cell.heat *= 0.9; hot = true; } else cell.heat = 0;
      }
      ctx.globalAlpha = 1;
      return hot;
    };
    const tick = (t) => {
      if (!start) start = t;
      if (resolved < nrows) resolved = Math.min(nrows, ((t - start) / 1500) * nrows);
      const hot = draw();
      raf = resolved < nrows || hot ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
    if (reduced.matches) resolved = nrows;
    art.addEventListener('pointermove', (e) => {
      if (reduced.matches) return;
      const box = art.getBoundingClientRect(), x = (e.clientX - box.left) / cw, y = (e.clientY - box.top) / chh;
      for (const cell of cells) { const d = Math.hypot(cell.c - x, (cell.r - y) * 1.85); if (d < 5) cell.heat = Math.max(cell.heat, 1 - d / 5); }
      wake();
    });
    new ResizeObserver(size).observe(art);
    const ready = document.fonts && document.fonts.load ? document.fonts.load(`500 12px ${family}`) : Promise.resolve();
    ready.then(() => { size(); wake(); }, () => { size(); wake(); });
  }
})();
