---
name: resume-tailor-ats-gap
description: Use when tailoring one resume to one specific job posting — run a deterministic keyword gap check against the text an ATS actually extracts from the final PDF, then guard the tailored copy so no employer, title, date, number, or skill was invented.
---
# Tailor a resume to a posting (ATS keyword gap + truthfulness guard)

Studied: srbhr/Resume-Matcher (https://github.com/srbhr/Resume-Matcher — its `tests/evals/scorers.py` truthfulness invariants: no fabricated employers, identity untouched, JD keywords present; `test_writing_loop.py` drops rewrites that invent a number), reactive-resume/reactive-resume `plugins/reactive-resume/skills/resume-tailor` (https://github.com/reactive-resume/reactive-resume — requirement table, evidence map, "how ATS screening actually works"), rendercv/rendercv `docs/ats_compatibility.md` (https://github.com/rendercv/rendercv — pdftotext/PyMuPDF text-layer tests), jsonresume/resume-schema (https://github.com/jsonresume/resume-schema). Both scripts below were run on a real public posting (a Lead Learning Experience Designer role pulled from the Himalayas API) against PDFs made by RenderCV and by a JSON Resume theme.

Licenses (checked live Nov 2026): Resume-Matcher Apache-2.0, Reactive Resume MIT, RenderCV MIT, resume-schema MIT (archived; moved to jsonresume/jsonresume.org, MIT). The scripts here are original; nothing is copied from those repos. Tools: poppler `pdftotext` (GPL), Python 3 stdlib only.

## What an ATS really does (say this when someone wants to "beat the ATS")
- People and knockout questions (authorization, degree, location, years) reject most candidates. The keyword risk is being **invisible in recruiter searches**, or a PDF whose text layer parses badly.
- Text PDFs parse fine; image-only PDFs, text in headers or footers, and text boxes are the real failures. Don't keyword-stuff, use white text, or copy the posting verbatim. Use the posting's own wording **once, where it is true**.
- "75% rejected by ATS" and "80% match score" are myths. The score below measures keyword coverage only.

## Steps
1. **Get the posting as text with line breaks kept**, so the headings survive. For HTML from an API, use `pandoc -f html -t plain --wrap=none in.html > jd.txt`. A regex tag strip flattens everything onto one line and section detection breaks. If you only have the URL and it needs a login, ask for pasted text. Never guess from the URL.
2. **Knockouts first.** Read the required qualifications, location, on-site days, clearance, license, and work authorization. If one fails, stop and say so. Tailoring won't fix it.
3. **Make the final file**, the PDF you'll actually upload (see the JSON Resume skill), then check what a parser sees: `pdftotext FILE.pdf - | head -40` and `pdftotext -layout FILE.pdf -`. Both should read in order: name, contact, then each job header followed by its own bullets.
4. **Write a small lexicon** for the field (`canonical | variant | variant` per line) so synonyms count, for example `articulate storyline | storyline` and `accessibility | wcag | section 508`.
5. **Run the gap check** (`ats_gap.py` below): `python3 ats_gap.py jd.txt resume.pdf --master master.json --lexicon field.lex --title "Exact Posting Title"`
   - `PRESENT`: already covered.
   - `ADD (true: in master)`: the master resume proves it but this version dropped it. Put it back.
   - `GAP`: ask the candidate whether it's true, and how (tool, scope, number). If it isn't true, leave it out. Never add it to the skills list to win the match.
6. **Plan the edits.** Change the headline to the posting's title only if it's an honest description. Reorder bullets so the must-haves come first. Mirror the exact terms once (e.g. "Articulate Rise 360" when the resume says "Rise"). Keep the official job titles you actually held.
7. **Run the truthfulness guard** (`tailor_guard.py`) on master versus tailored JSON: `python3 tailor_guard.py master.json tailored.json`. It exits 1 if anything is flagged. Resolve every line: either it traces to the master or the candidate's own words, or you revert it.
8. Re-render, re-run steps 3 and 5, and record the resume version and file name you'll send in the tracker.

## ats_gap.py
```python
#!/usr/bin/env python3
"""Deterministic posting-vs-resume keyword gap check (no LLM, no network).
usage: ats_gap.py JD.txt RESUME.pdf|.txt|.json [--master master.json] [--lexicon terms.txt] [--title "Exact Posting Title"]
- Reads the resume the way an ATS does: pdftotext of the FINAL file, not your source.
- Terms = lexicon (canonical | variant | variant per line) + auto-found acronyms, Tools Like This, and repeated 2-3 word phrases.
- Status: PRESENT / ADD (true: found in master) / GAP (reword only if true; otherwise leave it out)."""
import re, sys, json, argparse, subprocess, collections
ap = argparse.ArgumentParser(); ap.add_argument('jd'); ap.add_argument('resume'); ap.add_argument('--master'); ap.add_argument('--lexicon'); ap.add_argument('--title', default='')
a = ap.parse_args()
def walk(o):
    if isinstance(o, dict):
        for v in o.values(): yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)
    elif isinstance(o, str): yield o
def text(p):
    if p.endswith('.pdf'): return subprocess.run(['pdftotext', '-layout', p, '-'], capture_output=True, text=True, check=True).stdout
    s = open(p, errors='ignore').read()
    return '\n'.join(walk(json.loads(s))) if p.endswith('.json') else s
norm = lambda t: re.sub(r'\s+', ' ', re.sub(r'-\n(?=[a-z])', '', t.replace('\u2019', "'").replace('\u2013', '-').replace('\u2014', '-')))
SYN = collections.OrderedDict()
if a.lexicon:
    for line in open(a.lexicon):
        if line.strip() and not line.startswith('#'):
            k, *v = [x.strip().lower() for x in line.split('|')]; SYN.setdefault(k, []).extend(v)
jd_raw = text(a.jd)
# sections by heading lines
sec, by = 'other', collections.defaultdict(str)
for line in jd_raw.splitlines():
    l = line.strip().lower()
    if len(l) < 60 and re.search(r'(minimum|basic|required) (qualifications|requirements)|^requirements|^qualifications|must[- ]have|what you.?ll (need|bring)|who you are', l): sec = 'required'
    elif len(l) < 60 and re.search(r'preferred|nice[- ]to[- ]have|bonus|desired|plus', l): sec = 'preferred'
    elif len(l) < 60 and re.search(r'^(responsibilities|what you.?ll do|duties|the role|role summary|about the role)', l): sec = 'duties'
    elif len(l) < 60 and re.search(r'^(benefits|pay|compensation|salary|about us|equal opportunity|eeo|perks|originally posted)', l): sec = 'boilerplate'
    if not (len(l) < 40 and not re.search(r'[.,;:]', l)): by[sec] += line + '\n'   # drop heading lines from term mining
scan = ' '.join(by[s] for s in ('required', 'preferred', 'duties', 'other'))
STOP = set('a an and the of to in for with on at by from or as is are be you your we our us will can who this that their they it its into across including such tools ability experience strong skills work team teams new high quality'.split())
auto = collections.Counter()
for m in re.findall(r"\b[A-Z][A-Za-z0-9+#.]*(?:[ -](?:[A-Z0-9][A-Za-z0-9+#.]*))+\b|\b[A-Z]{2,}[a-z]?\b", scan):   # Tools Like This, ACRONYMS
    if m.lower() not in STOP and not re.fullmatch(r'(As|We|You|This|The|Our|In|For) .*', m): auto[m.lower()] += 1
caps = set(auto)
words = re.findall(r"[a-z][a-z'+-]+", scan.lower())
for n in (2, 3):
    for i in range(len(words) - n + 1):
        g = words[i:i + n]
        if g[0] in STOP or g[-1] in STOP: continue
        auto[' '.join(g)] += 1
known = {f for k, v in SYN.items() for f in [k] + v}
reqpref = norm(by['required'] + by['preferred']).lower()
for t in [t for t in auto if re.search(r'\b(to|ai to)\b$|^(to|ai to)\b', t)]: auto.pop(t)
for t, c in auto.most_common():   # repeated phrases anywhere, or any multi-word phrase in required/preferred
    if t in known: continue
    if c >= 2 or (len(t.split()) > 1 and t in reqpref and t in caps): SYN.setdefault(t, [])
def has(term, t):
    for f in [term] + SYN.get(term, []):
        if re.search(r'(?<![\w])' + re.escape(f) + r'(?![\w])', t, re.I): return f
strip_urls = lambda t: re.sub(r'(https?://|www\.)\S+|\S+@\S+|\b[\w-]+\.(com|org|io|net|dev|app)\S*', ' ', t)   # URLs/emails must not count as skills
res = norm(strip_urls(text(a.resume))); master = norm(strip_urls(text(a.master))) if a.master else ''
rows = []
for term in SYN:
    where = [s for s in ('required', 'preferred', 'duties', 'other') if has(term, norm(by[s]))]
    if not where: continue
    hit = has(term, res); mh = has(term, master) if master else None
    rows.append((where[0], term, auto.get(term, 0), hit or '', 'PRESENT' if hit else ('ADD (true: in master)' if mh else 'GAP')))
order = {'required': 0, 'preferred': 1, 'duties': 2, 'other': 3}
rows.sort(key=lambda r: (order[r[0]], r[4] == 'PRESENT', -r[2]))
print(f"{'section':9} {'term':38} {'n':>2}  {'resume form':22} status")
for r in rows: print(f"{r[0]:9} {r[1][:38]:38} {r[2]:>2}  {r[3][:22]:22} {r[4]}")
req = [r for r in rows if r[0] == 'required']; p = lambda rs: sum(r[4] == 'PRESENT' for r in rs)
print(f"\nrequired coverage {p(req)}/{len(req)}   all {p(rows)}/{len(rows)}   (keyword coverage only - not a hiring score)")
if a.title:
    head = ' '.join(res.split()[:25]).lower()
    print('posting title:', 'in header' if a.title.lower() in head else ('in body only' if a.title.lower() in res.lower() else 'ABSENT'), '->', a.title)
```

## tailor_guard.py
```python
#!/usr/bin/env python3
"""Truthfulness guard: diff a tailored JSON Resume against the master. Exit 1 on any finding.
usage: tailor_guard.py master.json tailored.json
Flags: changed identity (basics minus summary/label), new employers/schools, changed titles or dates,
numbers that appear nowhere in the master, and skill keywords absent from the master."""
import json, re, sys
m, t = (json.load(open(p)) for p in sys.argv[1:3]); out = []
def flat(o):
    if isinstance(o, dict): return ' '.join(flat(v) for v in o.values())
    if isinstance(o, list): return ' '.join(flat(v) for v in o)
    return str(o) if o is not None else ''
mb = {k: v for k, v in m.get('basics', {}).items() if k not in ('summary', 'label')}
tb = {k: v for k, v in t.get('basics', {}).items() if k not in ('summary', 'label')}
if mb != tb: out.append(f'identity/contact changed: {sorted(k for k in set(mb) | set(tb) if mb.get(k) != tb.get(k))}')
for sec, keyf in (('work', 'name'), ('education', 'institution'), ('volunteer', 'organization')):
    mi = {(x.get(keyf) or '').lower(): x for x in m.get(sec, [])}
    for x in t.get(sec, []):
        k = (x.get(keyf) or '').lower()
        if k not in mi: out.append(f'{sec}: NEW entry "{x.get(keyf)}" not in master'); continue
        for f in ('position', 'startDate', 'endDate', 'studyType', 'area'):
            if x.get(f) != mi[k].get(f): out.append(f'{sec} "{x.get(keyf)}": {f} {mi[k].get(f)!r} -> {x.get(f)!r}')
num = lambda s: set(re.findall(r'\d+(?:[.,]\d+)?%?', s))
mt = flat(m)
for n in sorted(num(flat({k: v for k, v in t.items() if k != 'basics'})) - num(mt)): out.append(f'number "{n}" not in master (invented metric?)')
mk = {k.lower() for s in m.get('skills', []) for k in s.get('keywords', [])}
for s in t.get('skills', []):
    for k in s.get('keywords', []):
        if k.lower() not in mk and k.lower() not in mt.lower(): out.append(f'skill "{k}" not in master')
print('\n'.join(out) or 'OK: no new employers, titles, dates, numbers, or skills')
sys.exit(1 if out else 0)
```

## Gotchas found by running
- **URLs count as skills** unless you strip them. A portfolio URL containing "portfolio" satisfied a "portfolio" requirement. The script removes URLs and emails from both resume and master.
- **Heading lines pollute the term list.** "Role Summary" was mined as a required phrase until heading-like lines (short, no punctuation) were excluded.
- **Synonyms hide gaps.** `wcag` counted as `accessibility`, which is fair for a person but maybe not for a keyword search. If the posting says "accessible design", say it once if true.
- **Raw versus layout extraction differ.** A JSON Resume theme (stackoverflow) produced in-order text with `-layout`, but raw `pdftotext` put both jobs' bullets after both job headers. Some parsers read like the raw mode, so check both.
- The guard flags product numbers ("Rise 360") as possible invented metrics. That's a false positive, but read it rather than suppress it.
- A posting title missing from the resume header is normal. Add it only if it's honestly the candidate's title or target ("Instructional Designer, targeting Learning Experience Design").

## Checks before done
- [ ] Knockouts checked and reported before any rewriting.
- [ ] The gap check ran on the **final PDF's extracted text**, both raw and `-layout`, with reading order verified.
- [ ] Every GAP resolved by asking or omitting, not by inventing. Every ADD came from the master.
- [ ] `tailor_guard.py` exit 0, or each finding explained and approved by the candidate.
- [ ] Coverage reported as "keyword coverage", never as a hiring probability.
- [ ] File name, version, and date logged for this application.
