---
name: point-clip-explainer
description: Use when someone wants short, silent, looping explainer clips (6–10 s) that each show one idea visually — a process, a rule, a before/after, how a system works — for a landing page, lesson, deck, or social post, in any field.
---
# Point clips: short looping explainers that show one idea

A point clip is a 6–10 second, silent, looping 3D/2D browser scene that makes ONE point a viewer gets without reading. Adapt everything below to the user's scenario (product, lesson, process, story); nothing here is tied to one industry.

## 1. Brief (before any building)
1. Name the primary viewer in one line (buyer, student, teammate, funder) and write only for them.
2. List candidate points. Keep one point per clip, stated as a short headline (e.g. "Every request has a trail", "The answer depends on who asks"). Cut any clip whose point needs a paragraph.
3. Pick a visual metaphor that *is* the mechanism, not decoration: a cutaway, machine, x-ray, chute, gate, two things snapping together, side-by-side comparison. The motion must carry the point on its own.
4. Build one shared example world for the whole set: a fictional organization/setting, a small cast of named example people, and a fixed set of example facts (names, labels, quantities, dates, IDs) reused identically in every clip. Write it down in a kit README.
5. Truth check: details must be true to how the real-world thing works. Ask the user or a domain source when unsure. Never use real customer, client, student, or private data; show an on-screen banner like "EXAMPLE DATA · <WORLD NAME> (FICTIONAL)" when the clip could be mistaken for real records.

## 2. Art direction
- Realistic materials: real-looking surfaces (metal, stone, paper, glass, water, fabric) with PBR lighting; if a material wouldn't fool a viewer, rework it before moving on.
- Motion first: the key change is big, central and obvious; minimize extra text, labels and decoration. A headline plus at most a few numbered beats.
- Keep the key information large and legible at phone size; labels sit on their own surfaces and never get covered.
- One family look across the set: shared palette, type, camera feel and lighting, but each clip may use a different form (cutaway, machine, comparison) if the point is clear.
- Loops return to the opening pose so the seam is invisible.

## 3. Build
- One HTML page per clip (three.js or canvas), sharing a kit template (palette, fonts, lighting, banner, example data module).
- Make time deterministic: expose `window.__CLIP__ = { ready, setTime(t), duration }` so a recorder can step frames; no `Date.now()`/random without a seed.
- Use only licensed assets (check with the open-source-license-check skill).

## 4. Render (deterministic capture)
1. Wait for fonts and `__CLIP__.ready`.
2. With Playwright + headless Chromium, for each frame `i` call `setTime(i/30)` and screenshot (JPEG q~88) at 1600×900; repeat at 1080×1080 for a square version.
3. Encode the master: `ffmpeg -framerate 30 -i f%04d.jpg -an -c:v libx264 -pix_fmt yuv420p -crf 18 -g 60 -movflags +faststart clip-1600x900.mp4`
4. Web pack (script it, don't do by hand):
   - `ffmpeg -i clip-1600x900.mp4 -vf scale=1280:720 -an -c:v libx264 -pix_fmt yuv420p -crf 23 -movflags +faststart web.mp4`
   - `ffmpeg -i web.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 34 web.webm`
   - `ffmpeg -ss 0.4 -i web.mp4 -frames:v 1 -q:v 3 poster.jpg`
5. Save the capture and web-pack scripts next to each clip so it can be re-rendered.

## 5. QA
- Pull stills at the key beats (establish, change, result) and at 0.4 s / mid / end; check nothing is clipped or covered and the point reads without the headline.
- Watch the loop seam.
- Consistency sweep across the set: every shared example fact matches the kit README; no stale names from earlier drafts; banner present where needed; no real data.
- Use the webgl-visual-qa skill for scene checks.

## 6. Place it
- Embed as `<video muted loop playsinline preload="none" poster=...>` with webm + mp4 sources; start playing when scrolled into view; with reduced motion, show the poster only.
- Put each clip beside the section it explains. Show the owner screenshots (desktop and phone) before anything goes public.
