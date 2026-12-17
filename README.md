# Claude Skills

A collection of reusable Claude Agent Skills for building learning experiences, visual QA, job searching and agent workflows.

## Skills

- **[education-lab-page](education-lab-page/SKILL.md)**: Use when building an interactive science or engineering lesson page (physics, optics, fluids, geometry, materials, machines, chemistry) around a 3D or canvas demo — one concept, a few labeled controls, guided camera, in-scene labels, a plain-language caption, and a "what to notice" prompt.
- **[webgl-visual-qa](webgl-visual-qa/SKILL.md)**: Use before calling any WebGL, three.js, shader, or canvas page done — capture headless screenshots at 1280 and 390 wide, collect console errors, check canvas sizing, DPR, blank frames, overlap, and reduced-motion, then review the images yourself.
- **[point-clip-explainer](point-clip-explainer/SKILL.md)**: Use when someone wants short, silent, looping explainer clips (6–10 s) that each show one idea visually — a process, a rule, a before/after, how a system works — for a landing page, lesson, deck, or social post, in any field.
- **[agent-ship-first-checklist](agent-ship-first-checklist/SKILL.md)**: Use before an AI agent calls a build, fix, release, or automation 'done', or before trusting an agent or routine with real work: checks the plan and tests-first order, the harness (space), loops (time) and graph (route), the lethal trifecta, and cost.
- **[resume-tailor-ats-gap](resume-tailor-ats-gap/SKILL.md)**: Use when tailoring one resume to one specific job posting — run a deterministic keyword gap check against the text an ATS actually extracts from the final PDF, then guard the tailored copy so no employer, title, date, number, or skill was invented.
- **[job-posting-triage](job-posting-triage/SKILL.md)**: Use when there are more job postings than time — apply hard knockouts first (title, location eligibility, pay floor, dealbreakers), then score the rest 0–100 against a written search brief, flag ghost, stale, and gig risk, and hand back a short ranked list with reasons instead of a pile of links.
- **[application-tracker](application-tracker/SKILL.md)**: Use when someone is applying to more than a handful of jobs and needs one tracker — a plain CSV (opens in Google Sheets or Excel) with a fixed schema, one stage per row, real dates, the exact resume version sent, business-day follow-up dates, a due/stale report, and honest counts instead of percentages on small numbers.
- **[networking-outreach-drafts](networking-outreach-drafts/SKILL.md)**: Use when a job seeker needs a message to a person — informational ask, referral request, recruiter reply, post-application follow-up, interview thank-you, status check, or withdrawal — to write it as a DRAFT ONLY from the candidate's real facts, lint it for length, stock phrases, multiple asks, and invented names or numbers, and hand it back for the person to send.
- **[open-source-license-check](open-source-license-check/SKILL.md)**: Use before copying, vendoring, installing, or shipping any third-party repo, package, shader, font, model, or HDRI in a product — verify the license live from GitHub/npm/the asset page and classify it as usable, usable-with-a-catch, or study-only.
- **[design-vocabulary-for-briefs](design-vocabulary-for-briefs/SKILL.md)**: Use when writing or reviewing a brief, prompt, or feedback for any visual, motion, interaction, or app-UX work (labs, sites, desks, studios) so the ask names the exact effect instead of "make it look better."
- **[writing-scan-findings](writing-scan-findings/SKILL.md)**: Turns a batch of scanned signals (job postings, competitor launches, local leads, program alerts, trend items) into one dated, evidence-first finding a reader can skim on a phone. Use when someone says "write this week's findings", "weekly scan", "run the digest", "lead signals", "job board sweep", "competitor watch", or asks for a recurring intelligence report where every item must be dated, counted and sourced.
- **[scoring-ideas-with-a-verdict](scoring-ideas-with-a-verdict/SKILL.md)**: Scores one proposed idea, bridge, pitch or build against a fixed 100-point rubric and returns a tier label, the test that was actually run, a one-line reason and a handoff decision. Use when someone says "assess this", "give me a verdict", "is this worth building", "score this idea", "tier this", or when a review has to end in a number plus a clear go/no-go on handing it forward.

## Install

Each skill is a folder with a `SKILL.md` file, plus any reference or template files it uses.

- **Claude Code:** copy the skill folder into `~/.claude/skills/` (for example, `cp -r education-lab-page ~/.claude/skills/`).
- **Claude apps:** zip the skill folder and upload it as a Claude skill.

## License

[MIT](LICENSE)
