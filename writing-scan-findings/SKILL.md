---
name: writing-scan-findings
description: Turns a batch of scanned signals (job postings, competitor launches, local leads, program alerts, trend items) into one dated, evidence-first finding a reader can skim on a phone. Use when someone says "write this week's findings", "weekly scan", "run the digest", "lead signals", "job board sweep", "competitor watch", or asks for a recurring intelligence report where every item must be dated, counted and sourced.
---

# Writing scan findings

## When to use

- A recurring scan (daily or weekly, any lane) has finished and its raw results must become one report.
- Someone asks for "this week's findings", a job-board sweep, a competitor-watch digest, a lead-signal report, or a program/alert roundup.
- A scan result is going to a reader who will only skim the lead paragraph on a phone.

## Inputs

Ask for these; use the default when the person does not care.

- Lane and window: e.g. "remote jobs, postings 10-13 Dec" (default: last 7 days ending today, written as dates).
- Raw items with a source URL and a publish date (default: keep only items whose date falls inside the window; list undated ones separately or drop them).
- Count rule: how many items the report must carry (default: five).
- Format: phone-skim report, chat status line, or archive file (default: phone-skim report).
- Action flag: does any item propose an outreach message, application or purchase (default: drafts only, never sent, never signed in anywhere).

## Steps

1. Fix the window as dates and put the lane and window in the title: "<Lane> - Week of <date>" or "<Lane> - <n> Dec <year>".
2. Sort raw items newest first. Drop anything outside the window, anything with no working source, and anything you cannot date.
3. Write one line per item in this order: what happened, the concrete detail (role, price, hiring signal, launch, deadline), the date, the source. No adjective the source does not support.
4. Group items only when they share a real pattern, and name the pattern in the group's first line ("three launches this week, none with published pricing").
5. Write the lead paragraph: item count, lanes covered, the single most actionable item, and one caveat naming what the scan could not confirm. Two to four sentences.
6. Label every proposed action DRAFT ONLY and name who approves it. Nothing is sent from this run.
7. Deduplicate against the previous finding in the same lane: an item that repeats gets "still open since <date>", not a fresh claim.
8. Run the quality check below before handing anything back.

## Quality check

- Title carries lane and window; every date in the body sits inside that window.
- The count in the lead equals the number of item lines in the body. Fix by cutting items, never by editing the count.
- Every item names a source a reader can open.
- Numbers beat adjectives: no "major", "significant", "exciting" without a figure behind it.
- Nothing was sent, submitted or purchased; proposed messages are marked draft with an approver.
- No contact detail that the source did not publish.
- A failed check means fix or drop that item; do not soften the check.

## Output

One finding: title line, lead paragraph, numbered item lines with dates and sources, and a closing line of open threads for the next scan window. If a chat version is wanted, add a short numbered status list with one run id per item and one open question per item.

Skeleton: `templates/finding.md`. Rules, variants and worked examples: `reference.md`.
