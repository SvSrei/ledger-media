// Копирует видео альбома (Яндекс Диск, Google Диск) на GitHub Pages: играет прямо на странице, без чужого плеера.
// На каждое видео: id.mp4 (до 1080p, до ~90 МБ — у GitHub предел 100 МБ на файл), id-loop.mp4 (немой ролик 12 с для сетки), id.jpg (обложка).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

const API = process.env.ALBUM_API || 'https://script.google.com/macros/s/AKfycbxq4ReBkBIT-HiHtFAMV8deBXlJUnwOmrBg62mI5CGapeUGNYWSMuaIL6bheSq-Cu_m/exec';
const ROOT = process.env.GITHUB_WORKSPACE || '.', LIST = path.join(ROOT, process.env.VIDEO_LIST || 'xmas/photos/videos.json'), DIR = process.env.VIDEO_DIR || 'xmas/videos', OUT = path.join(ROOT, DIR), BUDGET = +process.env.VIDEO_BUDGET || 0, TMP = '/tmp/vsrc';
const run = (c, a) => execFileSync(c, a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1e8 });

// подпись внизу справа во всё видео: школа, мероприятие, телефон и адрес. Поменять VMARK — и видео пересоздадутся
const VMARK = 1, FONT = run('fc-match', ['-f', '%{file}', 'DejaVu Sans:bold']).trim();
const LINES = [process.env.ALBUM_MARK || 'LEDGER school · Christmas Eve 2026', '+7 (918) 399-07-38 · г. Геленджик, ул. Горького, 28А'];
LINES.forEach((l, i) => fs.writeFileSync(`/tmp/vmark${i}.txt`, l));
const stamp = () => LINES.map((_, i) => `drawtext=fontfile='${FONT}':textfile=/tmp/vmark${i}.txt:expansion=none:fontsize=w*${i ? '.0165' : '.021'}:fontcolor=white@.88:shadowcolor=black@.7:shadowx=2:shadowy=2:x=w-tw-w*.018:y=h-w*${i ? '.034' : '.062'}`).join(',');

