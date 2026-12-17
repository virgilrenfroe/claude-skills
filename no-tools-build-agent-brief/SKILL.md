---
name: no-tools-build-agent-brief
description: "Use when writing a prompt or brief for an AI build agent that has no tools and no web access and returns one self-contained HTML file — carry every asset, value and rule inside the brief, keep it under 8,000 characters, ask only for the small piece needed, set the palette and visual quality bar, and include record mode, a done flag, reduced-motion and a DPR cap."
---
# Brief a no-tools build agent

Some build agents only read the prompt and reply with code. They cannot open files, run commands, or look anything up. A brief for them has to be complete on its own, short enough to paste, and specific about the one piece of work wanted.

## Rules
1. **Everything travels inside the brief.** Names of files, data shapes, palettes, sizes, timings, text that may appear, and what must not appear. If the agent needs an asset it cannot fetch, describe how to draw it procedurally instead.
2. **Under 8,000 characters.** Count before sending. If it is longer, cut background first, then adjectives, then optional extras. Never cut the output contract (one file, record mode, done flag).
3. **Ask for one self-contained HTML file.** Inline CSS and JavaScript; libraries only from a pinned CDN URL written in the brief, or none.
4. **Ask only for the small piece needed.** One scene, one section, one effect. Say what already exists and must not be rebuilt.
5. **Set the look.** Give the palette as hex values, and the quality bar: real modeled forms with lighting and materials (or lit, shaded 2D forms), not diagrams, outlines or stick figures.
6. **Include the recording contract** if the result will be recorded to video: `?record=1` skips any start screen and starts at once; `window.__done = true` on the last frame.
7. **Include the device rules:** `prefers-reduced-motion` respected, and pixel ratio capped (`Math.min(devicePixelRatio, 2)`).
8. **List allowed text and banned content** explicitly: no people's names, emails, keys, prices, balances or amounts unless asked.
9. **No padding.** Do not add output-budget warnings, token limits, or long general advice. Every line should change what gets built.

## Template
See `template.md`. Fill each bracket, delete sections that do not apply, then run the checklist.

## Checklist before sending
- [ ] Character count under 8,000 (paste into a counter or `wc -m brief.txt`).
- [ ] Says "one self-contained HTML file" and how it will be opened.
- [ ] Every asset, data shape or file the build needs is described inside the brief, with fallbacks.
- [ ] Asks for one small piece; says what not to rebuild.
- [ ] Palette given as hex values; quality bar says real modeled forms, lighting and materials, not diagrams.
- [ ] Record mode (`?record=1`) and done flag (`window.__done = true`) included, if it will be recorded.
- [ ] Reduced-motion rule and DPR cap included.
- [ ] Allowed on-screen text listed; banned content listed.
- [ ] No output-budget or token-limit paragraph, no filler.
- [ ] No private names, emails, keys, IDs, local paths or balances.
