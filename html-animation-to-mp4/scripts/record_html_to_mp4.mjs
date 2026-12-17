#!/usr/bin/env node
// Record a self-contained HTML animation to MP4, headlessly, at 1920x1080, with its WebAudio sound.
//
//   node record_html_to_mp4.mjs <page.html|http URL> <out.mp4> [options]
//
// Options:
//   --max 60          give up after this many seconds if the done flag never turns true
//   --done __done     name of the window flag the page sets on its last frame
//   --fps 30          output frame rate
//   --width 1920 --height 1080
//   --tail 0.3        extra seconds kept after the done flag
//   --preroll 0.05    seconds kept before the page's first drawn frame
//   --from-load       start the video at the first captured frame instead of the first drawn frame
//   --no-audio        skip the audio capture
//   --keep            keep the working folder (frames, audio, report) next to the output
//
// The page is opened with ?record=1 added, so it should skip its start screen in that mode.
// Capture runs in real time, so a busy machine lowers the captured frame rate; the report shows it.
// Needs: node, the "playwright" package (npm install playwright), Chrome or Chromium
// (set CHROME=/path/to/chrome if it is not at /usr/bin/google-chrome), and ffmpeg.

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import http from 'http';
import { spawnSync } from 'child_process';

const argv = process.argv.slice(2);
const takesValue = new Set(['max', 'done', 'fps', 'width', 'height', 'tail', 'preroll']);
const opt = (name, def) => { const i = argv.indexOf('--' + name); return i >= 0 ? argv[i + 1] : def; };
const flag = (name) => argv.includes('--' + name);
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { if (takesValue.has(argv[i].slice(2))) i++; continue; }
  positional.push(argv[i]);
}
if (positional.length < 2) {
  console.error('usage: node record_html_to_mp4.mjs <page.html|url> <out.mp4> [--max 60] [--done __done] [--fps 30] [--no-audio] [--keep]');
  process.exit(2);
}
const [input, outFile] = positional;
const MAX = parseFloat(opt('max', '60'));
const DONE = opt('done', '__done');
const FPS = parseInt(opt('fps', '30'), 10);
const W = parseInt(opt('width', '1920'), 10), H = parseInt(opt('height', '1080'), 10);
const TAIL = parseFloat(opt('tail', '0.3'));
const PREROLL = parseFloat(opt('preroll', '0.05'));
const FROM_LOAD = flag('from-load');
const WANT_AUDIO = !flag('no-audio');

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.webm': 'video/webm', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.woff': 'font/woff', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };

function serve(root) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const f = path.normalize(path.join(root, p));
      if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
const ff = (args) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-v', 'error', '-y', ...args], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('ffmpeg failed: ' + r.stderr); };

const work = outFile.replace(/\.mp4$/i, '') + '.rec';
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(path.join(work, 'frames'), { recursive: true });

let server = null, url;
if (/^https?:\/\//.test(input)) {
  const u = new URL(input); u.searchParams.set('record', '1'); url = u.href;
} else {
  const abs = path.resolve(input);
  server = await serve(path.dirname(abs));
  url = 'http://127.0.0.1:' + server.address().port + '/' + encodeURIComponent(path.basename(abs)) + '?record=1';
}

const exe = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [
  '--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const logs = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) logs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message));
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) logs.push('HTTP ' + r.status() + ' ' + r.url()); });

await page.addInitScript(() => {
  // Tap every WebAudio node that feeds the speakers into a MediaRecorder, and note when it began (wall clock, ms).
  const tap = (window.__audioTap = { chunks: [], recs: [], startWall: null, contexts: 0, error: null });
  const origConnect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    const r = origConnect.call(this, dest, ...rest);
    try {
      const c = this.context;
      if (dest === c.destination && typeof MediaRecorder !== 'undefined') {
        if (!c.__tapDest) { c.__tapDest = c.createMediaStreamDestination(); tap.contexts++; }
        origConnect.call(this, c.__tapDest);
        if (!c.__tapRec) {
          const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
          const mr = new MediaRecorder(c.__tapDest.stream, mime ? { mimeType: mime } : undefined);
          mr.ondataavailable = (e) => { if (e.data && e.data.size) tap.chunks.push(e.data); };
          mr.start(100);
          c.__tapRec = mr; tap.recs.push(mr);
          if (tap.startWall === null) tap.startWall = performance.timeOrigin + performance.now();
        }
      }
    } catch (e) { tap.error = String(e); }
    return r;
  };
  // Note when the page first draws, so loading time is not part of the video.
  const mark = () => { if (window.__firstDrawWall == null) window.__firstDrawWall = performance.timeOrigin + performance.now(); };
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => raf((t) => { mark(); return cb(t); });
  const protos = [window.CanvasRenderingContext2D, window.WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean).map((c) => c.prototype);
  for (const proto of protos) {
    for (const name of ['clearRect', 'fillRect', 'drawImage', 'fillText', 'clear', 'drawArrays', 'drawElements']) {
      const fn = proto[name]; if (typeof fn !== 'function') continue;
      proto[name] = function (...a) { mark(); return fn.apply(this, a); };
    }
  }
});

// Start capture before navigation so the opening of the animation is not missed.
const cdp = await page.context().newCDPSession(page);
const frames = [];
let writing = Promise.resolve();
cdp.on('Page.screencastFrame', (f) => {
  const i = frames.length;
  const file = path.join(work, 'frames', String(i).padStart(5, '0') + '.jpg');
  frames.push({ i, t: f.metadata.timestamp * 1000, file: path.basename(file) });
  writing = writing.then(() => fs.promises.writeFile(file, Buffer.from(f.data, 'base64')));
  cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });

