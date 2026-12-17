---
name: webgl-visual-qa
description: Use before calling any WebGL, three.js, shader, or canvas page done — capture headless screenshots at 1280 and 390 wide, collect console errors, check canvas sizing, DPR, blank frames, overlap, and reduced-motion, then review the images yourself.
---
# WebGL visual QA at 1280 and 390

Studied/tested: a Puppeteer script driving system Chrome with SwiftShader WebGL, run against PavelDoGreat/WebGL-Fluid-Simulation and a three.js + pmndrs/postprocessing + n8ao test page; gfxfundamentals webgl-resizing-the-canvas.md and webgl-anti-patterns.md for sizing rules. Real findings it caught: a missing viewport meta (390 px rendered as a 980 px layout), an importmap missing a path (module failed, canvas stuck at 300×150), a GUI panel covering half the canvas on phones, and an uncapped 3× DPR buffer (1170×2532), and a 48 px headline that overflowed at 390 so mobile Chrome zoomed the page out to 614 px.

Tools: `puppeteer-core` (Apache-2.0) + an installed Chrome/Chromium; Python Pillow optional for a blank-frame metric.

## Steps
1. Serve the page over HTTP (modules and fetches fail on `file://`): `python3 -m http.server 8080` in the site folder, or the project's dev server.
2. `npm install puppeteer-core` in a scratch folder and save `qa.mjs`:
   ```js
   import puppeteer from 'puppeteer-core';
   const [url, out = 'qa'] = process.argv.slice(2);
   const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true,
     args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
   const log = [];
   for (const [w, h, mobile] of [[1280, 800, false], [390, 844, true]]) {
     const page = await browser.newPage();
     page.on('console', m => ['error', 'warn'].includes(m.type()) && log.push(`${w} ${m.type()}: ${m.text()}`));
     page.on('pageerror', e => log.push(`${w} pageerror: ${e.message}`));
     await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 3 : 1, isMobile: mobile, hasTouch: mobile });
     await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
     await new Promise(r => setTimeout(r, 3000));             // let shaders compile and motion start
     console.log(w, JSON.stringify(await page.evaluate(() => {
       const c = document.querySelector('canvas'); if (!c) return { canvas: false };
       const r = c.getBoundingClientRect();
       return { vw: innerWidth, cssW: r.width, cssH: r.height, bufW: c.width, bufH: c.height, dpr: devicePixelRatio,
                overflowX: document.documentElement.scrollWidth > innerWidth };
     })));
     await page.screenshot({ path: `${out}-${w}.png` });
     await page.close();
   }
   console.log(log.join('\n') || 'no console errors');
   await browser.close();
   ```
   Run: `node qa.mjs http://localhost:8080/ /tmp/lab`.
3. Optional reduced-motion pass: before `goto`, `await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])` and screenshot twice 1 s apart — the frames should match.
4. Blank-frame metric (black or empty canvas): `python3 -c "from PIL import Image, ImageStat as S; print(S.Stat(Image.open('/tmp/lab-1280.png').convert('L')).stddev[0])"` — values near 0 mean a flat image; investigate.
5. **Open both PNGs and look.** Numbers don't catch ugly. Compare against the reference or previous approved shot.

## Read the numbers
- `bufW/bufH` = 300×150 → renderer never sized the canvas (script crashed or setSize never ran). Check `pageerror`.
- `vw` larger than 390 at the phone width (e.g. 614) → some element is wider than the screen and the mobile browser zoomed the whole page out; `overflowX` can read false in this case. Find the overflowing element (long headline, fixed-width panel).
- `cssW` ≈ 980 at the 390 viewport → missing `<meta name="viewport" content="width=device-width,initial-scale=1">`.
- `bufW / cssW` > 2 → DPR not capped (`setPixelRatio(Math.min(devicePixelRatio, 2))`).
- `overflowX: true` → something wider than the screen; find it before shipping.
- A 404 for `/favicon.ico` is noise; any other 404 (model, texture, module) is a bug.
- Warnings like "WebGPU is not available, running under WebGL2 backend" are expected in headless runs; real errors are not.

## Visual checklist per screenshot
- Subject framed and legible; nothing important under UI panels, notches, or browser chrome.
- Text over the canvas has contrast and isn't clipped; controls reachable by thumb at 390.
- Bloom/grain/vignette not crushing detail; no banding in dark gradients; no aliasing shimmer on thin lines.
- Colors match the palette; no default "rainbow" demo colors left in.
- At 390: GUI collapsed or moved below the stage; captions still visible.

## Notes
- SwiftShader is a CPU renderer: it proves correctness, not speed. Judge performance on real hardware (see WebGL performance budget skill).
- WebGPU usually has no adapter headless; test the WebGL2 fallback here and WebGPU on a real browser.

## Checks before done
- [ ] Both widths captured; PNGs opened and reviewed, not just generated.
- [ ] Zero `pageerror`, zero unexplained console errors.
- [ ] Canvas buffer sized to CSS × capped DPR at both widths; no horizontal overflow.
- [ ] Reduced-motion frames are stable.
- [ ] Shots saved with the change for review (before/after if it's a fix).
