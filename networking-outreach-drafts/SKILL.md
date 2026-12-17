---
name: networking-outreach-drafts
description: "Use when a job seeker needs a message to a person — informational ask, referral request, recruiter reply, post-application follow-up, interview thank-you, status check, or withdrawal — to write it as a DRAFT ONLY from the candidate's real facts, lint it for length, stock phrases, multiple asks, and invented names or numbers, and hand it back for the person to send."
---
# Networking and outreach drafts (DRAFT ONLY, never send)

Studied: reactive-resume `job-application-manager` §5 Messages (https://github.com/reactive-resume/reactive-resume — message types, timings, word and character limits, lint list, the forwardable referral blurb, the rule against naming referrers without consent), appacademy/job-search-guide (https://github.com/appacademy/job-search-guide — networking weeks, read only), yangshun/tech-interview-handbook (https://github.com/yangshun/tech-interview-handbook — `negotiation-rules.md` "keep the door open", "get everything in writing"), and common job-search and LinkedIn outreach guidance (connection notes and recruiter messages need explicit user approval of the exact text). `outreach_lint.py` was run on a bad and a good sample draft.

Licenses (live): Reactive Resume MIT, tech-interview-handbook MIT, appacademy guide has no license (ideas only). The lint script is original.

## Hard rules
- **Never send, post, connect, InMail, or email.** Output is a labeled draft. A person reviews the exact text and sends it. Log "sent" only when they say so.
- Use only true facts: no invented mutual contacts, metrics, "loved your talk", or referrers who haven't agreed.
- Don't search the web for the *recipient's* private details. Public role and company information only.

## Message types (timing, shape, length)
| Type | When | Shape | Limit |
|---|---|---|---|
| Informational | any time | connection → why them, specifically → who you are in 1 line → a 15–20 min ask → an easy out | ≤100 words; LinkedIn note ≤200 chars (free account, 2026) |
| Referral ask | after some rapport | role + link or req ID → one true fit point → the ask → a 30–50-word third-person blurb they can forward → an easy no | ≤150 words |
| Post-application follow-up | 7–10 business days, named person | date applied → one new true fact → one question | ≤120 |
| Thank-you | within 24 h, one per interviewer | thanks → a callback to something *they* said → optional correction → interest | 75–150 |
| Status check | their date + 2 business days | cite their date → still interested → offer anything useful | ≤80 |
| Withdrawal | as soon as decided | withdrawing → optional brief reason → thanks to named people | ≤80 |

## Steps
1. Collect the trigger, recipient (name, role, how strong the tie is), channel, and the facts file (resume text plus the candidate's notes on this person or company). If there's no specific true detail, ask for one or write without it.
2. Draft to the shape above with one yes/no ask. Mirror the recipient's register, one notch more formal on first contact.
3. `python3 outreach_lint.py draft.txt --kind cold|connect|followup|thanks|referral --facts facts.txt`, then rewrite until it's clean or every flag is explained.
4. Offer at most two variants (shorter, warmer). Label it: `DRAFT, not sent. Recipient: … Channel: …`
5. After the person confirms sending, record `last_touch` and the next follow-up in the tracker.

## outreach_lint.py
```python
#!/usr/bin/env python3
"""Lint an outreach DRAFT before a human sends it. Never sends anything.
usage: outreach_lint.py draft.txt --kind cold|connect|followup|thanks|referral [--facts facts.txt]
facts.txt = the candidate's own material (resume text, notes). Any number or capitalized name in the draft
that is not in facts.txt is flagged as possibly invented."""
import re, sys
t = open(sys.argv[1]).read().strip(); kind = sys.argv[sys.argv.index('--kind') + 1]
facts = open(sys.argv[sys.argv.index('--facts') + 1]).read() if '--facts' in sys.argv else ''
LIMIT = {'cold': ('words', 100), 'connect': ('chars', 200), 'followup': ('words', 120), 'thanks': ('words', 150), 'referral': ('words', 150)}[kind]
n = len(t) if LIMIT[0] == 'chars' else len(t.split()); out = []
if n > LIMIT[1]: out.append(f'too long: {n} {LIMIT[0]} > {LIMIT[1]}')
STOCK = ['hope this (email |message )?finds you', 'came across your profile', 'pick your brain', 'synergy', 'results-driven', 'passionate about',
         'i am writing to', 'to whom it may concern', 'dear sir or madam', 'any updates\\?', 'circle back', 'touch base', 'quick call', 'rockstar|ninja|guru']
out += [f'stock phrase: "{m.group(0)}"' for p in STOCK for m in [re.search(p, t, re.I)] if m]
q = t.count('?')
if q > 1: out.append(f'{q} questions - keep one ask')
if q == 0 and kind in ('cold', 'referral', 'followup'): out.append('no question - end with one clear yes/no ask')
if facts:
    for num in set(re.findall(r'\d[\d,.]*%?(?![\d-]*\s*-?(?:min|minute|hour|day|week)s?\b)', t)) - set(re.findall(r'\d[\d,.]*%?', facts)): out.append(f'number "{num}" not in facts')
    for name in set(re.findall(r'\b[A-Z][a-z]+(?: [A-Z][a-z]+)+\b', re.sub(r'\b(Hi|Hello|Dear|Thanks|Thank you|Best|Cheers)\b', '', t))):
        if name.lower() not in facts.lower(): out.append(f'name "{name}" not in facts - check it is real and allowed')
if re.search(r'\{|\}|\[(name|company|role)\]|TODO|XX', t): out.append('unfilled placeholder')
print(f'{kind}: {n} {LIMIT[0]} (limit {LIMIT[1]})'); print('\n'.join(out) or 'clean'); print('DRAFT ONLY - a person reviews and sends it.')
sys.exit(1 if out else 0)
```

## Gotchas found by running
- The first version flagged "Hi Dana" as an unknown name and "15-minute" as an invented number. Greetings are now stripped, and durations are ignored.
- A 42-word message was still **227 characters**, over the 200-character LinkedIn connection-note limit. Check the right unit per channel.
- The name check is case-sensitive two-word capitalized phrases only. Single-word names and company names slip through, so read the draft for them too.
- Batch sameness isn't linted. Notes to several people at one company must not share most sentences, so diff them by eye.

## Checks before done
- [ ] Lint clean, or each flag explained. The word or character count is printed for the channel.
- [ ] Exactly one ask. No invented names, numbers, or shared history. Any referrer named has agreed.
- [ ] Clearly labeled as a draft with recipient and channel. Nothing sent by the agent.
- [ ] Follow-up date proposed for the tracker.
