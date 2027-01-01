// Копирует фото из альбома праздника (Google Диск) на GitHub Pages: быстрее грузится и работает из России.
// Каждое фото уменьшается до 1600 px, миниатюра — 360 px, на обе ставится подпись «LEDGER school · Christmas Eve 2026».
// Запускается из .github/workflows/xmas-album-sync.yml каждые 10 минут. Ключей не нужно: альбом и фото открыты по ссылке.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const API = process.env.ALBUM_API || 'https://script.google.com/macros/s/AKfycbxq4ReBkBIT-HiHtFAMV8deBXlJUnwOmrBg62mI5CGapeUGNYWSMuaIL6bheSq-Cu_m/exec';
const DRIVE = process.env.DRIVE_THUMB || 'https://drive.google.com/thumbnail';
const DRIVE_FILE = process.env.DRIVE_FILE || 'https://drive.google.com/uc?export=download';   // сам файл — без пересжатия Диском
const OUT = process.env.OUT_DIR || 'xmas/photos';
const STOP = Date.parse('2027-02-01T00:00:00Z');   // после этого копировать больше нечего
const MARK = process.env.ALBUM_MARK || 'LEDGER school · Christmas Eve 2026', QUERY = process.env.ALBUM_QUERY || '?a=album';   // для других мероприятий задаёт events-sync.mjs

if (!process.env.ALBUM_QUERY && Date.now() > STOP) { console.log('альбом закрыт, копировать нечего'); process.exit(0); }

const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { redirect: 'follow' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }
    catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, 1500 * i)); }
  }
};

