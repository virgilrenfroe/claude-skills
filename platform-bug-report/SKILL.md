---
name: platform-bug-report
description: "Use when reporting bugs or problems to a platform's engineers in chat or Discord — write a short plain-text code block with numbered issues, each ID on its own line, one question per issue, kept under 2,000 characters or split into (1/2) and (2/2)."
---
# Short bug report for a platform's engineers

Engineers reading a chat message want to find the run, see what went wrong, and answer one clear question. Long write-ups get skimmed. Keep it short, numbered and plain.

## Rules
1. **Plain-text code block.** Put the whole report in a fenced code block so chat apps keep the line breaks and do not turn IDs into links or formatting.
2. **Numbered issues.** One issue per number, in the order they matter.
3. **IDs on their own lines.** Each run, job, request or session ID goes on its own line under its issue, so it can be copied without selecting other text.
4. **One question per issue.** End each issue with a single question. Not two joined by "and".
5. **Under 2,000 characters** including the code fence, so it fits in one Discord message. If longer, split into two messages labeled `(1/2)` and `(2/2)`, keeping each issue whole.
6. **Facts only.** What was done, what happened, what was expected. No guesses stated as causes.
7. **Nothing private.** No keys, tokens, emails, balances or personal details in the report or in pasted logs.

## Template
````markdown
```
<Platform> issues <(1/2) if split>

1. <Short title of the problem>
What happened: <one or two lines>
Expected: <one line>
ID:
<id>
Question: <one question>?

2. <Short title>
What happened: <...>
Expected: <...>
ID:
<id>
ID:
<id>
Question: <one question>?
```
````

## Steps
1. Collect the issues and their IDs. Drop duplicates; group repeats of the same problem under one number with several ID lines.
2. Write each issue in three short parts: what happened, expected, question.
3. Put it in the code block and count characters (`wc -m report.txt`, counting the fences).
4. If over 2,000, split between issues into (1/2) and (2/2). If one issue alone is too long, shorten its description, not its IDs.
5. Hand it back as a draft for a person to post. Do not post it yourself.

## Checks before done
- [ ] One fenced plain-text code block.
- [ ] Issues numbered; every ID on its own line.
- [ ] Exactly one question per issue.
- [ ] Each message under 2,000 characters, or split and labeled (1/2), (2/2).
- [ ] No keys, tokens, emails, balances or personal details.
