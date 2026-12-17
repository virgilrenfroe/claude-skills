#!/usr/bin/env python3
"""OCR-check a video (or a folder of frames) before sharing it.

  python3 ocr_check.py out.mp4 [--fps 10] [--deny banned.txt] [--allow allow.txt] [--report ocr-report.json] [--keep-frames]

Extracts frames at --fps (default 10 per second), runs tesseract on each, and flags:
  - email addresses, URLs, long key/token-like strings, key prefixes (sk-, pk_, ghp_, AKIA...)
  - dollar amounts and currency words, balance/credit amounts
  - phone numbers
  - every word or phrase listed in --deny (one per line; use it for names, business names,
    project names and anything else that must not appear). Lines starting with # are comments.
  --allow lists strings that are expected on screen (titles, labels); a hit fully inside an
  allowed string is ignored.

Exit code 0 = clean, 1 = hits found (review them; OCR misreads happen), 2 = usage/tool error.
Needs ffmpeg and tesseract.
"""
import argparse, glob, json, os, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

PATTERNS = [
    ("email", re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}")),
    ("url", re.compile(r"\b(?:https?://|www\.)\S+|\b[a-z0-9-]+\.(?:com|net|org|io|app|dev|ai)\b", re.I)),
    ("key", re.compile(r"\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{8,}|\bgh[pousr]_[A-Za-z0-9]{8,}|\bAKIA[0-9A-Z]{12,}|\bxox[abp]-|\bAIza[0-9A-Za-z_-]{20,}")),
    ("long-token", re.compile(r"\b(?=[A-Za-z0-9_-]*\d)(?=[A-Za-z0-9_-]*[A-Za-z])[A-Za-z0-9_-]{32,}\b")),
    ("money", re.compile(r"[$€£¥]\s?\d[\d,.]*|\b\d+(?:[.,]\d+)?\s?(?:USD|EUR|GBP|dollars?)\b", re.I)),
    ("balance", re.compile(r"\b(?:balance|credits?|remaining)\b\s*[:=]?\s*[$€£]?\s?\d", re.I)),
    ("phone", re.compile(r"(?:\+?\d{1,2}[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b")),
]

def read_list(p):
    if not p:
        return []
    return [l.strip() for l in open(p, encoding="utf8") if l.strip() and not l.lstrip().startswith("#")]

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input")
    ap.add_argument("--fps", type=float, default=10)
    ap.add_argument("--deny")
    ap.add_argument("--allow")
    ap.add_argument("--report")
    ap.add_argument("--keep-frames", action="store_true")
    ap.add_argument("--jobs", type=int, default=max(1, min(8, os.cpu_count() or 1)))
    a = ap.parse_args()
    for tool in ("ffmpeg", "tesseract"):
        if not shutil.which(tool):
            print("missing tool:", tool); return 2

    tmp = tempfile.mkdtemp(prefix="ocrcheck-")
    if os.path.isdir(a.input):
        frames = sorted(sum([glob.glob(os.path.join(a.input, e)) for e in ("*.png", "*.jpg", "*.jpeg")], []))
    else:
        subprocess.run(["ffmpeg", "-hide_banner", "-v", "error", "-y", "-i", a.input, "-vf", f"fps={a.fps}", os.path.join(tmp, "f_%05d.png")], check=True)
        frames = sorted(glob.glob(os.path.join(tmp, "f_*.png")))
    if not frames:
        print("no frames found"); return 2

    deny = read_list(a.deny)
    allow = [s.lower() for s in read_list(a.allow)]
    deny_res = [(w, re.compile(r"(?<!\w)" + re.escape(w) + r"(?!\w)", re.I)) for w in deny]

    def ocr(f):
        env = {**os.environ, "OMP_THREAD_LIMIT": "1"}
        t = subprocess.run(["tesseract", f, "-", "--psm", "11"], capture_output=True, text=True, env=env).stdout
        return f, t

    def allowed(text_lower, start, end):
        for s in allow:
            i = text_lower.find(s)
            while i >= 0:
                if i <= start and end <= i + len(s):
                    return True
                i = text_lower.find(s, i + 1)
        return False

    hits = []
    all_text = {}
    with ThreadPoolExecutor(a.jobs) as ex:
        for idx, (f, text) in enumerate(ex.map(ocr, frames)):
            t_sec = round(idx / a.fps, 2) if not os.path.isdir(a.input) else None
            all_text[os.path.basename(f)] = " ".join(text.split())
            low = text.lower()
            found = []
            for kind, rx in PATTERNS:
                for m in rx.finditer(text):
                    found.append((kind, m))
            for w, rx in deny_res:
                for m in rx.finditer(text):
                    found.append(("deny:" + w, m))
            for kind, m in found:
                if allowed(low, m.start(), m.end()):
                    continue
                ctx = " ".join(text[max(0, m.start() - 30): m.end() + 30].split())
                hits.append({"frame": os.path.basename(f), "time_s": t_sec, "kind": kind, "match": m.group(0), "context": ctx})

    report = {"input": a.input, "frames_checked": len(frames), "fps": a.fps, "deny_list": deny, "hits": hits, "text": all_text}
    if a.report:
        json.dump(report, open(a.report, "w"), indent=1)
    print(f"checked {len(frames)} frames at {a.fps} fps")
    if hits:
        groups = {}
        for h in hits:
            groups.setdefault((h["kind"], h["match"]), []).append(h)
        print(f"{len(hits)} hit(s) of {len(groups)} distinct string(s) - review each one before sharing:")
        for (kind, match), hs in groups.items():
            times = [h["time_s"] for h in hs if h["time_s"] is not None]
            span = f" t={min(times)}-{max(times)}s" if times else ""
            print(f"  [{kind}] {match!r} in {len(hs)} frame(s){span}  e.g. {hs[0]['frame']} ...{hs[0]['context']}...")
    else:
        print("clean: no banned strings found")
    # Always show what text was read, so a human can spot things no pattern covers.
    seen = []
    for t in all_text.values():
        if t and t not in seen:
            seen.append(t)
    print("distinct on-screen text read:")
    for t in seen[:40]:
        print("  |", t[:160])
    if not a.keep_frames:
        shutil.rmtree(tmp, ignore_errors=True)
    return 1 if hits else 0

if __name__ == "__main__":
    sys.exit(main())
