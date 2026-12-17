---
name: html-animation-to-mp4
description: "Use when a self-contained HTML animation, explainer, or sizzle page (with a ?record=1 mode and a window.__done flag) must become an MP4 — capture it headlessly at 1920x1080, frame by frame when the page can seek, with its WebAudio sound, check it with a contact sheet, then OCR-check frames for names, emails, keys, dollar amounts and other banned strings before sharing."
---
# Record an HTML animation to MP4 and OCR-check it

Turns a browser animation into a shareable MP4 without anyone watching the screen, then checks it about ten times a second for text that must not be shared.

## What the page needs
- `?record=1` skips any start screen or "tap to play" and starts the animation (and its sound) immediately.
- `window.__done = true` is set on the last frame.
- **For frame-by-frame capture (preferred):** a seek function that draws the state at a given time in seconds, `window.__seekLoop = (t) => { ... }` (or `window.__CLIP__.setTime(t)`). It must not depend on the wall clock.
- Sound made with WebAudio (`AudioContext`) can be captured by the real-time recorder. Sound from `<audio>`/`<video>` elements is not tapped.
- Serve over HTTP; both scripts serve a local file themselves.

## Setup
```bash
mkdir rec && cd rec
npm install playwright
# also needs Chrome/Chromium (CHROME=/path/to/chrome if not at /usr/bin/google-chrome), ffmpeg, tesseract
```

## Steps
1. **Check the page once** with `?record=1`: it starts without a tap, plays to the end, and sets the done flag.

2. **Capture the picture.**
   - **Frame by frame (preferred, if the page has a seek function):**
     ```bash
     node scripts/step_html_to_mp4.mjs path/to/page.html video.mp4 --duration 6
     ```
     It calls the seek function for every frame (`t = i/30`), waits for the draw, screenshots at 1920x1080, and encodes with ffmpeg. Every frame is captured exactly, however busy the machine is.
   - **Real time (if the page cannot seek):**
     ```bash
     node scripts/record_html_to_mp4.mjs path/to/page.html out.mp4 --max 60 --done __done --keep
     ```
     It screencasts the page until the done flag, taps the WebAudio output, lines the audio up with the picture, and writes the MP4. `--keep` keeps `out.rec/audio.wav`. Read its report: `doneFlagSeen` must be true, and `capturedFps` shows how many frames per second arrived. Real-time capture drops frames when the machine is busy, so re-record if it warns.

3. **Add the sound (frame-by-frame capture).** Record once in real time with `--keep` to get the WebAudio track, then mux it:
   ```bash
   node scripts/record_html_to_mp4.mjs path/to/page.html audio-pass.mp4 --max 60 --keep
   node scripts/step_html_to_mp4.mjs path/to/page.html out.mp4 --duration 6 --audio audio-pass.rec/audio.wav
   ```
   Or pass any prepared audio file with `--audio`.

4. **Check with a contact sheet.**
   ```bash
   ffprobe -v error -show_entries format=duration -of csv=p=0 out.mp4
   ffmpeg -hide_banner -i out.mp4 -af volumedetect -vn -f null -        # max_volume near -91 dB means silence
   ffmpeg -hide_banner -i out.mp4 -vf "fps=1,scale=480:-1,tile=5x4" -frames:v 1 contact-sheet.png
   ```
   Open the contact sheet: opening and ending present, nothing blank or cut off, motion progressing.

5. **OCR-check before sharing.**
   ```bash
   printf 'Some Name\nSome Brand\n' > banned.txt     # names, business names, project names that must not appear
   python3 scripts/ocr_check.py out.mp4 --fps 10 --deny banned.txt --report ocr-report.json
   ```
   It flags emails, URLs, key/token-like strings, money amounts, balances and phone numbers, plus every line in `banned.txt`. Exit 0 = clean, 1 = hits to review. It also prints the distinct on-screen text it read; read that list, since no pattern covers every private word. `--allow` ignores text that is meant to be on screen.

6. **Fix and repeat** if anything is flagged. OCR misreads happen, so look at the named frame before deciding.

## Gotchas found by running
- **Real-time capture depends on machine load.** With the CPU saturated by other jobs, screencast capture fell to a few frames per second and sometimes caught only a blank loading frame. Frame-by-frame capture gave all 120 frames of the 4-second sample.
- **Loading frames.** The real-time recorder starts capture before navigation and begins the video at the page's first drawn frame.
- **Audio recorder lead-in.** The WebAudio capture starts with a short silence (about 0.06 s in testing); the real-time recorder measures and removes it before lining audio up.
- **Done flag names differ.** Pass `--done <name>` if the page uses another name.
- **Sample page.** `scripts/sample.html` is a 4-second test page (a lit sphere circling a ring, a short tone sequence, a "Sample Animation" label) with `__seekLoop`, for checking the setup.

## Files
- `scripts/step_html_to_mp4.mjs` - deterministic frame-by-frame capture, optional audio mux.
- `scripts/record_html_to_mp4.mjs` - real-time capture with WebAudio sound.
- `scripts/ocr_check.py` - OCR check.
- `scripts/sample.html` - tiny test page.

## Checks before done
- [ ] Duration matches the animation's length; for real-time capture, `doneFlagSeen: true`.
- [ ] Contact sheet reviewed; opening, motion and ending present.
- [ ] Audio present if the page has sound, and in sync with the picture.
- [ ] OCR check run at 10 fps with the deny list; every hit resolved; printed text list read.