// Рождество 2026 перенесено в конструктор? Тогда список берём оттуда, иначе — со старого сервера
const moved = async () => { if (process.env.ALBUM_QUERY || process.env.ALBUM_API) return null; try { const u = (fs.readFileSync(path.join(process.env.GITHUB_WORKSPACE || '.', 'events/config.js'), 'utf8').match(/'(https:[^']+)'/) || [])[1]; if (!u) return null; const r = await (await fetch(u + '?a=album&e=christmas-2026')).json(); return r.ok && r.items.length ? r : null; } catch (e) { return null; } };
const j = (await moved()) || await (await fetch(API + (process.env.ALBUM_QUERY || '?a=album'))).json();
if (!j.ok || !Array.isArray(j.videos)) throw new Error('альбом не ответил');
const old = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8')).items : [], items = [];
for (const v of j.videos) {
  if (!/^[\w-]{4,80}$/.test(v.id) || !['yadisk', 'gdrive'].includes(v.kind)) continue;
  const meta = { title: v.title || '', kind: v.kind, url: v.url, vid: v.vid || '' };
  const was = old.find(x => x.id === v.id); if (was && was.m === VMARK) { items.push({ ...was, ...meta }); continue; }
  try {
    let src = process.env.DRIVE_VIDEO ? process.env.DRIVE_VIDEO + v.vid : `https://drive.usercontent.google.com/download?id=${encodeURIComponent(v.vid)}&export=download&confirm=t`;
    if (v.kind === 'yadisk') { const m = await (await fetch('https://cloud-api.yandex.net/v1/disk/public/resources?public_key=' + encodeURIComponent(v.url))).json(); if (m.media_type !== 'video' || !m.file) throw new Error('по ссылке не видео'); src = m.file; }
    const r = await fetch(src); if (!r.ok || /text\/html/.test(r.headers.get('content-type') || '')) throw new Error('файл не отдали: ' + r.status);
    await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(TMP));
    const full = +run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', TMP]), d = v.max ? Math.min(full, v.max) : full;   // видео гостя — первые 3 минуты
    const kb = Math.min(v.max ? 1100 : 4000, Math.floor(86 * 8192 / d) - 128); if (!(kb > 500)) throw new Error('видео слишком длинное: ' + d + ' с');
    fs.mkdirSync(OUT, { recursive: true });
    const big = path.join(OUT, v.id + '.mp4'), loop = path.join(OUT, v.id + '-loop.mp4'), jpg = path.join(OUT, v.id + '.jpg');
    const fit = n => `scale='if(gt(iw,ih),min(${n},iw),-2)':'if(gt(iw,ih),-2,min(${n},ih))',setsar=1,format=yuv420p`;
    run('ffmpeg', ['-v', 'error', '-y', '-i', TMP, '-t', String(d), '-map', '0:v:0', '-map', '0:a:0?', '-map_metadata', '-1', '-vf', fit(v.max ? 1280 : 1920) + ',' + stamp(), '-r', '30', '-c:v', 'libx264', '-preset', 'fast', '-b:v', kb + 'k', '-maxrate', Math.round(kb * 1.4) + 'k', '-bufsize', kb * 3 + 'k', '-c:a', 'aac', '-b:a', '128k', '-ac', '2', '-movflags', '+faststart', big]);
    // ролик для сетки: четыре кусочка по 3 секунды из разных мест
    const n = d > 24 ? 4 : 1, at = Array.from({ length: n }, (_, i) => d * (n === 1 ? 0 : .08 + i * .24)), len = n === 1 ? Math.min(12, d) : 3;
    run('ffmpeg', ['-v', 'error', '-y', ...at.flatMap(s => ['-ss', s.toFixed(2), '-t', String(len), '-i', TMP]), '-filter_complex', at.map((_, i) => `[${i}:v]${fit(720)},fps=25[v${i}]`).join(';') + ';' + at.map((_, i) => `[v${i}]`).join('') + `concat=n=${n}:v=1[v]`, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-movflags', '+faststart', loop]);
    run('ffmpeg', ['-v', 'error', '-y', '-ss', at[0].toFixed(2), '-i', TMP, '-frames:v', '1', '-vf', fit(1280), '-q:v', '4', jpg]);
    if (fs.statSync(big).size > 99e6) { [big, loop, jpg].forEach(f => fs.unlinkSync(f)); throw new Error('файл вышел больше 99 МБ'); }
    const [w, h] = run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', big]).trim().split('x').map(Number);
    const mb = Math.round(fs.statSync(big).size / 1e5) / 10, lite = BUDGET && items.reduce((s, x) => s + (x.lite ? 0 : x.mb || 0), 0) + mb > BUDGET; if (lite) fs.unlinkSync(big);   // место на GitHub кончилось: остаётся ролик, а целиком играет Google Диск
    items.push({ id: v.id, m: VMARK, d: Math.round(d), w, h, mb, ...(lite ? { lite: 1 } : {}), ...meta }); console.log('готово', v.id, Math.round(d) + ' с', w + 'x' + h, mb + ' МБ' + (lite ? ' (только ролик)' : '') + ', ролик', Math.round(fs.statSync(loop).size / 1e3) + ' КБ');
  } catch (e) { console.log('::warning::видео не скопировалось', v.id, e.message); if (was) items.push({ ...was, ...meta }); } finally { fs.rmSync(TMP, { force: true }); }
}
const keep = new Set(items.map(x => x.id)), gone = old.filter(x => !keep.has(x.id));
for (const x of gone) for (const f of [x.id + '.mp4', x.id + '-loop.mp4', x.id + '.jpg']) run('git', ['-C', ROOT, 'rm', '-q', '--cached', '--sparse', '--ignore-unmatch', DIR + '/' + f]);
if (JSON.stringify(old) !== JSON.stringify(items)) fs.writeFileSync(LIST, JSON.stringify({ items }));
console.log(`видео: ${items.length}, убрано ${gone.length}`);
