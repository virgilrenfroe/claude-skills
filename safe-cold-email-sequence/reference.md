# Reference: state file and send log

## sequence-state.json

```json
{
  "settings": {
    "daily_cap_total": 8,
    "daily_cap_first_touch": 4,
    "send_days": ["Mon", "Tue", "Wed", "Thu", "Fri"],
    "window_local": ["09:00", "16:00"],
    "followup_gap_business_days": [4, 7],
    "from_domain": "example-sender.com",
    "tracking": "off"
  },
  "suppression": ["opted.out@example-bakery.com"],
  "sent_today": [],
  "contacts": [
    {
      "id": "c001",
      "business": "Example Bakery",
      "email": "hello@example-bakery.com",
      "tz": "America/New_York",
      "source": "business website contact page",
      "step": 0,
      "status": "active",
      "last_sent": null,
      "replied": false,
      "opted_out": false,
      "history": []
    }
  ]
}
```

- `step`: 0 = nothing sent, 1 = first touch sent, 2 = follow-up sent, 3 = last note sent.
- `status`: `active`, `replied`, `opted_out`, `finished`, `bounced`. Only `active` contacts can be planned.
- `replied` and `opted_out` are updated from the reply check before planning and again before each send.
- `sent_today`: list of `{"time": ..., "id": ..., "step": ...}` for sends already made today, used to enforce caps.
- `suppression`: addresses that must never be emailed again.

## send-log.csv

```
time,contact_id,email,step,action,reason,mode
2026-12-17T10:00:00-05:00,c001,hello@example-bakery.com,1,planned,first touch due,dry-run
2026-12-17T10:00:00-05:00,c002,info@example-cycles.com,2,skipped,reply found,dry-run
```

`action`: `planned`, `sent`, `skipped`, `stopped`. `mode`: `dry-run` or `live`.

## Draft footer (required on every email)

```
If you'd rather not hear from me, reply "stop" and I won't email again.
<Business name>, <street address>, <city, state ZIP>
```

If link tracking is turned on, add: "Links in this email may record clicks."
