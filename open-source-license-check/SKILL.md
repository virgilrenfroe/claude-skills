---
name: open-source-license-check
description: Use before copying, vendoring, installing, or shipping any third-party repo, package, shader, font, model, or HDRI in a product — verify the license live from GitHub/npm/the asset page and classify it as usable, usable-with-a-catch, or study-only.
---
# Open-source license check (verify live, never from memory)

Studied: license files and metadata read while studying 49 WebGL/design repos — GitHub license API vs actual LICENSE text (e.g. Zlib in three-good-godrays reported as NOASSERTION; Unlicense in oframe/ogl reported as none; BSD-3 in webgl-fundamentals and chroma.js reported as NOASSERTION), custom/non-OSI terms (The Book of Shaders all-rights-reserved text, lygia Prosperity 3.0 LICENSE.md, GSAP Standard license page, tldraw custom license), and per-asset licensing (KhronosGroup/glTF-Sample-Assets `metadata.json`, fontsource per-font OFL). `gh api repos/{owner}/{repo}/license` was run to confirm the commands.

## Classes
- **Usable in products** (keep the notice): MIT, Apache-2.0 (keep NOTICE too), BSD-2/3-Clause, ISC, Zlib, Unlicense, CC0-1.0, 0BSD. Fonts: OFL-1.1 (can embed; can't sell the font alone).
- **Usable with a catch — read first:** LGPL (use as an unmodified separate library; share changes to it), MPL-2.0 (file-level copyleft), CC-BY (credit required), GSAP Standard (no competing visual animation builders), "MIT but please sponsor" READMEs (fine legally).
- **Study only / needs permission:** no license file, "All rights reserved", GPL/AGPL (copyleft spreads to your app or server), Prosperity (noncommercial; 30-day commercial trial), BUSL/Elastic/SSPL, CC-BY-NC / -ND, custom "dev free, production paid" licenses.

## Steps
1. Get the repo's declared license:
   `gh api repos/OWNER/REPO/license --jq '.license.spdx_id, .path'`
   Not authenticated? `curl -s https://api.github.com/repos/OWNER/REPO/license | jq -r '.license.spdx_id, .path'`.
2. If the answer is `NOASSERTION`, `null`, or "none", it is **not** "no license" yet — open the file: `gh api repos/OWNER/REPO/contents/LICENSE --jq .content | base64 -d | head -40` (try `LICENSE.md`, `LICENSE.txt`, `COPYING`), and check `package.json` → `"license"` and the README's License section.
3. For npm packages check the published version you will install: `npm view PACKAGE@VERSION license` and look inside `node_modules/PACKAGE/LICENSE*` after install.
4. Monorepos and asset collections have **per-item** licenses. Check the folder you use: e.g. a sample model's `metadata.json` / `LICENSE.md`, each font's license, each HDRI/texture page. A permissive repo can contain non-commercial assets (a popular glTF sample model includes a CC-BY-NC component).
5. Check status at the same time: `gh api repos/OWNER/REPO --jq '.archived, .pushed_at'` — archived or 2+ years quiet means "learn from it, don't depend on it".
6. Record the result next to the code: a `THIRD_PARTY.md` (or the repo's notices file) row: name, URL, version/commit, SPDX id, class, what you used, date checked.
7. Copying code? Keep the original header/LICENSE text with it. Pasting from study-only sources is never OK — rewrite from the concept in your own words and code.
8. Unclear or custom license → don't ship; summarize the clause and ask the owner, or pick an alternative.

## Worked cases (what the API said vs. the truth, Nov 2026)
| Repo | GitHub API | Actual text | Class |
|---|---|---|---|
| pmndrs/postprocessing | Zlib | Zlib | usable |
| Ameobea/three-good-godrays | NOASSERTION | Zlib | usable |
| oframe/ogl | none | Unlicense (package.json) | usable |
| gfxfundamentals/webgl-fundamentals | NOASSERTION | BSD-3-Clause | usable |
| patriciogonzalezvivo/lygia | NOASSERTION | Prosperity 3.0 | study / noncommercial |
| patriciogonzalezvivo/thebookofshaders | NOASSERTION | "All rights reserved… cannot use in any product" | study / link only |
| greensock/GSAP | none | GSAP Standard "no charge" | catch |
| processing/p5.js | LGPL-2.1 | LGPL-2.1 | catch |
| KhronosGroup/glTF-Sample-Assets | none | per model: CC0 / CC-BY / a few CC-BY-NC | per item |

Lesson: the API is a hint, the file is the answer.

## Checks before done
- [ ] License came from the live API/file/page today, not memory or a summary.
- [ ] NOASSERTION/none cases resolved by reading the actual text.
- [ ] Per-asset/per-font licenses checked for anything inside collections.
- [ ] Notices kept; THIRD_PARTY entry written with date and commit/version.
- [ ] No study-only code (ARR, Prosperity, NC, no-license) in a commercial build.
