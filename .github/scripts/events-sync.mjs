// Мероприятия из конструктора (events/admin.html): копирует фото и видео каждого на GitHub Pages и делает короткую страницу events/<адрес>/
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
const ROOT = process.env.GITHUB_WORKSPACE || '.', API = process.env.EVENTS_API || (fs.readFileSync(path.join(ROOT, 'events/config.js'), 'utf8').match(/'(https:[^']+)'/) || [])[1];
if (!API) { console.log('конструктор ещё не подключён'); process.exit(0); }
const j = await (await fetch(API + '?a=events')).json(); if (!j.ok) throw new Error('сервер мероприятий не ответил');
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
for (const e of j.events) {
  if (!/^[a-z0-9][a-z0-9-]{1,50}$/.test(e.slug) || ['lib', 'data'].includes(e.slug)) continue;
  const page = path.join(ROOT, 'events', e.slug, 'index.html'), to = `../?e=${e.slug}`, html = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(e.title)} — LEDGER school</title><link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2250%22%20r%3D%2250%22%20fill%3D%22%23E87722%22/%3E%3Cpath%20d%3D%22M36%2024h13v39h19v13H36z%22%20fill%3D%22%23fff%22/%3E%3C/svg%3E"><meta property="og:type" content="website"><meta property="og:site_name" content="LEDGER school"><meta property="og:title" content="${esc(e.title)}"><meta property="og:description" content="Фото, видео и программа мероприятия"><meta http-equiv="refresh" content="0;url=${to}"><script>location.replace('${to}')</script></head><body><a href="${to}">${esc(e.title)}</a></body></html>\n`;
  if (!fs.existsSync(page) || fs.readFileSync(page, 'utf8') !== html) { fs.mkdirSync(path.dirname(page), { recursive: true }); fs.writeFileSync(page, html); }
  if (e.slug === 'christmas-2026') continue;   // его копии делают шаги «Copy photos» и «Copy videos»
  const data = path.join('events/data', e.slug), old = Date.now() - Date.parse(e.voteEnd + '+03:00') > 60 * 864e5; if (old && fs.existsSync(path.join(ROOT, data, 'photos.json'))) continue;   // давно прошедшие не трогаем
  const env = { ...process.env, ALBUM_API: API, ALBUM_QUERY: '?a=album&e=' + e.slug, ALBUM_MARK: 'LEDGER school · ' + e.title, OUT_DIR: path.resolve(ROOT, data), VIDEO_LIST: data + '/videos.json', VIDEO_DIR: 'events-video/' + e.slug, VIDEO_BUDGET: '200' };
  console.log('—', e.title);
  for (const s of [process.env.PHOTO_SCRIPT || '/tmp/sync/run.mjs', path.join(ROOT, '.github/scripts/xmas-video-sync.mjs')]) { const r = spawnSync('node', [s], { env, stdio: 'inherit' }); if (r.status) console.log('::warning::' + e.slug + ': не всё скопировалось'); }
}
