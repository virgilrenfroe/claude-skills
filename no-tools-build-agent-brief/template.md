# Template: brief for a no-tools build agent

Copy the block below, replace every <bracket>, delete lines that do not apply, and keep the whole brief under 8,000 characters.

````
Build ONE self-contained HTML file: <what to build, in one or two sentences>. Stage <width>x<height> (<aspect>), <how it fits the window>. <Length or duration, if it is timed.>

WHAT ALREADY EXISTS (do not rebuild)
- <existing page, section or asset this piece fits into>
- Build only: <the one small piece needed>.

INPUTS (everything you need is here; you have no file or web access)
- <data, file names or values, written out>
- If <asset> is missing, draw <procedural fallback> instead.

LOOK
- Palette: <name> <#hex>, <name> <#hex>, <name> <#hex>, <name> <#hex>.
- Quality bar: real modeled forms with lighting and materials (highlights, shadows, depth). Not diagrams, flat outlines or stick figures.
- <style notes: panels, type, mood>

BEHAVIOR
- <what moves, what the viewer can do, timing>
- <sequence or timeline, if timed>

PLAYBACK AND RECORDING
- <start behavior, e.g. one start button, or starts at once>.
- ?record=1 skips any start screen and starts immediately. Set window.__done = true on the last frame.

DEVICES
- Respect prefers-reduced-motion: <what changes, e.g. no auto motion until play>.
- Cap pixel ratio: renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)).
- Must read clearly at 390 px wide.

TEXT
- Only these words may appear: <list>.
- No names of people, emails, keys, prices, balances or amounts.

OUTPUT
- One HTML file with inline CSS and JavaScript. <Allowed libraries with pinned CDN URLs, or "no external libraries".>
````

## Notes on the template
- The four-backtick fence keeps any triple backticks in the brief from closing it when pasted into chat.
- Drop PLAYBACK AND RECORDING only if the result will never be recorded.
- Keep the section order; agents follow it top to bottom.
