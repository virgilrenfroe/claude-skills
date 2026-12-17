---
name: invention-claim-scoring
description: "Use when a cross-field \"bridge\" idea (a mechanism from one field applied in another) needs judging as a possible invention — rewrite it as a claim \"A ___ that ___ by ___\", run a prior-art search, design a falsifiable test, and score it, where an analogy or teaching comparison caps at 30, no prior-art search caps at 40, and anything engineers already do is a fail; report \"No invention today\" when nothing qualifies."
---
# Score a cross-field idea as an invention claim

A bridge idea is only interesting if it could become something new that people can use. A comparison that helps explain one field with another is not an invention. This skill turns a candidate into a claim, checks it against what already exists, gives it a test that could prove it wrong, and scores it.

## Inputs
- The candidate idea, in the words it was proposed in.
- The two fields it connects, and the mechanism being carried across.
- Access to prior-art sources: patent search (for example a national patent office search or Google Patents), scholarly search, and general web search. If none is available, say so; the score is then capped at 40.

## Steps
1. **Write the claim.** Put the idea in this form:
   `A <thing> that <does what, for whom> by <mechanism carried over from the other field>`
   If the idea cannot be written this way because it only says "X is like Y", it is an analogy.
2. **Screen for the three fails.**
   - **Analogy or teaching comparison:** it explains or illustrates, but nothing new is built or done. Cap: 30.
   - **Already done:** engineers, researchers or products already use this mechanism for this purpose. Fail: score 0-20, and name the existing practice.
   - **No mechanism:** it names a benefit without saying how. Send it back for a mechanism before scoring.
3. **Search prior art.** Search the claim's key terms and their synonyms in both fields, including patent classifications for each field. Record each query, the source, and the closest results with links. Mark the closest result as: same idea / similar mechanism, different use / unrelated.
   - No search done: cap 40.
   - Closest result is the same idea: fail as already done.
4. **Design a falsifiable test.** One test that could show the claim is wrong, with the measurement, the comparison (a baseline or the current method), and the result that would count as failure. "It seems plausible" is not a test.
5. **Score out of 100.**
   | Criterion | Points | What earns them |
   | --- | --- | --- |
   | Novelty | 30 | Prior-art search done and nothing close found |
   | Mechanism | 25 | The carried-over mechanism does real work in the new setting, with a stated cause |
   | Usefulness | 20 | A named user or problem benefits in a way that can be measured |
   | Testability | 15 | A concrete falsifiable test with a baseline |
   | Buildability | 10 | Could be prototyped with available tools and materials |
   Apply the caps and fails after adding up.
6. **Decide.**
   - 70 or more, no cap hit: candidate invention. Hand on with the claim, prior-art notes and test.
   - 41-69: promising but incomplete. Say what is missing.
   - 40 or less, or a fail: not an invention.
   - If no candidate in the batch reaches "candidate invention", report exactly: **No invention today**, followed by one line per candidate saying why.
7. **Write the verdict** using `templates/claim-verdict.md`.

## Quality check
- The claim is in the form "A ___ that ___ by ___".
- Every prior-art statement has a query and a source; "no prior art found" is never written without a search.
- Caps applied: analogy at most 30, no search at most 40, already done at most 20.
- The test names a measurement, a baseline and a failing result.
- Nothing is called an invention because it is a good explanation.

## Output
One verdict per candidate: claim, fail screen, prior-art queries and closest results, falsifiable test, scores, caps applied, total, decision. If nothing qualifies: "No invention today".