await page.goto(url, { waitUntil: 'commit' });
const waitStart = Date.now();
let doneAt = null;
while (Date.now() - waitStart < MAX * 1000) {
  let d = false;
  try { d = await page.evaluate((k) => !!window[k], DONE); } catch {}
  if (d) { doneAt = Date.now(); break; }
  await page.waitForTimeout(40);
}
if (doneAt) await page.waitForTimeout(TAIL * 1000);
const endWall = Date.now();
await cdp.send('Page.stopScreencast').catch(() => {});
await page.waitForTimeout(200);
await writing;

let audio = null;
if (WANT_AUDIO) {
  audio = await page.evaluate(async () => {
    const tap = window.__audioTap;
    if (!tap) return null;
    await Promise.all(tap.recs.map((mr) => new Promise((res) => { if (mr.state === 'inactive') return res(); mr.onstop = res; mr.stop(); })));
    if (!tap.chunks.length) return { startWall: tap.startWall, contexts: tap.contexts, error: tap.error, b64: null };
    const buf = new Uint8Array(await new Blob(tap.chunks).arrayBuffer());
    let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192));
    return { startWall: tap.startWall, contexts: tap.contexts, error: tap.error, b64: btoa(s) };
  }).catch((e) => ({ error: String(e), b64: null }));
}
const timing = await page.evaluate(() => ({ firstDraw: window.__firstDrawWall ?? null })).catch(() => ({ firstDraw: null }));
await browser.close();
if (server) server.close();

if (!frames.length) { console.error('No frames captured. Does the page draw anything?'); process.exit(1); }

// Video starts at the first drawn frame (minus a small preroll), dropping blank loading frames.
let t0 = frames[0].t;
let startedAt = 'first captured frame';
if (!FROM_LOAD && timing.firstDraw) { t0 = Math.max(t0, timing.firstDraw - PREROLL * 1000); startedAt = 'first drawn frame'; }
const kept = frames.filter((f, k) => k + 1 >= frames.length || frames[k + 1].t > t0);
frames.length = 0; frames.push(...kept);

// Constant-frame-rate video: each captured frame is shown until the next one arrives.
const lines = [];
for (let k = 0; k < frames.length; k++) {
  const start = k === 0 ? t0 : frames[k].t;
  const next = k + 1 < frames.length ? frames[k + 1].t : endWall;
  lines.push("file 'frames/" + frames[k].file + "'", 'duration ' + Math.max(0.001, (next - start) / 1000).toFixed(4));
}
lines.push("file 'frames/" + frames[frames.length - 1].file + "'");
fs.writeFileSync(path.join(work, 'frames.txt'), lines.join('\n') + '\n');
const videoLen = (endWall - t0) / 1000;
ff(['-f', 'concat', '-safe', '0', '-i', path.join(work, 'frames.txt'), '-vf', 'scale=' + W + ':' + H + ':flags=lanczos,fps=' + FPS + ',format=yuv420p',
  '-t', videoLen.toFixed(3), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-movflags', '+faststart', path.join(work, 'video.mp4')]);

let audioNote = WANT_AUDIO ? 'no audio captured (page made no WebAudio sound?)' : 'audio skipped (--no-audio)';
let haveAudio = false;
if (audio && audio.b64) {
  fs.writeFileSync(path.join(work, 'audio.webm'), Buffer.from(audio.b64, 'base64'));
  // MediaRecorder writes a short silent lead-in before its first real samples; measure and remove it.
  const det = spawnSync('ffmpeg', ['-hide_banner', '-i', path.join(work, 'audio.webm'), '-af', 'silencedetect=noise=-70dB:d=0.005', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
  const m = /silence_start: 0\b[\s\S]*?silence_end: ([\d.]+)/.exec(det);
  const leadIn = m ? parseFloat(m[1]) : 0;
  // Place the audio where it started relative to the video start.
  const offset = (audio.startWall - t0) / 1000 + leadIn;
  const filters = ['aresample=48000'];
  if (offset > 0.005) filters.push('adelay=' + Math.round(offset * 1000) + ':all=1');
  else if (offset < -0.005) filters.push('atrim=start=' + (-offset).toFixed(3), 'asetpts=PTS-STARTPTS');
  filters.push('apad');
  ff(['-i', path.join(work, 'audio.webm'), '-af', filters.join(','), '-t', videoLen.toFixed(3), '-ac', '2', path.join(work, 'audio.wav')]);
  haveAudio = true;
  audioNote = 'audio captured, placed at ' + offset.toFixed(3) + ' s (recorder lead-in ' + leadIn.toFixed(3) + ' s removed)';
} else if (audio && audio.error) audioNote = 'audio tap error: ' + audio.error;

if (haveAudio) {
  ff(['-i', path.join(work, 'video.mp4'), '-i', path.join(work, 'audio.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', outFile]);
} else {
  fs.copyFileSync(path.join(work, 'video.mp4'), outFile);
}

const gaps = frames.slice(1).map((f, k) => f.t - frames[k].t);
const report = { out: outFile, frames: frames.length, capturedFps: +(frames.length / videoLen).toFixed(1), maxGapMs: gaps.length ? Math.round(Math.max(...gaps)) : null,
  durationS: +videoLen.toFixed(2), startedAt, doneFlag: DONE, doneFlagSeen: !!doneAt, audio: audioNote, pageErrors: logs };
fs.writeFileSync(path.join(work, 'report.json'), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
if (!doneAt) console.error('WARNING: window.' + DONE + ' never became true; recording stopped at --max ' + MAX + ' s.');
if (frames.length / videoLen < 20) console.error('WARNING: captured only ' + (frames.length / videoLen).toFixed(1) + ' frames per second; fast motion may look stepped. Close other heavy work and record again.');
if (!flag('keep')) fs.rmSync(work, { recursive: true, force: true });
process.exit(doneAt ? 0 : 3);
