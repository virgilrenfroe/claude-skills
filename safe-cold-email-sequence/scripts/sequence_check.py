#!/usr/bin/env python3
"""Plan the next cold-email sends safely. DRY RUN ONLY: this script never sends email.

  python3 sequence_check.py sequence-state.json [--now ISO_TIME] [--dry-run] [--log send-log.csv] [--replies replies.json]

It reads the state file (see reference.md), applies:
  - suppression list and stopped statuses (replied, opted_out, bounced, finished)
  - reply and opt-out flags, plus an optional replies file: {"replied": [emails], "opted_out": [emails]}
  - weekday only, and the sending window in each recipient's time zone
  - follow-up gaps in business days
  - daily caps: total sends (default 8) and first touches (default 4), counting sends already made today
and prints a plan: PLANNED or SKIPPED with the reason for every contact. With --log it appends the plan
to the send log. It never changes contact states and never sends.
"""
import argparse, csv, json, sys
from datetime import datetime, timedelta, date
from zoneinfo import ZoneInfo

DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

def business_days_between(d1, d2):
    n, d = 0, d1
    while d < d2:
        d += timedelta(days=1)
        if d.weekday() < 5:
            n += 1
    return n

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("state")
    ap.add_argument("--now", help="ISO time to plan for (default: now)")
    ap.add_argument("--dry-run", action="store_true", default=True, help="always on; the script cannot send")
    ap.add_argument("--log", help="append the plan to this CSV send log")
    ap.add_argument("--replies", help="JSON with fresh reply/opt-out check results")
    a = ap.parse_args()

    st = json.load(open(a.state))
    s = st.get("settings", {})
    cap_total = int(s.get("daily_cap_total", 8))
    cap_first = int(s.get("daily_cap_first_touch", 4))
    send_days = s.get("send_days", DAYS[:5])
    w0, w1 = s.get("window_local", ["09:00", "16:00"])
    gaps = s.get("followup_gap_business_days", [4, 7])
    now = datetime.fromisoformat(a.now) if a.now else datetime.now().astimezone()
    if now.tzinfo is None:
        sys.exit("--now must include a UTC offset, e.g. 2026-12-17T10:00:00-05:00")

    fresh = json.load(open(a.replies)) if a.replies else {}
    replied = {e.lower() for e in fresh.get("replied", [])}
    opted = {e.lower() for e in fresh.get("opted_out", [])}
    suppression = {e.lower() for e in st.get("suppression", [])}

    sender_today = now.date().isoformat()
    sent_today = [x for x in st.get("sent_today", []) if str(x.get("time", "")).startswith(sender_today)]
    total_used = len(sent_today)
    first_used = sum(1 for x in sent_today if int(x.get("step", 0)) == 1)

    plan = []
    for c in st.get("contacts", []):
        email = c["email"].lower()
        step = int(c.get("step", 0))
        nxt = min(step + 1, 3)
        reason = None
        if email in suppression or c.get("opted_out") or email in opted:
            reason = "opted out / suppressed"
        elif c.get("replied") or email in replied:
            reason = "reply found - sequence stopped"
        elif c.get("status", "active") != "active":
            reason = "status " + c.get("status")
        elif step >= 3:
            reason = "sequence finished (3 of 3 sent)"
        else:
            tz = ZoneInfo(c.get("tz") or "UTC")
            local = now.astimezone(tz)
            if DAYS[local.weekday()] not in send_days:
                reason = "not a sending day (" + DAYS[local.weekday()] + ", recipient time)"
            elif not (w0 <= local.strftime("%H:%M") < w1):
                reason = "outside sending window " + w0 + "-" + w1 + " (recipient local " + local.strftime("%a %H:%M") + ")"
            elif step > 0:
                if not c.get("last_sent"):
                    reason = "last_sent missing"
                else:
                    last = datetime.fromisoformat(c["last_sent"]).astimezone(tz).date()
                    need = gaps[step - 1] if step - 1 < len(gaps) else gaps[-1]
                    have = business_days_between(last, local.date())
                    if have < need:
                        reason = f"follow-up not due ({have}/{need} business days)"
        if reason is None:
            if total_used >= cap_total:
                reason = f"daily cap reached ({cap_total} total)"
            elif nxt == 1 and first_used >= cap_first:
                reason = f"first-touch cap reached ({cap_first})"
        if reason is None:
            total_used += 1
            if nxt == 1:
                first_used += 1
            plan.append((c, nxt, "planned", "step " + str(nxt) + " due"))
        else:
            plan.append((c, nxt, "skipped", reason))

    print(f"DRY RUN for {now.isoformat()} - nothing is sent")
    print(f"caps: total {cap_total}, first touches {cap_first}; already sent today: {len(sent_today)}")
    for c, nxt, action, reason in plan:
        print(f"{action.upper():8} {c['id']:6} {c['email']:40} step {nxt}  {reason}")
    planned = [p for p in plan if p[2] == "planned"]
    print(f"planned {len(planned)} (first touches {sum(1 for p in planned if p[1] == 1)}), skipped {len(plan) - len(planned)}")

    if a.log:
        new = False
        try:
            open(a.log).close()
        except FileNotFoundError:
            new = True
        with open(a.log, "a", newline="") as f:
            w = csv.writer(f)
            if new:
                w.writerow(["time", "contact_id", "email", "step", "action", "reason", "mode"])
            for c, nxt, action, reason in plan:
                w.writerow([now.isoformat(), c["id"], c["email"], nxt, action, reason, "dry-run"])
    return 0

if __name__ == "__main__":
    sys.exit(main())
