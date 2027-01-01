/* LEDGER Christmas Eve — альбом фото (общий для страницы билета и галереи).
   LedgerAlbum(root, opts) — рисует панель, сетку/ленту, просмотр на весь экран и слайд-шоу.
   Для других мероприятий: base (папка со show.js), vbase (папка видео), key (память телефона), head (надпись под числом), q (доп. параметры запроса)
   opts: api, demo, dev, voteEnd (Date), name(): string, setName(v), nameOk(v), sameName(a,b), fx(kind), burst(x,y,n), onInfo(text) */
(function () {
  const STYLE = `
.la{--la-ink:#141414;--la-soft:#5c574f;--la-red:#e8392f;--la-line:#ddd5c6}
.la [hidden]{display:none!important}
.la-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0 10px}
.la-seg{display:flex;border:1.5px solid var(--la-ink);border-radius:22px;overflow:hidden}
.la-seg button{min-height:42px;padding:6px 14px;border:0;background:#fff;color:var(--la-ink);font:600 14px Montserrat,sans-serif;cursor:pointer;transition:background .2s,color .2s}
.la-seg button[aria-pressed=true]{background:var(--la-ink);color:#fff}
.la-seg svg{width:18px;height:18px;vertical-align:-4px;fill:none;stroke:currentColor;stroke-width:2}
.la-btn{min-height:44px;padding:8px 16px;border-radius:22px;border:1.5px solid var(--la-ink);background:#fff;color:var(--la-ink);font:700 14px Montserrat,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.la-btn.red{background:var(--la-red);border-color:var(--la-red);color:#fff;margin-left:auto}
.la-btn b{background:var(--la-ink);color:#fff;border-radius:10px;padding:0 7px;font-size:12px}
.la-panel{background:#fff;border:1.5px solid var(--la-line);border-radius:16px;padding:12px;margin-bottom:10px;box-shadow:0 12px 30px -16px rgba(0,0,0,.35);animation:la-in .25s ease both}
.la-panel input{width:100%;min-height:44px;border-radius:10px;border:1.5px solid var(--la-line);padding:0 12px;font:500 16px Montserrat,sans-serif;margin-bottom:8px}
.la-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:2px 10px;max-height:260px;overflow:auto}
.la-list label{display:flex;align-items:center;gap:10px;min-height:40px;padding:4px 6px;border-radius:8px;cursor:pointer;font-size:15px}
.la-list label:hover{background:#f6f2ea}.la-list input{width:20px;height:20px;margin:0;accent-color:var(--la-red)}
.la-list span{flex:1}.la-list small{color:var(--la-soft)}
.la-pf{display:flex;justify-content:space-between;gap:8px;margin-top:8px}
.la-sel{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.la-sel button{min-height:34px;padding:4px 10px 4px 12px;border-radius:17px;border:0;background:var(--la-ink);color:#fff;font:600 13px Montserrat,sans-serif;cursor:pointer}
.la-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:4px}
@media(min-width:700px){.la-grid{grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:5px}}
.la-grid .la-hrt{right:4px;bottom:4px;min-height:27px;padding:2px 7px;font-size:12px;gap:3px}.la-grid .la-hrt svg{width:14px;height:14px}
.la-lay{min-height:34px;padding:4px 30px 4px 12px;border-radius:22px;border:1.5px solid var(--la-ink);color:var(--la-ink);font:700 13px Montserrat,sans-serif;cursor:pointer;-webkit-appearance:none;appearance:none;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M0 0h10L5 6z' fill='%23141414'/%3E%3C/svg%3E") no-repeat right 12px center/9px}
@media(max-width:700px){.la-lay{font-size:16px}}
.la-tree{display:flex;flex-direction:column;align-items:center;gap:4px}.la-tree>div{display:flex;gap:4px}.la-tree .la-cell{width:var(--s)}
.la-tree .la-ph{border-radius:6px}.la-tree.sm .la-hrt{display:none}.la-tree.sm .la-medal{width:18px;height:18px;font-size:10px;left:2px;top:2px}
.la-head.la-vhero{position:relative;width:100vw;margin:-10px 0 14px calc(50% - 50vw);height:min(66vh,620px);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 16px 30px;overflow:hidden;background:var(--show-b,#0d2419);color:#fff;cursor:pointer}
.la-vhero>.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 62%}
.la-vhero::after{content:'';position:absolute;inset:0;background:linear-gradient(rgba(6,18,12,.1) 20%,rgba(6,18,12,.5) 55%,rgba(6,18,12,.92))}
.la-vhero>:not(.bg){position:relative;z-index:1}.la-head.la-vhero b{color:#fff}
.la-head .la-vgo{display:none}.la-head.la-vhero .la-vgo{display:inline-flex;align-items:center;min-height:50px;margin-top:16px;padding:0 24px;border:0;border-radius:25px;background:var(--la-red);color:#fff;font:800 16px Montserrat,sans-serif;cursor:pointer}
@media(max-width:700px){.la-head.la-vhero{height:min(56vh,460px);padding-bottom:20px}}
.la-vt{position:relative;border:0;padding:0;border-radius:8px;overflow:hidden;background:var(--show-b,#0d2419);cursor:pointer;display:block}
.la-vt .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.la-vt i{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;background:rgba(232,57,47,.94);color:#fff;display:grid;place-items:center;font:20px/1 sans-serif;padding-left:4px}
.la-vt span{position:absolute;left:0;right:0;bottom:0;padding:26px 10px 8px;color:#fff;font:700 13px/1.3 Montserrat,sans-serif;text-align:left;background:linear-gradient(transparent,rgba(0,0,0,.75))}
.la-vrow{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:16px}.la-vrow .la-vt{width:min(100%,300px);aspect-ratio:16/9}
.la-head{text-align:center;margin:18px 0 16px;color:var(--la-ink)}
.la-head b{display:block;font:700 clamp(56px,11vw,104px)/1 'Playfair Display',Georgia,serif;color:var(--la-red);font-variant-numeric:lining-nums}
.la-head span{display:block;margin-top:4px;font:italic 600 clamp(19px,3.4vw,30px)/1.25 'Playfair Display',Georgia,serif}
.la-cell{position:relative;will-change:transform}
.la-ph{padding:0;border:0;width:100%;aspect-ratio:1;border-radius:8px;overflow:hidden;background:#e9e2d4;cursor:pointer;display:block}
.la-ph img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;transition:opacity .5s,transform .4s}
.la-ph img.ld{opacity:1}.la-ph:hover img{transform:scale(1.04)}
.la-hrt{position:absolute;right:5px;bottom:5px;display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:3px 9px;border-radius:16px;background:rgba(0,0,0,.55);color:#fff;font:700 13px Montserrat,sans-serif;cursor:pointer;border:0}
.la-hrt svg{width:16px;height:16px;fill:none;stroke:#fff;stroke-width:2;transition:transform .3s}
.la-hrt.on svg{fill:var(--la-red);stroke:var(--la-red)}.la-hrt.pop svg{animation:la-pop .45s ease}
@keyframes la-pop{40%{transform:scale(1.6)}}
.la-medal{position:absolute;left:5px;top:5px;width:26px;height:26px;border-radius:50%;background:#f6d36b;color:#111;font:800 13px Montserrat,sans-serif;display:grid;place-items:center;box-shadow:0 2px 6px rgba(0,0,0,.3)}
.la-feedwrap{position:relative}
.la-feed{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:10px;scrollbar-width:thin;cursor:grab;overscroll-behavior-x:contain}
.la-feed.drag{cursor:grabbing;scroll-snap-type:none}
.la-card{flex:none;scroll-snap-align:center;position:relative;height:min(62vh,560px);border-radius:14px;overflow:hidden;background:#e9e2d4}
.la-card img{height:100%;width:auto;max-width:86vw;object-fit:cover;display:block;opacity:0;transition:opacity .5s;-webkit-user-drag:none;user-select:none}
.la-card img.ld{opacity:1}
.la-card .la-cap{position:absolute;left:0;right:0;bottom:0;padding:30px 12px 10px;background:linear-gradient(transparent,rgba(0,0,0,.6));color:#fff;font:600 14px Montserrat,sans-serif;display:flex;justify-content:space-between;align-items:flex-end}
.la-card .la-hrt{position:static}
.la-arr{position:absolute;top:50%;translate:0 -50%;width:48px;height:48px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#111;font-size:24px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,.25);z-index:2}
.la-arr.l{left:6px}.la-arr.r{right:6px}
.la-demo{width:100%;height:100%;display:grid;place-items:end start;padding:8px;color:#fff;font:700 12px Montserrat,sans-serif}
.la-empty{padding:30px 0;color:var(--la-soft);text-align:center}
.la-lb{position:fixed;inset:0;z-index:80;background:#050806;display:flex;flex-direction:column;opacity:0;pointer-events:none;transition:opacity .35s;touch-action:pan-y}
.la-lb.on{opacity:1;pointer-events:auto}
.la-stage{position:relative;flex:1;overflow:hidden}
.la-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;opacity:0;transition:opacity .9s ease;-webkit-user-drag:none;user-select:none}
.la-stage img.cur{opacity:1}
.la-lb.nav .la-stage img{transition:opacity .35s ease}
.la-stage img.fx-zin{animation:la-zin 5s ease-out both}.la-stage img.fx-zout{animation:la-zout 5s ease-out both}
.la-stage img.fx-pl{animation:la-pl 5s ease-in-out both}.la-stage img.fx-pr{animation:la-pr 5s ease-in-out both}
.la-stage img.fx-up{animation:la-up 5s ease-out both}.la-stage img.fx-rot{animation:la-rot 5s ease-out both}
@keyframes la-zin{from{transform:scale(1)}to{transform:scale(1.14)}}
@keyframes la-zout{from{transform:scale(1.16)}to{transform:scale(1)}}
@keyframes la-pl{from{transform:scale(1.12) translateX(3%)}to{transform:scale(1.12) translateX(-3%)}}
@keyframes la-pr{from{transform:scale(1.12) translateX(-3%)}to{transform:scale(1.12) translateX(3%)}}
@keyframes la-up{from{transform:scale(1.1) translateY(3%)}to{transform:scale(1.1) translateY(-2%)}}
@keyframes la-rot{from{transform:scale(1.15) rotate(-1.5deg)}to{transform:scale(1.03) rotate(0)}}
.la-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px calc(14px + env(safe-area-inset-bottom));color:#fff;font:600 15px Montserrat,sans-serif}
.la-bar .la-hrt{position:static;min-height:42px;font-size:15px;padding:6px 14px;background:rgba(255,255,255,.14)}
.la-lb .x,.la-lb .p,.la-lb .n{position:absolute;z-index:3;width:52px;height:52px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:26px;cursor:pointer}
.la-lb .x{top:calc(12px + env(safe-area-inset-top));right:12px}.la-lb .p{left:12px;top:45%}.la-lb .n{right:12px;top:45%}
.la-lb.show .p,.la-lb.show .n{opacity:0;pointer-events:none}
.la-prog{position:absolute;left:0;top:0;height:3px;background:var(--la-red);width:0;z-index:3}
.la-lb.show .la-prog{animation:la-prog 5s linear both}
@keyframes la-prog{to{width:100%}}
@keyframes la-in{from{opacity:0;transform:translateY(-6px)}}
@media (prefers-reduced-motion:reduce){.la *{animation:none!important;transition:none!important}.la-stage img{animation:none!important}}`;

  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.4 3.3 5 6.6 5c2 0 3.6 1.2 4.4 2.7h2C13.8 6.2 15.4 5 17.4 5c3.3 0 5.5 3.4 4.1 6.8C19.5 16.4 12 21 12 21z"/></svg>';
  const ICO = { tree: '<svg viewBox="0 0 24 24" stroke-linejoin="round"><path d="M12 2l5 7h-2.5l4 6H16l3 4H5l3-4H5.5l4-6H7z"/><path d="M12 19v3"/></svg>', grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>', feed: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="13" height="14" rx="2"/><path d="M18 6v12M22 8v8"/></svg>' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  window.LedgerAlbum = function (root, o) {
    if (!document.getElementById('la-css')) { const st = document.createElement('style'); st.id = 'la-css'; st.textContent = STYLE; document.head.append(st); }
    const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
    const KEY = o.key || 'ledger-album-v2';
    const voting = () => !!o.voteEnd && Date.now() < o.voteEnd.getTime();
    let items = [], sort = 'mix', rankOn = false, known = false, touched = false, rnd = {}, picked = new Set(), budget = { left: null, max: null }, q = '';
    let view = ls('ledger-view2') || 'grid';   // при первом просмотре — сеткой
    root.classList.add('la');
    root.innerHTML = `<div class="la-head" data-head hidden><b></b><span></span><button class="la-vgo" type="button"></button></div>${o.vote ? '<div class="la-vote" data-vote></div>' : ''}
<div class="la-tools">
 <div class="la-seg" role="group" aria-label="Порядок"><button data-sort="top">Лучшие</button><button data-sort="mix">Вперемешку</button><button data-sort="new">По порядку</button></div>
 <div class="la-seg" role="group" aria-label="Вид"><button data-view="grid" aria-label="Сеткой">${ICO.grid}</button><button data-view="tree" aria-label="Ёлкой" title="Ёлкой">${ICO.tree}</button><button data-view="feed" aria-label="Лентой">${ICO.feed}</button></div>
 <select class="la-lay" data-lay aria-label="Раскладка фото"><option value="chess">Шахматка</option><option value="colour">По цвету</option><option value="mix">Вперемешку</option></select>
 <button class="la-btn" data-authors aria-expanded="false">Авторы <b data-count></b> ▾</button>
 <button class="la-btn red" data-play>▶ Слайд-шоу</button>
</div>
<div class="la-panel" data-panel hidden><input data-q placeholder="Найти по имени" aria-label="Найти автора"><div class="la-list" data-list></div>
 <div class="la-pf"><button class="la-btn" data-clear>Показать всех</button><button class="la-btn" data-done style="background:#141414;color:#fff">Готово</button></div></div>
<div class="la-sel" data-sel></div>
<div data-body></div>`;
    const $ = s => root.querySelector(s); root.querySelector('.la-tools').hidden = true;
    // надпись наверху: сколько фото в альбоме
    const plural = n => { const a = n % 100, b = n % 10; return a > 10 && a < 20 ? 'фотографий' : b === 1 ? 'фотография' : b > 1 && b < 5 ? 'фотографии' : 'фотографий'; };
    const drawHead = n => { const h = $('[data-head]'); h.hidden = !items.length && !vids.length; h.querySelector('b').textContent = n || ''; h.querySelector('b+span').hidden = !n; root.querySelector('.la-tools').hidden = !items.length; h.querySelector('b+span').textContent = picked.size ? `${plural(n)} выбранных авторов` : `${plural(n)} ${o.head || 'нашего рождественского вечера'}`; };
    // миниатюра не открылась (Google не успел её сделать или отказал) — пробуем другие адреса той же фотографии
    const fix = (im, a) => { const n = im._n = (im._n || 0) + 1, id = encodeURIComponent(a.id), u = [`https://lh3.googleusercontent.com/d/${id}=w400`, `https://drive.google.com/thumbnail?id=${id}&sz=w400`, `${o.fast}t/${a.id}.jpg`, `https://drive.google.com/thumbnail?id=${id}&sz=w401`][n - 1];
      if (u && !a.demo) setTimeout(() => { im.src = u; }, n === 1 ? 0 : n * 1200 + Math.random() * 1500); };
    root.addEventListener('error', e => { const im = e.target; if (im.tagName !== 'IMG') return; const c = im.closest('[data-id]'), a = c && items.find(x => x.id === c.dataset.id); if (a) fix(im, a); }, true);
    const lb = document.createElement('div'); lb.className = 'la-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Просмотр фото');
    lb.innerHTML = '<div class="la-prog"></div><div class="la-stage"><img alt=""><img alt=""></div><div class="la-bar"><span data-cap></span><span data-lh></span></div><button class="x" aria-label="Закрыть">×</button><button class="p" aria-label="Предыдущее фото">‹</button><button class="n" aria-label="Следующее фото">›</button>';
    document.body.append(lb);

    // копии на GitHub (с водяным знаком) грузятся быстрее; пока фото не скопировано — берём из Google Диска
    // видео: первое в списке — в шапке альбома, остальные — плитками 2×2 среди фото
    const VB = o.vbase || 'videos/';
    let vids = [], copies = {}, heroId = null;
    const vbg = v => copies[v.id] ? `<video class="bg" src="${VB}${esc(v.id)}-loop.mp4" poster="${VB}${esc(v.id)}.jpg" muted loop playsinline preload="none"></video>` : o.video && o.video.thumb(v) ? `<img class="bg" src="${esc(o.video.thumb(v))}" alt="">` : '';
    const vtime = v => { const d = copies[v.id] && copies[v.id].d; return d ? ` · ${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}` : ''; };
    const vtile = (v, st) => `<button class="la-vt" data-video="${esc(v.id)}" style="${st || ''}" aria-label="Смотреть видео: ${esc(v.title || 'с вечера')}">${vbg(v)}<i>▶</i><span>${esc(v.title || 'Видео')}${vtime(v)}</span></button>`;
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const seen = !calm && window.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { rootMargin: '80px' }) : null;   // ролики играют, только пока видны
    const watch = el => { if (seen) { seen.disconnect(); root.querySelectorAll('video.bg').forEach(v => { v.muted = true; seen.observe(v); }); } };
    const drawHero = () => { const h = $('[data-head]'), v = vids[0], k = v ? v.id + (copies[v.id] ? '+' : '') + (v.title || '') : ''; if (k === heroId) return; heroId = k;
      const old = h.querySelector('.bg'); if (old) old.remove(); h.classList.toggle('la-vhero', !!v); if (!v) return;
      h.insertAdjacentHTML('afterbegin', vbg(v)); h.querySelector('.la-vgo').textContent = `▶ ${v.title || 'Смотреть видео'}${vtime(v)}`; };
    const tiles = () => picked.size ? [] : vids.slice(1);
    // места плиток видео в сетке и клетки, которые остаются фотографиям
    const slots = n => { const t = tiles(), c = cols(); if (!t.length || c < 3) return { c, at: [], spots: null };
      const rows = Math.ceil((n + t.length * 4) / c), step = Math.max(2, Math.floor((rows - 1) / t.length)), busy = new Set(), at = [];
      t.forEach((v, i) => { const r = Math.max(0, Math.min(1 + i * step, rows - 2)), x = i % 2 ? Math.max(0, c - 2 - (c > 6 ? 2 : 0)) : (c > 6 ? 2 : 0); if (busy.has(r * c + x) || busy.has(r * c + x + 1)) return; [0, 1, c, c + 1].forEach(d => busy.add(r * c + x + d)); at.push({ v, r, x }); });
      const spots = []; for (let i = 0; spots.length < n; i++) if (!busy.has(i)) spots.push(i); return { c, at, spots }; };
    let gh = {}, col = {};
    // раскладка сетки: шахматка (красные кадры через клетку), по цвету или вперемешку; ёлка — отдельный вид, работает с любым порядком
    let lay = ls('ledger-layout'); if (lay === 'tree') { view = 'tree'; ls('ledger-view2', view); ls('ledger-layout', 'chess'); } if (!['chess', 'colour', 'mix'].includes(lay)) lay = 'chess';
    const RED = 22, isRed = a => (col[a.id] || [0])[0] > RED;
    const width = () => $('[data-body]').clientWidth || root.clientWidth || 360;
    const cols = () => { const big = matchMedia('(min-width:700px)').matches, m = big ? 130 : 82, g = big ? 5 : 4; return Math.max(1, Math.floor((width() + g) / (m + g))); };
    const chess = (l, hot) => {
      const n = l.length, { c, spots } = slots(n), from = Math.ceil(n * 0.4), black = []; for (let i = 0; i < n; i++) { const q = spots ? spots[i] : i; if ((Math.floor(q / c) + q % c) % 2 === 0) black.push(i); }
      const red = l.filter(isRed), rest = l.filter(a => !isRed(a)), k = Math.min(red.length, black.length), at = new Set(); for (let i = 0; i < k; i++) at.add(black[Math.floor(i * black.length / k)]);
      // любимые фото, как и раньше, не попадают в первые 40% альбома
      const take = (q, i) => { const j = i < from ? q.findIndex(a => !hot.has(a.id)) : 0; return j < 0 || !q.length ? null : q.splice(j, 1)[0]; };
      return Array.from({ length: n }, (_, i) => { const [a, b] = at.has(i) ? [red, rest] : [rest, red]; return take(a, i) || take(b, i) || (a.length ? a : b).shift(); });
    };
    // ряды ёлки: три яруса и ствол, ровно на n фото
    const treeRows = n => {
      const max = matchMedia('(min-width:700px)').matches ? 17 : 9; if (n < 12) { const r = []; let w = 1; while (n > 0) { r.push(Math.min(w, n)); n -= w; w += 2; if (w > max) w = max; } return r; }
      const t = max > 9 ? 4 : 3, left = n - 2 * t; let best = null;
      for (let h = 6; h <= 60; h++) for (let w = 3; w <= max; w++) { const r = Array.from({ length: h }, (_, i) => { const p = i / h * 3, k = Math.floor(p), u = (i - Math.ceil(k * h / 3)) / Math.max(1, h / 3 - 1); return Math.max(1, Math.round(w * (.06 + .22 * k + Math.min(1, u) * (.42 + .04 * k)))); });
          const s = r.reduce((x, y) => x + y, 0), cost = Math.abs(s - left) + Math.abs(h / w - 1) * 14; if (Math.abs(s - left) <= h && (!best || cost < best.cost)) best = { r, cost, s }; }
      if (!best) { const r = []; for (let m = n; m > 0; m -= max) r.push(Math.min(max, m)); return r.reverse(); }
      let d = left - best.s; for (let i = best.r.length - 1; d; i = (i + best.r.length - 1) % best.r.length) { if (d > 0 && best.r[i] < max) { best.r[i]++; d--; } else if (d < 0 && best.r[i] > 1) { best.r[i]--; d++; } }
      return best.r.concat(t, t);
    };
    const src = (a, w) => a.demo ? a.demoSrc : gh[a.id] ? `${o.fast}${w <= 600 ? 't/' : ''}${a.id}.jpg?v=${gh[a.id]}` : `https://drive.google.com/thumbnail?id=${encodeURIComponent(a.id)}&sz=w${w}`;
    const rank = (a, b) => (b.hearts - a.hearts) || (a.ts - b.ts);
    const shown = plain => { let l = picked.size ? items.filter(a => picked.has(a.name)) : items.slice(); l.forEach(a => { if (rnd[a.id] === undefined) rnd[a.id] = Math.random(); });
      if (sort === 'mix') {
        // вперемешку, но самые любимые фото (верхние ~20% по сердечкам) — не в начале, а с 40% списка и ниже, чтобы смотрели всё
        const k = Math.ceil(l.length * 0.2);
        const hot = new Set(l.filter(a => a.hearts > 0).sort((a, b) => (b.hearts - a.hearts) || (rnd[a.id] - rnd[b.id])).slice(0, k).map(a => a.id));
        const out = l.filter(a => !hot.has(a.id)).sort((a, b) => rnd[a.id] - rnd[b.id]);
        const n = l.length, from = Math.ceil(n * 0.4);
        l.filter(a => hot.has(a.id)).map(a => ({ a, at: from + Math.floor(((rnd[a.id] * 7919) % 1) * (n - from)) }))
          .sort((x, y) => x.at - y.at).forEach(x => out.splice(Math.min(x.at, out.length), 0, x.a));
        if (plain !== true && view === 'grid') {
          if (lay === 'chess') return chess(out, hot);
          if (lay === 'colour') return out.sort((a, b) => { const x = col[a.id] || [0, 0], y = col[b.id] || [0, 0], p = x[0] > RED, q = y[0] > RED; return p !== q ? (p ? -1 : 1) : p ? y[0] - x[0] : y[1] - x[1]; });
        }
        return out; }
      // «Лучшие»: больше сердечек — выше; при равном числе (и у всех без голосов) — вперемешку, у каждого свой порядок
      return sort === 'top' ? l.sort((a, b) => (b.hearts - a.hearts) || (rnd[a.id] - rnd[b.id])) : l.sort((a, b) => a.ts - b.ts); };
    const top3 = () => items.filter(a => a.hearts > 0).sort(rank).slice(0, 3).map(a => a.id);
    const heart = (a, pop) => `<button class="la-hrt${a.mine ? ' on' : ''}${pop ? ' pop' : ''}" data-like="${esc(a.id)}" aria-label="Голос, ${a.hearts}" ${o.vote && voting() ? '' : 'disabled style="cursor:default"'}>${HEART}${a.hearts}</button>`;
    const img = (a, w) => a.demo ? `<span class="la-demo" style="background:${a.c}">${esc(a.name)}</span>` : `<img src="${src(a, w)}" alt="Фото: ${esc(a.name)}" loading="lazy" draggable="false" onload="this.classList.add('ld')">`;

    // ---------- рисование с плавной перестановкой (FLIP) ----------
    let popId = null;
    const render = () => {
      root.querySelectorAll('[data-sort]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sort === sort));
      const seg = root.querySelector('[data-sort]'); if (seg) seg.parentNode.style.display = rankOn ? '' : 'none';   // кнопки порядка — только когда рейтинг включён
      root.querySelectorAll('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
      $('[data-count]').textContent = picked.size ? picked.size : 'все';
      $('[data-sel]').innerHTML = [...picked].map(n => `<button data-un="${esc(n)}" aria-label="Убрать ${esc(n)}">${esc(n)} ×</button>`).join('');
      if (o.vote) $('[data-vote]').innerHTML = o.vote.line(budget);
      $('[data-lay]').hidden = view !== 'grid' || sort !== 'mix'; $('[data-lay]').value = lay;
      const list = shown(), t3 = top3(), body = $('[data-body]'); drawHead(list.length); drawHero();
      if (!items.length) { body.innerHTML = tiles().length ? `<div class="la-vrow">${tiles().map(v => vtile(v)).join('')}</div>` : ''; watch(); return; }
      if (view !== 'feed') {
        const before = {}; body.querySelectorAll('.la-cell').forEach(e => before[e.dataset.id] = e.getBoundingClientRect());
        const cells = list.map((a, i) => `<div class="la-cell" data-id="${esc(a.id)}"><button class="la-ph" data-open="${i}" aria-label="Открыть фото ${i + 1}">${img(a, 320)}</button>${sort === 'top' && t3.includes(a.id) ? `<b class="la-medal">${t3.indexOf(a.id) + 1}</b>` : ''}${heart(a, a.id === popId)}</div>`);
        if (view === 'tree') { const rows = treeRows(cells.length), w = Math.max(...rows), s = Math.min(100, Math.floor((width() - 4 * (w - 1)) / w)); let i = 0;
          body.innerHTML = `<div class="la-tree${s < 62 ? ' sm' : ''}" style="--s:${s}px">${rows.map(n => `<div>${cells.slice(i, i += n).join('')}</div>`).join('')}</div>`;
          if (tiles().length) body.insertAdjacentHTML('beforeend', `<div class="la-vrow">${tiles().map(v => vtile(v)).join('')}</div>`);
        } else { const { at } = slots(cells.length), rest = tiles().filter(v => !at.some(a => a.v === v));
          body.innerHTML = `<div class="la-grid">${at.map(a => vtile(a.v, `grid-column:${a.x + 1}/span 2;grid-row:${a.r + 1}/span 2`)).join('')}${cells.join('')}</div>${rest.length ? `<div class="la-vrow">${rest.map(v => vtile(v)).join('')}</div>` : ''}`; }
        body.querySelectorAll('.la-cell').forEach(e => { const r0 = before[e.dataset.id]; if (!r0 || !e.animate) return; const r1 = e.getBoundingClientRect(); const dx = r0.left - r1.left, dy = r0.top - r1.top;
          if (dx || dy) e.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
      } else {
        const sc = body.querySelector('.la-feed'), keep = sc ? sc.scrollLeft : 0;
        body.innerHTML = `<div class="la-feedwrap"><button class="la-arr l" data-feed="-1" aria-label="Назад">‹</button><div class="la-feed" tabindex="0" aria-label="Лента фото">${list.map((a, i) => `<div class="la-card" data-id="${esc(a.id)}" style="${a.demo ? 'width:min(70vw,420px)' : ''}">${img(a, 1000).replace('class="la-demo"', 'class="la-demo" data-open="' + i + '"').replace('<img ', `<img data-open="${i}" `)}${sort === 'top' && t3.includes(a.id) ? `<b class="la-medal" style="width:32px;height:32px;font-size:15px;left:10px;top:10px">${t3.indexOf(a.id) + 1}</b>` : ''}<div class="la-cap"><span>${esc(a.name)}</span>${heart(a, a.id === popId)}</div></div>`).join('')}</div><button class="la-arr r" data-feed="1" aria-label="Вперёд">›</button></div>`;
        const f = body.querySelector('.la-feed'); f.scrollLeft = keep; dragScroll(f);
        if (tiles().length) body.insertAdjacentHTML('beforeend', `<div class="la-vrow">${tiles().map(v => vtile(v)).join('')}</div>`);
      }
      popId = null; watch();
    };

    // перетаскивание ленты мышью (на телефоне — обычный свайп пальцем)
    const dragScroll = el => {
      let x0 = 0, s0 = 0, moved = false, down = false;
      el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = el.scrollLeft; });
      addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - x0; if (Math.abs(d) > 5) { moved = true; el.classList.add('drag'); } el.scrollLeft = s0 - d; });
      addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('drag'); if (moved) { el.dataset.moved = '1'; setTimeout(() => delete el.dataset.moved, 50); snap(el); } });
    };
    const snap = el => { const cards = [...el.children], mid = el.scrollLeft + el.clientWidth / 2; let best = cards[0];
      cards.forEach(c => { if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(best.offsetLeft + best.offsetWidth / 2 - mid)) best = c; });
      if (best) el.scrollTo({ left: best.offsetLeft - (el.clientWidth - best.offsetWidth) / 2, behavior: 'smooth' }); };

    // ---------- голосование ----------
    const like = async id => {
      const a = items.find(x => x.id === id); if (!a || !o.vote) return;
      const r = o.vote.check(a, budget); if (r) return o.onInfo && o.onInfo(r);
      a.mine = !a.mine; a.hearts += a.mine ? 1 : -1; if (budget.left !== null) budget.left += a.mine ? -1 : 1;
      if (a.mine && o.fx) o.fx('ok');
      // сначала сердечко «прыгает» на месте, и только потом фото плавно переезжает на новое место
      root.querySelectorAll(`[data-like="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle('on', a.mine); b.classList.add('pop'); b.lastChild.textContent = a.hearts; });
      if (lb.classList.contains('on')) lbCap();
      setTimeout(() => { popId = null; render(); }, 700);
      if (a.demo || !o.api) return;
      try { const j = await o.vote.send(id); if (j.ok) { Object.assign(a, j.item); budget = { left: j.left, max: j.max }; } else { a.mine = !a.mine; a.hearts += a.mine ? 1 : -1; if (j.left !== undefined) budget = { left: j.left, max: j.max }; o.onInfo && o.onInfo(o.vote.err(j)); } setTimeout(render, 750); if (lb.classList.contains('on')) lbCap(); } catch (e) {}
    };

    // ---------- просмотр и слайд-шоу ----------
    let li = 0, timer = null, front = 0;
    const layers = lb.querySelectorAll('.la-stage img');
    const FX = ['fx-zin', 'fx-zout', 'fx-pl', 'fx-pr', 'fx-up', 'fx-rot'];
    const lbCap = () => { const a = shown()[li]; if (!a) return; lb.querySelector('[data-cap]').textContent = `${a.name} · ${li + 1} из ${shown().length}`; lb.querySelector('[data-lh]').innerHTML = heart(a); };
    const showAt = (i, effect) => {
      const list = shown(); if (!list.length) return; li = (i + list.length) % list.length; const a = list[li];
      const next = layers[1 - front], cur = layers[front];
      const go = () => { FX.forEach(c => next.classList.remove(c)); void next.offsetWidth; if (effect) next.classList.add(FX[Math.floor(Math.random() * FX.length)]);
        next.classList.add('cur'); cur.classList.remove('cur'); front = 1 - front; lbCap();
        const p = lb.querySelector('.la-prog'); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = '';
        const n2 = list[(li + 1) % list.length]; if (n2 && !n2.demo) new Image().src = src(n2, 1600); };   // заранее грузим следующее
      if (a.demo) { next.removeAttribute('src'); next.style.background = a.c; go(); return; }
      next.style.background = ''; next.onload = go; next.onerror = go; next.src = src(a, 1600);
    };
    const open = i => { lb.classList.add('on', 'nav'); lb.classList.remove('show'); layers.forEach(l => l.classList.remove('cur')); showAt(i, false); };
    const close = () => { lb.classList.remove('on', 'show'); clearInterval(timer); timer = null; };
    const step = d => { if (timer) return; showAt(li + d, false); };
    const play = () => { lb.classList.add('on', 'show'); lb.classList.remove('nav'); layers.forEach(l => l.classList.remove('cur')); showAt(0, true); clearInterval(timer); timer = setInterval(() => showAt(li + 1, true), 5000); };
    lb.querySelector('.x').onclick = close; lb.querySelector('.p').onclick = () => step(-1); lb.querySelector('.n').onclick = () => step(1);
    lb.addEventListener('click', e => { const h = e.target.closest('[data-like]'); if (h) like(h.dataset.like); });
    // свайп пальцем и перетаскивание мышью в просмотре
    let sx = null; lb.querySelector('.la-stage').addEventListener('pointerdown', e => { sx = e.clientX; });
    addEventListener('pointerup', e => { if (sx === null || !lb.classList.contains('on')) { sx = null; return; } const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) { if (timer) { clearInterval(timer); timer = null; lb.classList.remove('show'); lb.classList.add('nav'); } step(d < 0 ? 1 : -1); } });
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'Escape') close(); });

    // ---------- панель «Авторы» ----------
    const names = () => { const m = {}; items.forEach(a => m[a.name] = (m[a.name] || 0) + 1); return Object.entries(m).sort((x, y) => y[1] - x[1]); };
    const drawList = () => { $('[data-list]').innerHTML = names().filter(([n]) => n.toLowerCase().includes(q)).map(([n, c]) => `<label><input type="checkbox" value="${esc(n)}" ${picked.has(n) ? 'checked' : ''}><span>${esc(n)}</span><small>${c} фото</small></label>`).join('') || '<div class="la-empty">Никого не нашли</div>'; };
    root.addEventListener('click', e => {
      const t = e.target;
      const vt = t.closest('[data-video]'), vh = t.closest('.la-vhero'); if (vt || vh) { const v = vt ? vids.find(x => x.id === vt.dataset.video) : vids[0]; if (v && o.video) o.video.open(v, copies[v.id]); return; }
      const s = t.closest('[data-sort]'); if (s) { sort = s.dataset.sort; touched = true; render(); return; }
      const v = t.closest('[data-view]'); if (v) { view = v.dataset.view; ls('ledger-view2', view); render(); return; }
      if (t.closest('[data-authors]')) { const p = $('[data-panel]'); p.hidden = !p.hidden; t.closest('[data-authors]').setAttribute('aria-expanded', !p.hidden); if (!p.hidden) { drawList(); } return; }
      if (t.closest('[data-done]')) { $('[data-panel]').hidden = true; return; }
      if (t.closest('[data-clear]')) { picked.clear(); drawList(); render(); return; }
      const u = t.closest('[data-un]'); if (u) { picked.delete(u.dataset.un); render(); return; }
      if (t.closest('[data-play]')) { if (!shown().length) return;
        const go = () => window.LedgerShow({ list: shown(true), src, fix });
        if (window.LedgerShow) return go();
        const sc = document.createElement('script'); sc.src = (o.base || '') + 'show.js?v=2'; sc.onload = go; sc.onerror = play; document.head.append(sc); return; }
      const fd = t.closest('[data-feed]'); if (fd) { const f = $('.la-feed'); f.scrollBy({ left: f.clientWidth * .8 * +fd.dataset.feed, behavior: 'smooth' }); return; }
      const h = t.closest('[data-like]'); if (h) { like(h.dataset.like); return; }
      const op = t.closest('[data-open]'); if (op) { const f = $('.la-feed'); if (f && f.dataset.moved) return; open(+op.dataset.open); return; }
      if (o.vote && o.vote.click) o.vote.click(e, render);
    });
    root.addEventListener('change', e => { if (e.target.matches('[data-lay]')) { lay = e.target.value; ls('ledger-layout', lay); render(); return; } if (e.target.matches('[data-list] input')) { e.target.checked ? picked.add(e.target.value) : picked.delete(e.target.value); render(); } });
    root.addEventListener('input', e => { if (e.target.matches('[data-q]')) { q = e.target.value.trim().toLowerCase(); drawList(); } });

    // ---------- данные ----------
    const demo = () => {
      const nm = ['Маша Королёва', 'Дима Смирнов', 'Анна Петрова', 'Дима Смирнов', 'Маша Королёва', 'Олег Иванов', 'Анна Петрова', 'Маша Королёва', 'Дима Смирнов', 'Вита', 'Евгениос', 'Катя Белова'];
      const c = ['#c8261e', '#1d4a32', '#b98a2e', '#2c3e66', '#7a2e5a', '#3c6e4f', '#c8261e', '#1d4a32', '#b98a2e', '#5b3a8c', '#2f6f73', '#8a4b2a'];
      items = nm.map((x, i) => ({ demo: 1, id: 'd' + i, name: x, c: c[i], hearts: [12, 4, 15, 2, 7, 18, 5, 5, 3, 9, 1, 6][i], mine: false, ts: i }));
      budget = { left: 3, max: 3 }; render(); o.onLoad && o.onLoad(items);
    };
    const load = async () => {
      if (o.demo || !o.api) return demo();
      // порядок известен до ответа сервера: рейтинг и сердечки лежат в копии на GitHub и в памяти телефона, поэтому фото не прыгают
      const setRank = on => { if (on !== rankOn || !known) { if (!on) sort = 'mix'; else if (!touched) sort = 'top'; } rankOn = on; known = true; };
      let at = 0;
      if (!items.length) try { const c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && c.items.length) { at = c.at; setRank(c.rank); if (o.video) { copies = c.copies || {}; vids = c.videos || []; } items = c.items.map(x => ({ id: x[0], name: x[1], t: x[2], ts: x[3], hearts: x[4] || 0, mine: false })); render(); } } catch (e) {}
      const vlist = o.video && o.fast ? fetch(o.fast + 'videos.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' }).then(r => r.json()).catch(() => null) : null;
      // сначала — мгновенный список с GitHub, потом свежие сердечки и фото с сервера
      if (o.fast) try { const g = await (await fetch(o.fast + 'photos.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' })).json(), gi = g.items || [], newer = Date.parse(g.updated) > at;
        const vl = await vlist; if (vl && vl.items) { copies = Object.fromEntries(vl.items.map(x => [x.id, x])); if (newer) vids = vl.items.filter(x => x.kind); }
        gh = {}; gi.forEach(x => { gh[x.id] = x.v || 1; if (x.r !== undefined) col[x.id] = [x.r, x.l]; });
        if (newer && g.rank !== undefined) setRank(g.rank);
        if (gi.length && (newer || !items.length)) items = gi.map(x => ({ id: x.id, name: x.name, t: x.t, ts: x.ts, hearts: x.h || 0, mine: false }));
        if (items.length) render(); } catch (e) {}
      if (vlist && !Object.keys(copies).length) { const vl = await vlist; if (vl && vl.items) copies = Object.fromEntries(vl.items.map(x => [x.id, x])); }
      try { const j = await (await fetch(o.api + '?a=album' + (o.q || '') + '&dev=' + encodeURIComponent(o.dev || '') + '&name=' + encodeURIComponent(o.name ? o.name() : ''))).json();
        if (j.ok) { if (o.video) vids = j.videos || []; try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), rank: !!j.rank, videos: vids, copies, items: j.items.map(a => [a.id, a.name, a.t, a.ts, a.hearts]) })); localStorage.removeItem('ledger-album-v1'); } catch (e) {}
          setRank(!!j.rank);
          items = j.items; budget = { left: j.left, max: j.max }; render(); o.onLoad && o.onLoad(items, rankOn, j); } } catch (e) {}
    };
    let lw = 0; addEventListener('resize', () => { clearTimeout(lw); lw = setTimeout(() => { if (view !== 'feed' && root._w !== innerWidth) { root._w = innerWidth; render(); } }, 200); }); root._w = innerWidth;
    load();
    return { reload: load, render, items: () => items, top: () => items.slice().sort(rank) };
  };
})();
