---
name: safe-cold-email-sequence
description: "Use when planning or running a small-business cold-email sequence that must stay compliant and low-volume — hard daily caps, reply checks before every send, stop on any reply or opt-out, weekday sending windows, a clear opt-out line and physical address (CAN-SPAM), honest click-tracking disclosure, sending from your own domain, warm-up and dry-run first, and a send log."
---
# Safe cold-email sequence for small businesses

Cold email can be legal and useful, but one careless send can burn a domain or break the law. This skill keeps the volume small, stops the moment someone replies or opts out, and never sends anything a person has not approved.

## Hard rules
- **A person approves and sends.** The agent prepares drafts, runs checks and dry runs, and writes the log. It does not send on its own.
- **Daily caps:** at most **8 sends per day** in total, including follow-ups, and at most **4 first touches per day**. Count anything already sent today.
- **Check for replies before every send.** Look in the inbox and the thread for a reply from that contact or their domain. If there is any reply, stop the sequence for that contact.
- **Stop on any reply or opt-out.** An opt-out ("stop", "unsubscribe", "remove me", "not interested") also adds the address to the suppression list, permanently. Opt-outs must be honored within 10 business days (CAN-SPAM); do it the same day.
- **Weekday sending windows only:** Monday-Friday, within business hours in the recipient's time zone (for example 9:00-16:00). No weekends, no holidays.
- **Every email has:** a clear opt-out line ("If you'd rather not hear from me, reply 'stop' and I won't email again."), a valid physical postal address, a truthful subject line and From name, and honest identification as a solicitation where required.
- **Click tracking disclosed honestly.** Prefer no tracking. If link tracking is on, say so in a short line, and never disguise links.
- **Send from your own domain** with SPF, DKIM and DMARC set up. Do not use a shared or free inbox whose terms ban unsolicited or cold outreach.
- **Warm up first.** A new domain or mailbox starts with a few normal emails a day for 2-4 weeks before any cold sends.
- **Dry-run first.** Every batch is planned in dry-run mode and reviewed before real sends.
- **Send log.** Every planned, sent, skipped and stopped message is logged with time, contact, step and reason.

## Sequence
| Step | When | Content |
| --- | --- | --- |
| 1. First touch | day 0 | Short, specific to their business, one clear question, opt-out line, postal address |
| 2. Follow-up | 4-5 business days later, only if no reply | Brief, adds one useful detail, same opt-out line |
| 3. Last note | 7-10 business days after step 2, only if no reply | Polite close, says it is the last email, same opt-out line |
Stop after step 3. Never restart a finished or stopped sequence.

## State file
See `reference.md` for the state-file design (`sequence-state.json`) and the send log format.

## Steps
1. **Set up.** Own domain authenticated; warm-up done; postal address and opt-out line ready; suppression list loaded.
2. **Load contacts** into the state file: business name, address, time zone, source of the address (public business listing, their website). Only business contacts, only public business addresses.
3. **Dry run.**
   ```bash
   python3 scripts/sequence_check.py sequence-state.json --now 2026-12-17T10:00:00-05:00 --dry-run
   ```
   It applies caps, weekday window, reply/opt-out stops, suppression and step timing, and prints what would be sent and what is skipped, with reasons. Nothing is sent.
4. **Review** the dry-run plan and the drafts.
5. **Before each real send**, re-check replies for that contact, then send only what the plan allows, within caps.
6. **Log** each send or skip in `send-log.csv`, and update the state file.
7. **Daily**, check for replies and opt-outs and update states before planning the next day.

## Checks before done
- [ ] Dry run completed and reviewed; no real send without approval.
- [ ] Day's sends at most 8 total and at most 4 first touches.
- [ ] Replies checked before each send; any reply or opt-out stopped the sequence.
- [ ] Opt-outs added to suppression the same day.
- [ ] Only weekdays, inside the sending window in the recipient's time zone.
- [ ] Every draft has the opt-out line and physical postal address.
- [ ] Sent from own authenticated domain; tracking off or disclosed.
- [ ] Send log written for every planned, sent, skipped and stopped message.
