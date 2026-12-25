// Копирует фото из альбома праздника (Google Диск) на GitHub Pages: быстрее грузится и работает из России.
// Каждое фото уменьшается до 1600 px, миниатюра — 360 px, на обе ставится подпись «LEDGER school · Christmas Eve 2026».
// Запускается из .github/workflows/xmas-album-sync.yml каждые 10 минут. Ключей не нужно: альбом и фото открыты по ссылке.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const API = process.env.ALBUM_API || 'https://script.google.com/macros/s/AKfycbxq4ReBkBIT-HiHtFAMV8deBXlJUnwOmrBg62mI5CGapeUGNYWSMuaIL6bheSq-Cu_m/exec';
const DRIVE = process.env.DRIVE_THUMB || 'https://drive.google.com/thumbnail';
const OUT = process.env.OUT_DIR || 'xmas/photos';
const STOP = Date.parse('2027-02-01T00:00:00Z');   // после этого копировать больше нечего
const MARK = 'LEDGER school · Christmas Eve 2026';

if (Date.now() > STOP) { console.log('альбом закрыт, копировать нечего'); process.exit(0); }

const get = async (url, tries = 3) => {
  for (let i = 1; ; i++) {
    try { const r = await fetch(url, { redirect: 'follow' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r; }
    catch (e) { if (i >= tries) throw e; await new Promise(r => setTimeout(r, 1500 * i)); }
  }
};

const mark = (w, h) => {
  const fs_ = Math.max(11, Math.round(w * 0.026)), pad = Math.round(fs_ * 0.9);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <style>text{font:700 ${fs_}px 'DejaVu Sans',Arial,sans-serif;letter-spacing:.5px}</style>
  <text x="${w - pad + 1}" y="${h - pad + 1}" text-anchor="end" fill="#000" fill-opacity=".45">${MARK}</text>
  <text x="${w - pad}" y="${h - pad}" text-anchor="end" fill="#fff" fill-opacity=".85">${MARK}</text></svg>`;
  return Buffer.from(svg);
};

const make = async (buf, max, q) => {
  const img = sharp(buf).rotate().resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true });
  const { data, info } = await img.toBuffer({ resolveWithObject: true });
  return sharp(data).composite([{ input: mark(info.width, info.height), top: 0, left: 0 }]).jpeg({ quality: q, mozjpeg: true }).toBuffer();
};

const main = async () => {
  const j = await (await get(API + '?a=album')).json();
  if (!j.ok || !Array.isArray(j.items)) throw new Error('альбом не ответил: ' + JSON.stringify(j).slice(0, 200));
  fs.mkdirSync(path.join(OUT, 't'), { recursive: true });
  const listFile = path.join(OUT, 'photos.json');
  const old = fs.existsSync(listFile) ? JSON.parse(fs.readFileSync(listFile, 'utf8')) : { items: [] };
  const had = new Map(old.items.map(x => [x.id, x]));
  const items = []; let added = 0, failed = 0;
  for (const it of j.items) {
    if (!/^[\w-]{10,80}$/.test(it.id)) continue;
    const big = path.join(OUT, it.id + '.jpg'), small = path.join(OUT, 't', it.id + '.jpg');
    if (!(had.has(it.id) && fs.existsSync(big) && fs.existsSync(small))) {
      try {
        const r = await get(`${DRIVE}?id=${encodeURIComponent(it.id)}&sz=w1600`);
        if (!/^image\//.test(r.headers.get('content-type') || '')) throw new Error('не картинка');
        const buf = Buffer.from(await r.arrayBuffer());
        fs.writeFileSync(big, await make(buf, 1600, 80));
        fs.writeFileSync(small, await make(buf, 360, 60));
        added++;
      } catch (e) { failed++; console.log('не скопировалось', it.id, e.message); continue; }
    }
    items.push({ id: it.id, name: it.name, t: it.t, ts: it.ts, v: (had.get(it.id) || {}).v || 1 });
  }
  // фото, которые убрали из альбома, убираем и с GitHub
  const keep = new Set(items.map(x => x.id)); let removed = 0;
  for (const dir of [OUT, path.join(OUT, 't')]) for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(.+)\.jpg$/); if (m && !keep.has(m[1])) { fs.unlinkSync(path.join(dir, f)); if (dir === OUT) removed++; }
  }
  fs.writeFileSync(listFile, JSON.stringify({ updated: new Date().toISOString(), items }));
  console.log(`в альбоме ${items.length}, новых ${added}, убрано ${removed}, не вышло ${failed}`);
};

main().catch(e => { console.error(e); process.exit(1); });
