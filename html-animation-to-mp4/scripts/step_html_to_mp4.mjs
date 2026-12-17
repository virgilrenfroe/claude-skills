#!/usr/bin/env node
// Deterministic frame-by-frame capture of an HTML animation to MP4 (no dropped frames, any machine load).
//
//   node step_html_to_mp4.mjs <page.html|http URL> <out.mp4> --duration 6 [options]
//
// The page must expose a seek function that draws the frame for a given time in seconds:
//   window.__seekLoop = (t) => { ... draw the state at time t ... }
//   (window.__CLIP__.setTime(t) is also accepted.)
// Options:
//   --duration 6      length in seconds (required unless the page sets window.__CLIP__.duration)
//   --fps 30
//   --width 1920 --height 1080
//   --audio track.wav|.mp3|.webm   optional audio to mux in (e.g. a WebAudio capture from record_html_to_mp4.mjs --keep)
//   --keep            keep the frames folder next to the output
//
// Opens the page with ?record=1, calls the seek function for t = i/fps, waits two animation frames,
// screenshots, then encodes the frames with ffmpeg (H.264, yuv420p, +faststart) and muxes audio if given.
// Needs node, playwright, Chrome/Chromium (CHROME=/path/to/chrome), ffmpeg.

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawnSync } from 'child_process';

const argv = process.argv.slice(2);
const takesValue = new Set(['duration', 'fps', 'width', 'height', 'audio']);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const flag = (n) => argv.includes('--' + n);
const positional = [];
for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) { if (takesValue.has(argv[i].slice(2))) i++; continue; } positional.push(argv[i]); }
if (positional.length < 2) { console.error('usage: node step_html_to_mp4.mjs <page.html|url> <out.mp4> --duration 6 [--fps 30] [--audio track.wav] [--keep]'); process.exit(2); }
const [input, outFile] = positional;
const FPS = parseInt(opt('fps', '30'), 10), W = parseInt(opt('width', '1920'), 10), H = parseInt(opt('height', '1080'), 10);
const AUDIO = opt('audio', null);

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
function serve(root) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const f = path.normalize(path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('ffmpeg failed: ' + r.stderr); };

const framesDir = outFile.replace(/\.mp4$/i, '') + '.frames';
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

let server = null, url;
if (/^https?:\/\//.test(input)) { const u = new URL(input); u.searchParams.set('record', '1'); url = u.href; }
else { const abs = path.resolve(input); server = await serve(path.dirname(abs)); url = 'http://127.0.0.1:' + server.address().port + '/' + encodeURIComponent(path.basename(abs)) + '?record=1'; }

const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: exe, headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const logs = [];
page.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') logs.push('error: ' + m.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => document.fonts && document.fonts.ready);

const info = await page.evaluate(() => ({
  seek: typeof window.__seekLoop === 'function' ? '__seekLoop' : (window.__CLIP__ && typeof window.__CLIP__.setTime === 'function' ? '__CLIP__.setTime' : null),
  duration: window.__CLIP__ && window.__CLIP__.duration ? window.__CLIP__.duration : null,
}));
if (!info.seek) { console.error('The page exposes neither window.__seekLoop(t) nor window.__CLIP__.setTime(t). Use record_html_to_mp4.mjs (real-time capture) instead.'); await browser.close(); if (server) server.close(); process.exit(2); }
const duration = parseFloat(opt('duration', info.duration));
if (!(duration > 0)) { console.error('Give --duration <seconds>.'); await browser.close(); if (server) server.close(); process.exit(2); }

const total = Math.round(duration * FPS);
for (let i = 0; i < total; i++) {
  const t = i / FPS;
  await page.evaluate(async ({ t, seek }) => {
    if (seek === '__seekLoop') window.__seekLoop(t); else window.__CLIP__.setTime(t);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  }, { t, seek: info.seek });
  await page.screenshot({ path: path.join(framesDir, 'f_' + String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
}
await browser.close();
if (server) server.close();

const silent = outFile.replace(/\.mp4$/i, '') + (AUDIO ? '.silent.mp4' : '.mp4');
ff(['-framerate', String(FPS), '-i', path.join(framesDir, 'f_%05d.jpg'), '-vf', 'scale=' + W + ':' + H + ':flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', silent]);
if (AUDIO) {
  ff(['-i', silent, '-i', AUDIO, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'apad', '-t', duration.toFixed(3), '-movflags', '+faststart', outFile]);
  fs.rmSync(silent, { force: true });
}
if (!flag('keep')) fs.rmSync(framesDir, { recursive: true, force: true });
console.log(JSON.stringify({ out: outFile, mode: 'deterministic', seek: info.seek, frames: total, fps: FPS, durationS: duration, audio: AUDIO || 'none', pageErrors: logs }, null, 1));
