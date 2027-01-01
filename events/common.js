/* Общее для страниц мероприятий: связь с сервером, имя гостя, подготовка фото, отправка видео */
(function () {
  const Q = new URLSearchParams(location.search), API = window.LEDGER_EVENTS_API || '';
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const json = async (r, ms) => { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 120000); try { return await (await fetch(r.url, { ...r.o, signal: c.signal })).json(); } finally { clearTimeout(t); } };
  const L = window.L = {
    API, Q, ls, $: id => document.getElementById(id),
    esc: s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    get: q => json({ url: API + '?' + new URLSearchParams(q) }, 60000),
    post: (b, ms) => json({ url: API, o: { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(b) } }, ms),
    time: s => Date.parse(s + '+03:00'),
    day: s => { const d = new Date(s.slice(0, 10) + 'T12:00:00Z'); return d.getUTCDate() + ' ' + ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'][d.getUTCMonth()]; },
    until: s => L.day(s) + ', ' + s.slice(11, 16),
    toast: t => { let e = L.$('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; e.setAttribute('role', 'status'); document.body.append(e); } e.textContent = t; e.classList.add('on'); clearTimeout(L._t); L._t = setTimeout(() => e.classList.remove('on'), 3200); },
    theme: t => { document.documentElement.dataset.theme = t || ''; },
    name: v => v === undefined ? ls('ledger-name') || '' : ls('ledger-name', v.trim().replace(/\s+/g, ' ')), full: v => v.trim().split(/\s+/).filter(w => w.length > 1).length >= 2,
    fail: (h, p) => { document.body.innerHTML = `<div class="msg"><div><h1>${h}</h1><p>${p || ''}</p></div></div>`; }
  };
  L.dev = ls('ledger-dev'); if (!L.dev || L.dev.length < 6) { L.dev = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => x.toString(36)).join('').slice(0, 12).padEnd(8, 'x'); ls('ledger-dev', L.dev); }
  // отпечаток картинки: у почти одинаковых фото он почти одинаковый
  L.dhash = i => { try { const r = ((i.naturalWidth || i.width) / (i.naturalHeight || i.height)).toFixed(3), to = (s, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, w, h); return c; };
    let s = i, w = 9 * 256, h = 8 * 256; while (w > (i.naturalWidth || i.width) || h > (i.naturalHeight || i.height)) { w /= 2; h /= 2; } while (w > 9) { s = to(s, w, h); w /= 2; h /= 2; } const x = to(s, 9, 8).getContext('2d'); const d = x.getImageData(0, 0, 9, 8).data, g = k => d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11; let o = ''; for (let y = 0; y < 8; y++) for (let n = 0, v = 0, a = 0; a < 8; a++) { v = v * 2 + (g((y * 9 + a) * 4) > g((y * 9 + a + 1) * 4) ? 1 : 0); if (++n === 4) { o += v.toString(16); n = v = 0; } } return o + ':' + r; } catch (e) { return ''; } };
  // отпечаток браузера: тот же телефон под другим именем или в режиме инкогнито даёт тот же отпечаток
  L.fp = () => { if (L._fp !== undefined) return L._fp; try { const c = document.createElement('canvas'); c.width = 240; c.height = 40; const x = c.getContext('2d'); x.font = '16px Arial'; x.fillStyle = '#f60'; x.fillRect(0, 0, 110, 30); x.fillStyle = '#069'; x.fillText('LEDGER \u2713 \u{1F384}', 2, 20); let gl = ''; try { const g = document.createElement('canvas').getContext('webgl'), d = g && g.getExtension('WEBGL_debug_renderer_info'); gl = d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) {}
    const s = [navigator.userAgent, navigator.language, (navigator.languages || []).join(), screen.width, screen.height, screen.colorDepth, devicePixelRatio, new Date().getTimezoneOffset(), navigator.hardwareConcurrency || '', navigator.platform || '', navigator.maxTouchPoints || 0, gl, c.toDataURL()].join('|'); let h = 2166136261, k = 5381; for (let i = 0; i < s.length; i++) { const n = s.charCodeAt(i); h = Math.imul(h ^ n, 16777619); k = Math.imul(k, 33) ^ n; } L._fp = (h >>> 0).toString(36) + (k >>> 0).toString(36); } catch (e) { L._fp = ''; } return L._fp; };
  L.inc = 0; try { navigator.storage.estimate().then(e => { if (e.quota && e.quota < 150 * 1048576) L.inc = 1; }).catch(() => {}); } catch (e) {}
  L.mission = (e, type) => type !== 'phrase' ? 'mission.html?e=' + e : e === 'christmas-2026' ? '../xmas/grinch.html?e=' + e : 'phrase.html?e=' + e;
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  L.script = script;
  let ht = null;
  // любое фото (и HEIC) → JPEG; сторона до max
  L.jpeg = async (f, max) => {
    let b = null; try { b = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch (e) {}
    if (!b) b = await new Promise(ok => { const i = new Image(), u = URL.createObjectURL(f); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
    if (!b) { await (ht || (ht = script('../xmas/lib/heic-to.js'))); b = await createImageBitmap(await window.HeicTo({ blob: f, type: 'image/jpeg', quality: .92 })); }
    const w = b.naturalWidth || b.width, h = b.naturalHeight || b.height, k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    const out = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .88)); out.dh = L.dhash(c); return out;
  };
  L.b64 = b => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(b); });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // видео на Google Диск: сначала напрямую, если браузер или сеть не дают — кусками через сервер
  L.video = async (file, base, pre, on) => {
    const type = file.type || (/\.mov$/i.test(file.name) ? 'video/quicktime' : 'video/mp4'), s = await L.post({ ...base, a: pre + 'vstart', size: file.size, type, origin: location.origin }); if (!s.ok) return s;
    let sent = false;
    if (s.direct) sent = await new Promise(ok => { const x = new XMLHttpRequest(); x.open('PUT', s.direct); x.setRequestHeader('Content-Type', type); x.upload.onprogress = e => on(e.loaded / file.size); x.onload = () => ok(x.status === 200 || x.status === 201); x.onerror = () => ok(false); x.send(file); });
    const done = async () => { for (let i = 0; ; i++) { try { const r = await L.post({ ...base, a: pre + 'vdone', sid: s.sid }); if (r.ok || r.error === 'limit' || i > 1) return r; } catch (e) { if (i > 1) throw e; } await wait(2000); } };
    if (sent) return done();
    let sid = s.sid; if (s.direct) { const r = await done(); if (r.ok || r.error === 'limit') return r; const n = await L.post({ ...base, a: pre + 'vstart', size: file.size, type }); if (!n.ok) return n; sid = s.sid = n.sid; }
    const step = 20 * 262144; for (let at = 0; at < file.size; at += step) { const data = await L.b64(file.slice(at, at + step)); for (let i = 0; ; i++) { let r; try { r = await L.post({ ...base, a: pre + 'vchunk', sid, at, data }, 180000); } catch (e) { r = { ok: false, error: 'net' }; } if (r.ok) break; if (i > 3 || r.error === 'session') return r; await wait(1500 * (i + 1)); } on(Math.min(1, (at + step) / file.size)); }
    return done();
  };
  L.openVideo = (v, c, base) => {
    const m = document.createElement('div'); m.className = 'vmod'; const own = (c && !c.lite) || (v.kind === 'yadisk'), u = base + v.id, src = v.kind === 'youtube' ? `https://www.youtube-nocookie.com/embed/${v.vid}?autoplay=1&rel=0` : `https://drive.google.com/file/d/${v.vid}/preview`;
    m.innerHTML = `<div class="vbox"><button class="vx" aria-label="Закрыть">×</button>${own ? `<video controls autoplay playsinline ${c && !c.lite ? `poster="${L.esc(u)}.jpg" src="${L.esc(u)}.mp4"` : ''}></video>` : `<iframe src="${L.esc(src)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`}<a href="${L.esc(v.url)}" target="_blank" rel="noopener" ${own ? 'hidden' : ''}>Не открывается? Смотреть по ссылке ↗</a></div>`;
    const vid = m.querySelector('video'), a = m.querySelector('a'), close = () => { if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); } removeEventListener('keydown', key); m.remove(); }, key = e => { if (e.key === 'Escape') close(); };
    m.onclick = e => { if (e.target === m || e.target.closest('.vx')) close(); }; addEventListener('keydown', key); document.body.append(m); m.querySelector('.vx').focus();
    if (vid) { vid.onerror = () => { a.hidden = false; }; if (!c || c.lite) fetch('https://cloud-api.yandex.net/v1/disk/public/resources?public_key=' + encodeURIComponent(v.url)).then(r => r.json()).then(j => { if (!j.file) throw 0; if (m.isConnected) vid.src = j.file; }).catch(() => { a.hidden = false; }); }
  };
  L.thumb = v => v.kind === 'youtube' ? `https://i.ytimg.com/vi/${v.vid}/hqdefault.jpg` : v.kind === 'gdrive' ? `https://drive.google.com/thumbnail?id=${encodeURIComponent(v.vid)}&sz=w640` : '';
})();
