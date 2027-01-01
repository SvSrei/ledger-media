/* LEDGER Christmas Eve — показ фото: вихрь, ёлка, карусель, полароиды, снегопад, мозаика, классика.
   LedgerShow({ list, src(a, w), fix(img, a), start }) — грузится из album.js только при нажатии на ▶ */
(function () {
  const CSS = `
.ls{position:fixed;inset:0;z-index:90;background:radial-gradient(ellipse at 50% 40%,var(--show-a,#1b4a33) 0,var(--show-b,#0d2419) 55%,var(--show-c,#06120c) 100%);color:#fff;overflow:hidden;font:600 14px Montserrat,system-ui,sans-serif;user-select:none;-webkit-user-select:none;touch-action:none}
.ls-stage{position:absolute;inset:0;overflow:hidden;perspective:1100px;transition:opacity .35s}
.ls-w{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}
.ls-c{position:absolute;left:0;top:0;border:0;padding:0;border-radius:8px;overflow:hidden;background:#24513a;cursor:pointer;will-change:transform,opacity;box-shadow:0 6px 18px rgba(0,0,0,.35)}
.ls-c img,.ls-f img{display:block;width:100%;height:100%;object-fit:cover;-webkit-user-drag:none;pointer-events:none}
.ls-pol{background:#fdfbf5;border-radius:3px;box-shadow:0 10px 26px rgba(0,0,0,.45)}
.ls-pol i{position:absolute;left:0;right:0;bottom:0;height:17%;display:grid;place-items:center;color:#3a3630;font:italic 600 14px 'Playfair Display',Georgia,serif;padding:0 8px;white-space:nowrap;overflow:hidden}
.ls-pol div{position:absolute;left:6%;right:6%;top:6%;bottom:17%;background:#ddd5c6;overflow:hidden}
.ls-dot{position:absolute;border-radius:50%;background:#fff;will-change:transform}
.ls-star{position:absolute;color:#f6d36b;font-size:64px;line-height:64px;width:64px;height:64px;left:-32px;text-align:center;text-shadow:0 0 30px #f6d36b}
.ls-mos{position:absolute;inset:0;display:grid;gap:4px;padding:4px}
.ls-mos .ls-c{position:relative;border-radius:6px;width:100%;height:100%;box-shadow:none}
.ls-k{position:absolute;inset:0}.ls-k img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .9s;-webkit-user-drag:none}
.ls-k img.on{opacity:1}
.ls-f{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,12,8,0);transition:background .4s;pointer-events:none;z-index:4}
.ls-f.on{background:rgba(4,12,8,.72);pointer-events:auto;cursor:zoom-out}
.ls-f figure{margin:0;display:flex;flex-direction:column;align-items:center;gap:10px;opacity:0}
.ls-f img{width:auto;height:auto;max-width:92vw;max-height:74vh;object-fit:contain;border:6px solid #fff;border-radius:4px;box-shadow:0 20px 70px rgba(0,0,0,.6)}
.ls-f figcaption{font:italic 600 18px 'Playfair Display',Georgia,serif}
.ls-ui{position:absolute;z-index:6;transition:opacity .4s}
.ls.idle .ls-ui{opacity:0;pointer-events:none}.ls.idle{cursor:none}
.ls-top{right:12px;top:calc(12px + env(safe-area-inset-top));display:flex;gap:8px}
.ls-top button{width:46px;height:46px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff;font-size:20px;cursor:pointer}
.ls-bar{left:0;right:0;bottom:0;padding:28px 12px calc(16px + env(safe-area-inset-bottom));display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;touch-action:pan-x;background:linear-gradient(transparent,rgba(0,0,0,.6))}
.ls-bar::-webkit-scrollbar{display:none}
.ls-bar::before,.ls-bar::after{content:'';margin:auto}
.ls-bar button{flex:none;min-height:44px;padding:0 16px;border-radius:22px;border:1.5px solid rgba(255,255,255,.5);background:rgba(0,0,0,.4);color:#fff;font:700 14px Montserrat,sans-serif;cursor:pointer}
.ls-bar button[aria-pressed=true]{background:#f6d36b;border-color:#f6d36b;color:#111}
.ls button:focus-visible{outline:3px solid #f6d36b;outline-offset:2px}`;
  const MODES = [['whirl', 'Вихрь'], ['tree', 'Ёлка'], ['ring', 'Карусель'], ['pol', 'Полароиды'], ['snow', 'Снегопад'], ['mos', 'Мозаика'], ['classic', 'Классика']];
  const R = (a, b) => a + Math.random() * (b - a), GA = 2.39996;

  window.LedgerShow = function (o) {
    if (!document.getElementById('ls-css')) { const s = document.createElement('style'); s.id = 'ls-css'; s.textContent = CSS; document.head.append(s); }
    const list = o.list; if (!list.length) return;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let mode = null; try { mode = localStorage.getItem('ledger-show'); } catch (e) {}
    if (!MODES.some(m => m[0] === mode)) mode = calm ? 'classic' : 'whirl';
    const el = document.createElement('div'); el.className = 'ls'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Показ фото');
    el.innerHTML = `<div class="ls-stage"></div><div class="ls-f"><figure><img alt=""><figcaption></figcaption></figure></div>
<div class="ls-ui ls-top"><button data-pause aria-label="Пауза">❚❚</button><button data-full aria-label="Во весь экран">⛶</button><button data-x aria-label="Закрыть">×</button></div>
<div class="ls-ui ls-bar">${MODES.map(m => `<button data-m="${m[0]}">${m[1]}</button>`).join('')}</div>`;
    document.body.append(el);
    const prevFocus = document.activeElement, overflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const stage = el.querySelector('.ls-stage'), foc = el.querySelector('.ls-f'), fig = foc.querySelector('figure'), fimg = foc.querySelector('img');
    let W = innerWidth, H = innerHeight, ph = W < 700, cur = null, raf = 0, last = 0, T = 0, paused = false, open = false, k = 0, spotAt = 5, gen = 0, lock = null, dead = false;
    const next = () => list[k++ % list.length];
    const put = (box, a, w) => { const i = new Image(); i.alt = ''; i.draggable = false; i.onerror = () => o.fix(i, a); i.src = o.src(a, w || 320); const old = box.querySelector('img');
      const go = () => { if (old && old.parentNode) old.remove(); }; if (old) i.onload = go; box.append(i); };
    const card = (a, s, h, parent) => { const b = document.createElement('div'); b.className = 'ls-c'; b.style.width = s + 'px'; b.style.height = (h || s) + 'px'; b.style.margin = `${-(h || s) / 2}px 0 0 ${-s / 2}px`; b.a = a; put(b, a); (parent || stage).append(b); return b; };
    const swap = b => { b.a = next(); put(b, b.a); };
    const world = () => { const w = document.createElement('div'); w.className = 'ls-w'; stage.append(w); return w; };
    const dots = (w, n) => Array.from({ length: n }, () => { const d = document.createElement('div'), s = R(2, 6); d.className = 'ls-dot'; d.style.cssText = `width:${s}px;height:${s}px;opacity:${R(.25, .8)}`; d.x = R(0, 1); d.y = R(0, 1); d.v = R(.02, .06); d.p = R(0, 6); w.append(d); return d; });
    const fall = (ds, dt) => ds.forEach(d => { d.y += d.v * dt; if (d.y > 1.02) { d.y = -.02; d.x = R(0, 1); } d.style.transform = `translate(${d.x * W + Math.sin(T + d.p) * 14}px,${d.y * H}px)`; });

    // крупное фото: вылетает из центра, повисает, улетает; по клику — остаётся, пока не закроют
    const show = (a, hold) => { const g = ++gen, i = new Image(); let tried = false;
      i.onload = () => { if (g !== gen || dead) return; fimg.src = i.src; foc.querySelector('figcaption').textContent = a.name || ''; open = hold; foc.classList.toggle('on', hold);
        fig.getAnimations().forEach(x => x.cancel());
        const kf = [{ opacity: 0, transform: calm ? 'none' : 'scale(.06) rotate(-160deg)' }, { opacity: 1, transform: 'none' }];
        if (hold) fig.animate(kf, { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' });
        else fig.animate([{ ...kf[0], offset: 0, easing: 'cubic-bezier(.2,.8,.2,1)' }, { ...kf[1], offset: .22 }, { opacity: 1, transform: 'scale(1.03)', offset: .82, easing: 'ease-in' }, { opacity: 0, transform: calm ? 'none' : 'scale(1.7)', offset: 1 }], { duration: 4600, fill: 'forwards' }); };
      i.onerror = () => { if (!tried) { tried = true; i.src = o.src(a, 320); } }; i.src = o.src(a, 1600); };
    const hide = () => { gen++; open = false; foc.classList.remove('on'); fig.getAnimations().forEach(x => x.cancel()); };
    const spot = dt => { spotAt -= dt; if (spotAt <= 0) { spotAt = 7.5; show(next(), false); } };

    let spin = 0, vel = 0;   // раскрутка пальцем или мышью
    const M = {
      whirl() { const w = world(), n = ph ? 30 : 52, D = 2600, S = ph ? 92 : 150, V = 210;
        const cs = Array.from({ length: n }, (_, i) => { const c = card(next(), S, 0, w); c.n = i; c.z = -D + i * (D + 500) / n; return c; });
        return dt => { spin += (dt * .32) + vel * dt; cs.forEach(c => { c.z += V * dt; if (c.z > 500) { c.z -= D + 500; swap(c); }
            const p = (c.z + D) / (D + 500), r = Math.max(W, H) * (.16 + .34 * p) + (c.n % 3) * 46, an = c.n * GA + spin + p * 2.4;
            c.style.transform = `translate3d(${Math.cos(an) * r}px,${Math.sin(an) * r * .72}px,${c.z}px) rotateZ(${Math.sin(an) * 14}deg) rotateY(${-Math.cos(an) * 34}deg)`;
            c.style.opacity = Math.min(1, p * 5, (500 - c.z) / 260); }); spot(dt); }; },
      tree() { const w = world(), n = ph ? 58 : 84, h = H * .74, rad = Math.min(W * .46, h * .46), S = ph ? 50 : Math.max(62, H * .1), ds = dots(stage, 40);
        const st = document.createElement('div'); st.className = 'ls-star'; st.textContent = '★'; st.style.top = -h / 2 - 78 + 'px'; w.append(st);
        const cs = Array.from({ length: n }, (_, i) => { const c = card(next(), S, 0, w), q = Math.sqrt((i + .6) / n); c.q = q; c.n = i; c.t = R(6, 30); c.style.borderRadius = '6px'; return c; });
        return dt => { spin += dt * .35 + vel * dt; w.style.transform = `translateY(${H * .01}px)`; fall(ds, dt); cs.forEach(c => { const an = c.n * GA + spin, r = rad * c.q, z = Math.sin(an) * r;
            c.style.transform = `translate3d(${Math.cos(an) * r}px,${(c.q - .5) * h}px,${z}px) rotateY(${Math.cos(an) * 38}deg)`; c.style.filter = `brightness(${(.62 + .38 * (z / rad + 1) / 2 + .04).toFixed(2)})`;
            c.t -= dt; if (c.t < 0 && z < 0) { c.t = R(14, 34); swap(c); } }); spot(dt); }; },
      ring() { const w = world(), n = ph ? 9 : 12, S = ph ? Math.min(W * .56, H * .4) : Math.min(H * .46, W * .26), rad = S * n / 5.4;
        const cs = Array.from({ length: n }, (_, i) => { const c = card(next(), S, S * 1.12, w); c.n = i; c.back = false; return c; });
        return dt => { spin += dt * .22 + vel * dt; w.style.transform = `translateY(-${H * .03}px) translateZ(${-rad}px) rotateX(-5deg)`; cs.forEach(c => { const an = c.n / n * 6.2832 + spin, f = Math.cos(an);
            c.style.transform = `rotateY(${an}rad) translateZ(${rad}px)`; c.style.opacity = Math.max(.12, .5 + f * .6); if (f < -.8 && !c.back) { c.back = true; swap(c); } if (f > 0) c.back = false; }); }; },
      pol() { const S = ph ? W * .56 : Math.min(300, W * .22), max = ph ? 9 : 18, cs = []; let t = 0, n = 0;
        return dt => { t -= dt; if (t > 0) return; t = 1.7; const a = next(), c = document.createElement('div'), g = n++;
            c.className = 'ls-c ls-pol'; c.a = a; c.style.width = S + 'px'; c.style.height = S * 1.18 + 'px'; c.innerHTML = '<div></div><i></i>'; c.lastChild.textContent = a.name || ''; put(c.firstChild, a, S > 200 ? 1000 : 320);
            const cols = ph ? 2 : 4, x = ((g * 3) % cols + .5) / cols * W * .92 + W * .04 - S / 2 + R(-40, 40) * (ph ? .5 : 1), y = R(.03, .97) * Math.max(10, H - S * 1.18 - 70), r = R(-14, 14);
            const end = `translate(${x}px,${y}px) rotate(${r}deg)`; c.style.transform = end; stage.append(c); cs.push(c);
            c.animate([{ transform: `translate(${x + R(-120, 120)}px,${y - 160}px) rotate(${r + R(-50, 50)}deg) scale(1.9)`, opacity: 0 }, { transform: end, opacity: 1 }], { duration: calm ? 0 : 750, easing: 'cubic-bezier(.2,.8,.3,1)' });
            if (cs.length > max) { const d = cs.shift(); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).onfinish = () => d.remove(); } }; },
      snow() { const n = ph ? 16 : 30, ds = dots(stage, ph ? 40 : 80);
        const cs = Array.from({ length: n }, (_, i) => { const d = (i + 1) / n, S = (ph ? 70 : 110) + d * (ph ? 80 : 150), c = card(next(), S); c.d = d; c.S = S; c.x = R(.04, .96); c.y = R(-.2, 1.1); c.p = R(0, 6); c.style.filter = `brightness(${.6 + d * .4})`; return c; });
        return dt => { fall(ds, dt); cs.forEach(c => { c.y += dt * (.035 + c.d * .06); if (c.y * H > H + c.S) { c.y = -c.S / H; c.x = R(.04, .96); swap(c); }
            c.style.transform = `translate(${c.x * W + Math.sin(T * .6 + c.p) * 40 * c.d}px,${c.y * H}px) rotate(${Math.sin(T * .5 + c.p) * 13}deg)`; }); spot(dt); }; },
      mos() { const g = document.createElement('div'), q = ph ? 3 : Math.max(5, Math.round(W / 210)), rows = Math.max(2, Math.round(H / (W / q))); g.className = 'ls-mos'; g.style.gridTemplateColumns = `repeat(${q},1fr)`; g.style.gridTemplateRows = `repeat(${rows},1fr)`; stage.append(g);
        const cs = Array.from({ length: q * rows }, () => { const c = card(next(), 1, 1, g); c.style.cssText = ''; return c; }); let t = 1, prev = -1;
        return dt => { t -= dt; if (t > 0) return; t = ph ? .9 : .5; let i; do i = Math.floor(R(0, cs.length)); while (i === prev); prev = i; const c = cs[i];
            if (calm) return swap(c); const pre = new Image(), a = next(); pre.src = o.src(a, 320);
            c.animate([{ transform: 'perspective(700px) rotateY(0)' }, { transform: 'perspective(700px) rotateY(90deg)' }], { duration: 280, easing: 'ease-in' }).onfinish = () => { c.a = a; const old = c.querySelector('img'); if (old) old.remove(); put(c, a);
              c.animate([{ transform: 'perspective(700px) rotateY(-90deg)' }, { transform: 'perspective(700px) rotateY(0)' }], { duration: 320, easing: 'ease-out' }); }; }; },
      classic() { const w = document.createElement('div'); w.className = 'ls-k'; stage.append(w); let t = 0, busy = false;
        return dt => { t -= dt; if (t > 0 || busy) return; busy = true; const a = next(), i = new Image(); i.alt = a.name || ''; let bad = false;
            i.onload = () => { if (!w.isConnected) return; w.querySelectorAll('img').forEach(x => { x.classList.remove('on'); setTimeout(() => x.remove(), 1000); }); w.append(i); void i.offsetWidth; i.classList.add('on');
              if (!calm) { const z = Math.random() < .5; i.animate([{ transform: `scale(${z ? 1 : 1.12})` }, { transform: `scale(${z ? 1.12 : 1})` }], { duration: 6500, fill: 'forwards' }); }
              t = 5; busy = false; };
            i.onerror = () => { if (!bad) { bad = true; i.src = o.src(a, 320); } else { busy = false; t = 0.2; } }; i.src = o.src(a, 1600); }; }
    };
    const start = m => { mode = m; try { localStorage.setItem('ledger-show', m); } catch (e) {} hide(); stage.innerHTML = ''; W = innerWidth; H = innerHeight; ph = W < 700; spotAt = 4; vel = 0;
      el.querySelectorAll('[data-m]').forEach(b => { const on = b.dataset.m === m; b.setAttribute('aria-pressed', on); if (on) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }); cur = M[m](); };
    const setPause = p => { paused = p; const b = el.querySelector('[data-pause]'); b.textContent = p ? '▶' : '❚❚'; b.setAttribute('aria-label', p ? 'Продолжить' : 'Пауза'); };
    const tick = t => { raf = requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (paused || open) return; T += dt; vel *= Math.pow(.2, dt); cur(dt); };
    let idle = 0; const wake = () => { el.classList.remove('idle'); clearTimeout(idle); idle = setTimeout(() => el.classList.add('idle'), 4000); };
    const close = () => { dead = true; gen++; cancelAnimationFrame(raf); clearTimeout(idle); removeEventListener('keydown', key, true); removeEventListener('resize', rs); document.removeEventListener('visibilitychange', wl); if (lock) lock.release().catch(() => {}); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); document.documentElement.style.overflow = overflow; el.remove(); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    const key = e => { wake(); const i = MODES.findIndex(m => m[0] === mode); if (e.key === 'Escape') { open ? hide() : close(); } else if (e.key === ' ') { if (e.target.closest && e.target.closest('.ls button')) return; e.preventDefault(); setPause(!paused); } else if (e.key === 'ArrowRight') start(MODES[(i + 1) % MODES.length][0]); else if (e.key === 'ArrowLeft') start(MODES[(i + MODES.length - 1) % MODES.length][0]); else return; e.stopPropagation(); };
    let rt = 0, rw = W; const rs = () => { clearTimeout(rt); rt = setTimeout(() => { if (innerWidth !== rw || Math.abs(innerHeight - H) > 120) { rw = innerWidth; start(mode); } }, 250); };
    const wl = () => { if (!document.hidden && navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { if (dead) l.release(); else lock = l; }).catch(() => {}); };   // экран не гаснет во время показа
    let dn = null;
    el.addEventListener('pointerdown', e => { wake(); dn = { x: e.clientX, y: e.clientY, px: e.clientX, moved: false }; });
    el.addEventListener('pointermove', e => { wake(); if (!dn) return; const d = e.clientX - dn.px; dn.px = e.clientX; if (Math.hypot(e.clientX - dn.x, e.clientY - dn.y) > 8) dn.moved = true; if (dn.moved && !open) { spin += d * .004; vel = d * .06; } });
    addEventListener('pointerup', () => { setTimeout(() => dn = null, 0); });
    el.addEventListener('click', e => { const t = e.target; if (dn && dn.moved) return;
      const m = t.closest('[data-m]'); if (m) return start(m.dataset.m);
      if (t.closest('[data-x]')) return close();
      if (t.closest('[data-pause]')) return setPause(!paused);
      if (t.closest('[data-full]')) { document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen && el.requestFullscreen().catch(() => {}); return; }
      if (open) return hide();
      const c = t.closest('.ls-c'); if (c && c.a) show(c.a, true); });
    if (!el.requestFullscreen) el.querySelector('[data-full]').hidden = true;
    addEventListener('keydown', key, true); addEventListener('resize', rs); document.addEventListener('visibilitychange', wl);
    start(mode); wake(); wl(); raf = requestAnimationFrame(tick); el.querySelector('[data-x]').focus({ preventScroll: true });
    return { close, start };
  };
})();
