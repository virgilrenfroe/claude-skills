---
name: job-posting-triage
description: Use when there are more job postings than time — apply hard knockouts first (title, location eligibility, pay floor, dealbreakers), then score the rest 0–100 against a written search brief, flag ghost, stale, and gig risk, and hand back a short ranked list with reasons instead of a pile of links.
---
# Posting triage and fit scoring

Studied: reactive-resume `job-application-manager` intake (tiers A/B/C, ghost-risk and criteria flags) and `resume-tailor` requirement table (knockout, must, nice) (https://github.com/reactive-resume/reactive-resume), Gsync/jobsync (https://github.com/Gsync/jobsync — `matchScore`/`matchData` fields, statuses), srbhr/Resume-Matcher (https://github.com/srbhr/Resume-Matcher — keyword scoring tests), and common job-search pitfalls (reposts, ghost postings, placeholder ranges). Also reviewed earlier job-scouting notes: candidate lanes, an "already seen" ID list, and skip reasons. The most common real skip reasons were pay under the floor, the card's location contradicting the description ("Charlotte" on the card, "based in Austin" in the text), on-site property roles labelled with a city, and aggregator mirrors. `fit_score.py` was run on 18 live postings from the remote-board pull.

Licenses (live): Reactive Resume MIT, JobSync MIT, Resume-Matcher Apache-2.0. The script is original.

## Steps
1. **Write the brief as JSON** (it doubles as a record of what the user asked for):
   ```json
   {"title_any": "instructional|learning experience|curriculum|training|enablement",
    "title_never": "engineer|director|vp|sales enablement",
    "where_any": "united states|usa|us only|anywhere",
    "pay_floor": 65000,
    "dealbreakers": {"volunteer|unpaid": "unpaid", "\\b(50|75)% travel": "heavy travel", "security clearance": "clearance"},
    "must_have": ["instructional design|learning design|curriculum", "articulate|storyline|rise|authoring", "adult learn|andragogy", "stakeholder|sme|subject matter"],
    "nice_to_have": ["\\bai\\b|generative", "scorm|xapi|lms", "accessib|wcag|508", "evaluat|kirkpatrick|measure"]}
   ```
2. Run `python3 fit_score.py jobs.json brief.json`. It prints a ranked table and writes `triage.csv`. Any knockout scores 0 and shows why.
3. **Read the top 5–8 descriptions in full** and confirm what the score can't see: on-site days, travel, clearance, degree or license, contract length, sponsorship policy, and where the job is really based.
4. Add judgment flags per posting:
   - **Ghost or stale risk:** open more than 45–60 days, reposted with a fresh date, "talent pool" or "evergreen" wording, or no pay where the law requires it. Lower the effort spent; don't automatically skip.
   - **Placeholder range** (e.g. $50k–$300k): say it, and don't quote the midpoint.
   - **Level mismatch:** title seniority versus the years required versus the pay band.
5. **Tier** what survives: A is a top target (tailored resume, look for a referral, apply first-party), B is tailored with one note to a named person, C is light-touch with capped time.
6. Return 3–8 postings, each with its score, the matched must-haves, the gaps in plain words ("asks for Storyline, which isn't on the resume"), flags, and the first-party URL, plus how many were dropped and the top reasons.

## fit_score.py
```python
#!/usr/bin/env python3
"""Triage normalized postings against a written search brief. Knockouts first, then a 0-100 fit score.
usage: fit_score.py jobs.json brief.json  -> prints a ranked table, writes triage.csv"""
import json, re, sys, csv
jobs, b = json.load(open(sys.argv[1])), json.load(open(sys.argv[2]))
def money(s):
    nums = [float(x.replace(',', '')) for x in re.findall(r'\d[\d,]*\.?\d*', s or '')]
    nums = [n * 1000 if n < 1000 and re.search(r'\dk', (s or '').lower()) else n for n in nums]
    if not nums: return None
    hi = max(nums); return hi * 2080 if hi < 200 else hi            # hourly -> yearly (40h x 52w)
rows = []
for j in jobs:
    t, d, w = j['title'], j.get('desc', ''), j.get('where', '')
    ko = []
    if not re.search(b['title_any'], t, re.I): ko.append('title off-target')
    if re.search(b.get('title_never', '$^'), t, re.I): ko.append('excluded title')
    if b.get('where_any') and not re.search(b['where_any'], w, re.I): ko.append(f'location "{w[:25]}"')
    for pat, why in b.get('dealbreakers', {}).items():
        if re.search(pat, t + ' ' + d, re.I): ko.append(why)
    pay = money(j.get('salary'))
    if pay and pay < b['pay_floor']: ko.append(f'pay {pay:,.0f} < floor')
    must = [k for k in b['must_have'] if re.search(k, d, re.I)]
    nice = [k for k in b.get('nice_to_have', []) if re.search(k, d, re.I)]
    score = 0 if ko else round(60 * len(must) / max(len(b['must_have']), 1) + 25 * len(nice) / max(len(b.get('nice_to_have', [])), 1)
                                + (10 if pay else 0) + (5 if (j.get('age_days') or 99) <= 7 else 0))
    rows.append(dict(score=score, title=t, company=j['company'], where=w, pay=j.get('salary', ''), posted=j.get('posted', ''),
                     knockouts='; '.join(ko), matched='; '.join(must + nice), flags=','.join(j.get('flags', [])), url=j['url']))
rows.sort(key=lambda r: -r['score'])
with open('triage.csv', 'w', newline='') as f: w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
for r in rows: print(f"{r['score']:>3} {r['title'][:44]:44} | {r['company'][:18]:18} | {r['pay'][:18]:18} | KO: {r['knockouts'][:40]} | {r['flags'][:30]}")
```

## Gotchas found by running
- **`where_any` containing "remote" passes everything.** "Remote, Poland" and "Remote - EU" both match. Match on the eligible country or region instead.
- **The floor compares to the top of the range** in this script, so "57,200–75,900" passed a 65k floor. That's deliberate and lenient, but say "floor falls inside the range" when it happens.
- Hourly ranges ("24-31 USD") are converted at 2080 h/yr. A per-course stipend misparsed as "1500 yearly" will look like a knockout, so read the text.
- A broad title regex let in "Staff Backend Engineer, Performance Enablement" and "Senior English Tutor (UK Curriculum)". `title_never` and the must-haves caught both, but tune the brief before trusting a score.
- Scores reward description keyword overlap, and short descriptions (WWR and some RSS items) score low just for being short. Fetch the full posting for anything near the cut line.

## Checks before done
- [ ] Brief written and shown. Knockouts applied before scoring.
- [ ] Top postings read in full. Location, on-site, travel, and authorization verified in the text.
- [ ] Every shortlisted item has reasons, gaps, flags, and a first-party URL.
- [ ] Dropped count and reasons reported.
- [ ] Score described as fit to the brief, never as odds of getting hired.
