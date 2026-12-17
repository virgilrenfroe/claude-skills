---
name: application-tracker
description: Use when someone is applying to more than a handful of jobs and needs one tracker — a plain CSV (opens in Google Sheets or Excel) with a fixed schema, one stage per row, real dates, the exact resume version sent, business-day follow-up dates, a due/stale report, and honest counts instead of percentages on small numbers.
---
# Application tracker (CSV/Sheet schema and follow-up dates)

Studied: Gsync/jobsync (https://github.com/Gsync/jobsync — `prisma/schema.prisma` Job model: `appliedDate`, `dueDate`, `statusId`, resume and cover-letter links, `JobSource`, stages; statuses Draft, Applied, Interview, Offer, Offer Accepted, Offer Declined, Rejected, Expired, Archived, Withdrawn), reactive-resume `job-application-manager` (https://github.com/reactive-resume/reactive-resume — real dates, one stage, keep closed rows as the denominator, counts below 30, follow-up timings), and common job-search tracking practice. Also reviewed past read-only application packets. What worked there: one folder per posting with a short notes file holding the status word (HOLD, READY, FILED), the first-party ATS URL next to the syndicated board URL, the requisition number, the posted pay, the location truth, and the tools the candidate must not claim. `tracker.py` below was run end to end, including a duplicate and a formula-injection test.

Licenses (live): JobSync MIT, Reactive Resume MIT. The script is original and stdlib only.

## Schema (one row per opportunity)
`id, company, title, location, remote, pay_posted, source, url_first_party, url_seen, req_id, tier, stage, date_added, date_applied, resume_version, cover_letter, contact, last_touch, next_action, follow_up, deadline, close_reason, notes`

Stages: `saved → drafting → applied → screen → interview → final → offer → accepted | closed`. Close with a reason (`rejected`, `no-response`, `withdrew`, `expired`, `declined-offer`, `accepted-other`). **Never delete applied rows.** They're the denominator.

## Steps
1. `python3 tracker.py init applications.csv`. Keep a 5-line search brief (targets, locations, floor, dealbreakers, hours per week) at the top of a sibling `brief.md`.
2. Add from a posting: `python3 tracker.py add applications.csv company=Acme "title=Instructional Designer" location=US remote=yes source=himalayas tier=B url_first_party=… url_seen=…`. A matching company+title+location is refused as a duplicate. Update that row instead.
3. When the candidate says they applied, set `stage=applied`, the **real** `date_applied`, and `resume_version` (the exact file name sent). `follow_up` defaults to 7 business days later.
4. Each session, run `python3 tracker.py due applications.csv` for overdue follow-ups, offer or task deadlines within 3 days, and applications stale for 30+ days (one status check, then close as no-response).
5. Follow-up rhythm (draft only; a person sends): a post-application note at 7–10 business days, to a named person only. A thank-you within 24 h of each round. A status check at their stated date + 2 business days. Log `last_touch` only after the user confirms it was sent.
6. Weekly: `python3 tracker.py stats applications.csv` for counts by stage and by source. With fewer than 30 rows, compare counts, not rates.
7. Google Sheets: File → Import → Upload `applications.csv` (replace sheet) or open in Excel. Keep the CSV as the source of truth if agents edit it.

## tracker.py
```python
#!/usr/bin/env python3
"""Application tracker on a plain CSV (opens in Sheets/Excel). Commands:
  tracker.py init FILE                      create with header
  tracker.py add FILE key=value ...         append (dedupes on company+title+location; date_added=today)
  tracker.py due FILE [YYYY-MM-DD]          follow-ups due/overdue, stale applications, offer deadlines
  tracker.py stats FILE                     counts by stage and source (no % below 30 rows)"""
import csv, sys, datetime as dt, collections, os
COLS = ['id', 'company', 'title', 'location', 'remote', 'pay_posted', 'source', 'url_first_party', 'url_seen', 'req_id', 'tier', 'stage',
        'date_added', 'date_applied', 'resume_version', 'cover_letter', 'contact', 'last_touch', 'next_action', 'follow_up', 'deadline', 'close_reason', 'notes']
STAGES = ['saved', 'drafting', 'applied', 'screen', 'interview', 'final', 'offer', 'accepted', 'closed']
def bd(d, n):   # add n business days
    while n: d += dt.timedelta(1); n -= d.weekday() < 5
    return d
def load(f): return list(csv.DictReader(open(f, newline='')))
def save(f, rows):
    tmp = f + '.tmp'
    with open(tmp, 'w', newline='') as h: w = csv.DictWriter(h, COLS); w.writeheader(); w.writerows([{k: ("'" + v if isinstance(v, str) and v[:1] and v[0] in '=+-@' else v) for k, v in r.items()} for r in rows])   # no formula injection in Sheets/Excel
    os.replace(tmp, f)
cmd, f = sys.argv[1], sys.argv[2]; today = dt.date.fromisoformat(sys.argv[3]) if cmd == 'due' and len(sys.argv) > 3 else dt.date.today()
if cmd == 'init': save(f, []); print('created', f)
elif cmd == 'add':
    rows = load(f); new = dict(a.split('=', 1) for a in sys.argv[3:]); new.setdefault('stage', 'saved'); new.setdefault('date_added', today.isoformat())
    assert new['stage'] in STAGES, f"stage must be one of {STAGES}"
    k = lambda r: (r['company'].strip().lower(), r['title'].strip().lower(), r.get('location', '').strip().lower())
    if any(k(r) == k(new) for r in rows): sys.exit(f"duplicate: {new['company']} / {new['title']} already tracked - update that row instead")
    if new['stage'] == 'applied' and not new.get('follow_up'):
        new['follow_up'] = bd(dt.date.fromisoformat(new.get('date_applied') or today.isoformat()), 7).isoformat()
    new['id'] = str(max([int(r['id']) for r in rows] + [0]) + 1); rows.append({c: new.get(c, '') for c in COLS}); save(f, rows); print('added', new['id'], new['company'], new['title'], 'follow_up', new.get('follow_up', ''))
elif cmd == 'due':
    for r in load(f):
        if r['stage'] in ('closed', 'accepted'): continue
        fu, dl, ap = (dt.date.fromisoformat(r[c]) if r[c] else None for c in ('follow_up', 'deadline', 'date_applied'))
        if fu and fu <= today: print(f"FOLLOW-UP {'overdue' if fu < today else 'today'} {r['follow_up']}  #{r['id']} {r['company']} / {r['title']}: {r['next_action'] or 'decide next step'}")
        if dl and dl <= today + dt.timedelta(3): print(f"DEADLINE {r['deadline']}  #{r['id']} {r['company']} / {r['title']} ({r['stage']})")
        if r['stage'] == 'applied' and ap and (today - ap).days >= 30: print(f"STALE {(today - ap).days}d since applied  #{r['id']} {r['company']} -> close as no-response or one status check")
elif cmd == 'stats':
    rows = load(f); n = len(rows); s = collections.Counter(r['stage'] for r in rows); src = collections.Counter(r['source'] for r in rows if r['date_applied'])
    print('rows', n, dict(s)); print('applied by source', dict(src))
    if n < 30: print('(under 30 rows: read counts, not rates)')
```

## Gotchas found by running
- **Formula injection.** A pasted title beginning with `=` (e.g. `=HYPERLINK(...)`) becomes a live formula in Sheets or Excel. `save()` prefixes `'` on cells starting with `= + - @`. Phone numbers like `+1…` get the prefix too, which is intended.
- Dedupe is case-insensitive on company, title, and location ("rivian" vs "Rivian" was caught). Different locations for the same title are separate rows on purpose.
- Writes go to a temp file and then `os.replace`, so a crash can't leave a half-written CSV. Sheets edits made by hand while an agent edits the CSV will be overwritten, so pick one source of truth.
- Dates are ISO `YYYY-MM-DD`, which Sheets parses as dates. Don't write "Nov 3" (locale-dependent).
- Business-day math ignores holidays. Nudge a follow-up that lands on a holiday.

## Checks before done
- [ ] One row per opportunity, a stage from the list, real dates (not the day you were told).
- [ ] `resume_version` and cover letter recorded for every applied row.
- [ ] `due` run, and every overdue item has a next action or a close reason.
- [ ] No rows deleted after applying. Closed rows have reasons.
- [ ] Nothing marked sent or applied until the user confirmed it.
