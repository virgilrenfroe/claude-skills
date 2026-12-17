---
name: agent-ship-first-checklist
description: "Use before an AI agent calls a build, fix, release, or automation 'done', or before trusting an agent or routine with real work: checks the plan and tests-first order, the harness (space), loops (time) and graph (route), the lethal trifecta, and cost."
---
# Agent ship-first checklist

Run this before saying "done" on agent-built work, and before letting an agent or routine run unattended. Report each box as PASS, FAIL or N/A with one line of evidence. If several boxes FAIL, a stronger model will not fix it; fix the system first.

## 1. Done is defined by something the agent does not own
- [ ] The task has a written "done when" list made before the work, by the requester or the planner, not the worker.
- [ ] Done means the REAL result was checked where users see it (test account, staging, live read-only check), not only that tests passed. Green tests with the original problem still present is a FAIL.
- [ ] Each done-when item maps to a test or a check; name any item with no check.
- [ ] **Plan before code.** Any non-trivial change (new behavior, import or save, money, roles, or anything that can leave data wrong while the screen looks fine) has a short plain-English plan in a file before coding: the goal, the done-when checks, the files likely to change, and a **Review Focus** list of 3-5 ways a real user could be misled that no check covers yet. When the work saves or imports data, one line must cover "the screen says it worked, but the stored result is wrong." Each Review Focus line names its check. The requester approves the plan before coding starts. Typo or copy fixes and approved spikes are exempt. Keep it to a page; no full code.
- [ ] **Tests first.** For new behavior or a bug fix, write the test or read-back check first, run it, and see it fail for the right reason; then write the minimum code; then re-run. Name in one line the break the test catches. For saves and imports the test reads the stored records back and checks values, counts and money in cents; a visible "Saved" or "saved N" message does not count. Exceptions (throwaway spikes, generated files, pure config) are noted in the plan.
- [ ] **Fresh evidence.** A pass claim needs a run in this turn (command output or a data read-back), not an earlier run or "it should pass now." When the work saves, imports or posts, "where users see it" includes reading the data back, not only the success message (see `upload-bug-bash-with-test-records`).

## 2. Harness (the space the agent works in)
- [ ] The agent can run the app and check its own work end to end.
- [ ] Decisions and progress live in a file or task record, not only in the chat.
- [ ] Tool output is short and searchable; logs are readable in five minutes.
- [ ] Destructive actions (delete, deploy, send, pay, data writes) are blocked or gated by the system, not by a sentence in the prompt.
- [ ] Secrets are unreadable to the agent and redacted in output.

## 3. Loops (the time it keeps trying)
- [ ] A verify step the worker cannot skip or edit.
- [ ] Feedback on failure is the exact error, not "try again".
- [ ] Debugging follows `systematic-debugging`: root cause named with evidence before any fix, one hypothesis at a time, and a stop after three failed fixes.
- [ ] Every loop has three exits: SUCCESS (done-when met), BUDGET (max tries, time or usage), STALL (no progress for N minutes or the same failure twice). Name each.
- [ ] Scheduled runs alert someone when they fail; silent failure is a FAIL.
- [ ] Changes to the agent's own rules, hooks or skills are proposed by agents and approved by a person.

## 4. Graph (the route the work follows)
- [ ] Each step or agent has one job and a clear output.
- [ ] No step waits on data it does not use.
- [ ] Parallel work has a rule for merging results.
- [ ] Side effects (sends, writes, deploys) happen once, after approvals, and can be safely retried.

## 5. Lethal trifecta
Danger = one step that has (a) private data, (b) untrusted input (uploaded files, web pages, emails, customer or public messages), and (c) the ability to send, post, push or write outward.
- [ ] List every step that has all three.
- [ ] For each, show how one leg is removed or gated: a person approves before anything goes out; the step that reads untrusted text has no send or write tools; secrets are out of reach.

## 6. Cost
- [ ] Cheap model or low effort for volume work; stronger model only for planning and review.
- [ ] A fast path for small tasks.
- [ ] Repeated failures become a rule, test or lint check so they stop costing tokens.
- [ ] Measure cost per FINISHED task (all attempts / tasks that actually passed), not per run.

## 7. After any model or tool upgrade
- [ ] Rerun the eval or test set (several runs per case).
- [ ] Remove one component at a time and keep only what still matters.

## Output
A short table: section, box, PASS/FAIL/N/A, evidence. End with the top one or two fixes to make first.
