# Reference: examples and prior-art notes

## Worked examples (illustrative)

### Analogy: capped at 30
Idea: "Traffic jams are like traffic in a computer network."
Claim attempt: cannot be written as "A ___ that ___ by ___" without inventing a device.
Screen: analogy / teaching comparison.
Score: at most 30, even if the comparison is accurate.

### Already done: fail
Idea: "Use a feedback loop from thermostats to control server cooling."
Claim: "A server cooling controller that holds rack temperature by thermostat-style feedback."
Screen: data-center cooling already uses feedback control. Fail, score 0-20, with the existing practice named.

### Candidate: needs search and test
Idea: "Borrow the self-healing of blood clotting to seal cracks in a water pipe coating."
Claim: "A pipe coating that seals small cracks by releasing stored sealant from microcapsules when a crack opens."
Screen: passes the analogy test; microcapsule self-healing coatings exist in other materials, so the search must check pipes specifically.
Test: coated pipe samples with a controlled crack, pressurized water, compare leak rate after 24 h with the same coating without microcapsules. Fails if leak rate is not lower than the baseline.
Score depends on what the search finds.

## Prior-art search tips
- Search both fields: the source field's term and the target field's term, plus synonyms (e.g. "microcapsule" and "encapsulated healing agent").
- Search patents and papers; products and datasheets also count as prior art.
- Record queries exactly so someone else can repeat them.
- A close result in a different use is not automatically a fail, but it lowers Novelty and must be discussed.

## Caps summary
| Situation | Result |
| --- | --- |
| Analogy or teaching comparison | cap 30 |
| No prior-art search | cap 40 |
| Engineers already do it | fail, 0-20 |
| Nothing qualifies | "No invention today" |