const CONTACT = '+7 (918) 399-07-38 · г. Геленджик, ул. Горького, 28А';   // вторая строка подписи; на миниатюрах её не видно, поэтому только на больших
const MARKV = 4;   // поменять — и подписи на всех фото пересоздадутся
const markBig = (w, h) => {
  const f1 = Math.max(12, Math.round(w * .025)), f2 = Math.max(10, Math.round(w * .0195)), p = Math.round(f1 * .8), sh = Math.max(1, w / 700);
  const t = (y, f, s) => `<text x="${w - p}" y="${y}" text-anchor="end" font-size="${f}">${s}</text>`, l = t(h - p - Math.round(f2 * 1.45), f1, MARK.replace(/&/g, '&amp;').replace(/</g, '&lt;')) + t(h - p, f2, CONTACT);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><filter id="b" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="${(sh * 1.6).toFixed(1)}"/></filter></defs><style>text{font-family:'DejaVu Sans',Arial,sans-serif;font-weight:700}</style><g fill="#000" fill-opacity=".75" filter="url(#b)">${l}</g><g fill="#fff" fill-opacity=".92">${l}</g></svg>`);
};
const mark = (w, h) => {
  let fs_ = Math.max(11, Math.round(w * 0.026));
  // узкое фото: подпись в две строки, чтобы не обрезалась
  const lines = fs_ * 20 > w * 0.9 ? MARK.split(' · ') : [MARK];
  if (lines.length > 1) fs_ = Math.max(9, Math.min(fs_, Math.floor(w * 0.9 / 11)));
  const pad = Math.round(fs_ * 0.8), lh = Math.round(fs_ * 1.25);
  const t = (dx, fill, op) => lines.map((l, i) => `<text x="${w - pad + dx}" y="${h - pad + dx - (lines.length - 1 - i) * lh}" text-anchor="end" fill="${fill}" fill-opacity="${op}">${l}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <style>text{font:700 ${fs_}px 'DejaVu Sans',Arial,sans-serif;letter-spacing:.5px}</style>${t(1, '#000', '.45')}${t(0, '#fff', '.85')}</svg>`;
  return Buffer.from(svg);
};

const make = async (buf, max, q) => {
  const img = sharp(buf).rotate().resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true });
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  return sharp(data).composite([{ input: (max > 600 ? markBig : mark)(info.width, info.height), top: 0, left: 0 }]).jpeg({ quality: q, mozjpeg: true }).toBuffer();
};

// цвет фото для раскладки: r — доля красного (%), l — средняя яркость (0–255)
const colour = async file => {
  const { data, info } = await sharp(file).resize(60, 60, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let red = 0, light = 0; const n = info.width * info.height, ch = info.channels;
  for (let i = 0; i < data.length; i += ch) { const r = data[i], g = data[i + 1] ?? r, b = data[i + 2] ?? r, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    light += mx; if (mx > 60 && mx === r && (mx - mn) / mx > .43 && Math.abs(g - b) / (mx - mn) < .3) red++; }
  return { r: Math.round(red / n * 100), l: Math.round(light / n) };
};

// Рождество 2026 перенесено в конструктор? Тогда список берём оттуда, иначе — со старого сервера
const moved = async () => { if (process.env.ALBUM_QUERY || process.env.ALBUM_API) return null; try { const u = (fs.readFileSync(path.join(process.env.GITHUB_WORKSPACE || '.', 'events/config.js'), 'utf8').match(/'(https:[^']+)'/) || [])[1]; if (!u) return null; const r = await (await fetch(u + '?a=album&e=christmas-2026')).json(); return r.ok && r.items.length ? r : null; } catch (e) { return null; } };

const main = async () => {
  const j = (await moved()) || await (await get(API + QUERY)).json();
  if (!j.ok || !Array.isArray(j.items)) throw new Error('альбом не ответил: ' + JSON.stringify(j).slice(0, 200));
  fs.mkdirSync(path.join(OUT, 't'), { recursive: true });
  const listFile = path.join(OUT, 'photos.json');
  const old = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : { items: [] };
  const had = old.mark === MARKV ? new Map(old.items.map(x => [x.id, x])) : new Map();
  const items = []; let added = 0, failed = 0;
  for (const it of j.items) {
    if (!/^[\w-]{10,80}$/.test(it.id)) continue;
    const big = path.join(OUT, it.id + '.jpg'), small = path.join(OUT, 't', it.id + '.jpg');
    if (!(had.has(it.id) && fs.existsSync(big) && fs.existsSync(small))) {
      try {
        // берём сам файл (лучшее качество); если Диск не отдал — его уменьшенную копию
        let buf = null;
        try { const r = await get(`${DRIVE_FILE}&id=${encodeURIComponent(it.id)}`, 2);
          if (/^image\//.test(r.headers.get('content-type') || '')) buf = Buffer.from(await r.arrayBuffer()); } catch (e) {}
        if (!buf) { const r = await get(`${DRIVE}?id=${encodeURIComponent(it.id)}&sz=w2000`);
          if (!/^image\//.test(r.headers.get('content-type') || '')) throw new Error('не картинка');
          buf = Buffer.from(await r.arrayBuffer()); }
        fs.writeFileSync(big, await make(buf, 2000, 90));
        fs.writeFileSync(small, await make(buf, 360, 60));
        added++;
      } catch (e) { failed++; console.log('не скопировалось', it.id, e.message); continue; }
    }
    const was = had.get(it.id), c = was && was.r !== undefined ? { r: was.r, l: was.l } : await colour(small).catch(() => ({}));
    items.push({ ...c, h: it.hearts || 0, id: it.id, name: it.name, t: it.t, ts: it.ts, v: had.has(it.id) ? had.get(it.id).v || 1 : (old.items.find(x => x.id === it.id) ? MARKV : 1) });
  }
  // фото, которые убрали из альбома, убираем и с GitHub
  const keep = new Set(items.map(x => x.id)); let removed = 0;
  for (const dir of [OUT, path.join(OUT, 't')]) for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(.+)\.jpg$/); if (m && !keep.has(m[1])) { fs.unlinkSync(path.join(dir, f)); if (dir === OUT) removed++; }
  }
  fs.writeFileSync(listFile, JSON.stringify({ updated: new Date().toISOString(), mark: MARKV, rank: !!j.rank, items }));
  console.log(`в альбоме ${items.length}, новых ${added}, убрано ${removed}, не вышло ${failed}`);
};

main().catch(e => { console.error(e); process.exit(1); });
