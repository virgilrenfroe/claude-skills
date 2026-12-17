---
name: scoring-ideas-with-a-verdict
description: Scores one proposed idea, bridge, pitch or build against a fixed 100-point rubric and returns a tier label, the test that was actually run, a one-line reason and a handoff decision. Use when someone says "assess this", "give me a verdict", "is this worth building", "score this idea", "tier this", or when a review has to end in a number plus a clear go/no-go on handing it forward.
---

# Scoring ideas with a verdict

## When to use

- A queue of proposed ideas, bridges or pitches each needs the same judgement and a comparable number.
- Someone asks "is this worth building?", "assess this", "tier it", or "should this go to the explainer/build stage".
- A review must end with a decision another person or agent can act on, not a paragraph of opinion.

## Inputs

Ask for these; default when the person has no preference.

- The claim in one sentence, in the proposer's own words.
- What was actually checked: a test, a measurement, a reading of sources, a working prototype (default: state plainly that only a source reading was done).
- The rubric criteria if the team has its own (default: the four below).
- Downstream stage the verdict feeds (default: build / explainer / archive).

## Steps

1. Restate the claim as one testable sentence. If it cannot be tested, stop and say what would make it testable.
2. State the evidence actually produced, with numbers: what was run, what it returned, what was assumed. Never claim a test you did not run.
3. Score four criteria, 25 points each, and show the sub-score arithmetic:
   - Novelty: how far it is from what the team already has (see the skill catalog or the existing library).
   - Evidence: does the result hold up, and would it hold if a stranger repeated it.
   - Buildability: cost, tools, time to a runnable version.
   - Payoff: who uses it and what it saves or earns.
4. Total to 100 and read the band: 75+ strong, 55-74 useful, 40-54 niche tool, below 40 drop (bands and wording in `reference.md`).
5. Write the reason as one sentence that names the binding constraint, e.g. "the mapping is exact, so it is a nice teaching toy with no new work in it".
6. Make the handoff decision explicit and machine-readable: `handoff: build` | `handoff: explainer` | `handoff: archive`, plus a one-paragraph brief the next stage can consume.
7. List open risks: what would flip the score, and the cheapest check that would settle it.

## Quality check

- The claim, the evidence and the score agree: no 80 built on an unrun test.
- Sub-scores add to the stated total. Fix arithmetic, never the band.
- The reason sentence names a cause, not a feeling; no "promising", "interesting", "weak" alone.
- The handoff field is one of the allowed values and matches the band.
- A score under 55 includes at least one cheap check that could raise it.
- Nothing was published, sent or merged from this run.

## Output

One verdict block: claim, evidence run, sub-scores, total, band, one-line reason, handoff, next-stage brief, open risks. Skeleton: `templates/verdict.md`. Bands and worked examples: `reference.md`.
