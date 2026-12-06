"""Extract text from downloaded AAO decisions and index them.

usage: python3 -I scripts/index.py APPEALS_DIR

Reads APPEALS_DIR/listings/{listing-4,listing-9,probe-9}.csv and APPEALS_DIR/raw/{o1,h1b}/*.pdf,
writes APPEALS_DIR/text/<category>/<name>.txt and APPEALS_DIR/decisions.csv.
"""
import csv, os, re, subprocess, sys, urllib.parse
from concurrent.futures import ThreadPoolExecutor

CATS = {"o1": ["listing-4.csv"], "h1b": ["listing-9.csv", "probe-9.csv"]}
MONTHS = {m: i for i, m in enumerate("JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(), 1)}


def pages(pdf):
    out = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True, errors="replace").stdout
    m = re.search(r"^Pages:\s+(\d+)", out, re.M)
    return int(m.group(1)) if m else ""


def text_of(pdf, txt):
    if not os.path.exists(txt):
        subprocess.run(["pdftotext", "-layout", pdf, txt], capture_output=True)
    return open(txt, errors="replace").read() if os.path.exists(txt) else ""


def decision_date(t):
    m = re.search(r"Date:\s*([A-Za-z]{3})[A-Za-z]*\.?\s*(\d{1,2})\s*,\s*(\d{4})", t[:3000], re.I)
    if m and m.group(1).upper() in MONTHS:
        return f"{m.group(3)}-{MONTHS[m.group(1).upper()]:02d}-{int(m.group(2)):02d}"
    return ""


def proceeding(t):
    head = re.sub(r"\s+", " ", t[:2500]).lower()
    if "motion to reopen" in head or "motion to reconsider" in head or "combined motion" in head:
        return "motion"
    if "certification" in head and "appeal" not in head:
        return "certification"
    return "appeal"


# Phrases in the ORDER section (end of decision), most specific first.
V = r"(?:is|are|will be|shall be|must be)"
ORDER = [
    ("remanded", r"(?:matter|petition|case|decision)[^.]{0,80}\b" + V + r" remanded|\bremanded\b(?: to)"),
    ("sustained", r"appeals? " + V + r" sustained"),
    ("dismissed", r"appeals? " + V + r" (?:summarily )?dismissed|decision (?:is|will be) affirmed"),
    ("rejected", r"appeals? " + V + r" rejected|is rejected as|are rejected"),
    ("withdrawn", r"appeal " + V + r" withdrawn|withdrawn"),
    ("motion granted", r"motions?[^.]{0,60}" + V + r" granted"),
    ("motion dismissed", r"motions?[^.]{0,60}" + V + r" dismissed"),
    ("motion denied", r"motions?[^.]{0,60}" + V + r" denied"),
    ("revocation", r"revocation[^.]{0,60}(?:affirmed|withdrawn)|remain revoked"),
    ("moot", r"denied as moot|is moot|as moot"),
]


def outcome(t):
    flat = re.sub(r"\s+", " ", t).lower()
    idx = flat.rfind("order:")
    tail = flat[idx:] if idx >= 0 else flat[-2500:]
    found = [name for name, pat in ORDER if re.search(pat, tail)]
    if not found:  # older decisions often state the result only in the conclusion
        found = [name for name, pat in ORDER if re.search(pat, flat[-5000:])]
    if not found:
        return "other", ""
    # A motion granted then appeal dismissed/sustained reports the appeal result.
    for k in ("remanded", "sustained", "dismissed", "rejected", "moot", "revocation"):
        if k in found:
            return k, ";".join(found)
    return found[0], ";".join(found)


WORDS = {w: i for i, w in enumerate("zero one two three four five six seven eight nine ten eleven twelve".split())}
NUM = r"(\d[\d,]*|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)"
EMP = [
    r"\b(?:an?|the)\s+" + NUM + r"[- ](?:person|employee)\b",
    r"(?:has|have|had|with|employs|employed|employing|reported|stated|indicated|listed|claimed|claims)\s+(?:that it (?:currently )?has\s+|it (?:currently )?has\s+|currently has\s+|having\s+)?(?:approximately\s+|about\s+|over\s+|only\s+)?" + NUM + r"\s+(?:full[- ]time\s+|current\s+|u\.s\.\s+)?employees?\b",
    r"number of employees[^.]{0,30}?\b" + NUM + r"\b",
]


def stated_employees(t):
    """First employee count stated in the opening of the decision (petitioner description)."""
    flat = re.sub(r"\s+", " ", t[:12000]).lower()
    best = None
    for pat in EMP:
        m = re.search(pat, flat)
        if m and (best is None or m.start() < best[0]):
            v = m.group(1).replace(",", "")
            best = (m.start(), int(v) if v.isdigit() else WORDS[v])
    return best[1] if best else ""


def job(args):
    cat, row, base = args
    name = os.path.basename(urllib.parse.unquote(urllib.parse.urlparse(row["url"]).path))
    pdf = os.path.join(base, "raw", cat, name)
    if not os.path.exists(pdf):
        return None
    os.makedirs(os.path.join(base, "text", cat), exist_ok=True)
    txt = os.path.join(base, "text", cat, name[:-4] + ".txt")
    t = text_of(pdf, txt)
    oc, all_oc = outcome(t)
    return {
        "file": f"{cat}/{name}", "category": cat, "url": row["url"], "found_by": "listing" if row["source"].startswith("listing") else "file-name probe",
        "decision_date": row["date"], "date_in_text": decision_date(t), "proceeding": proceeding(t),
        "outcome": oc, "outcome_phrases": all_oc, "pages": pages(pdf), "text_chars": len(t.strip()),
        "stated_employees": stated_employees(t),
    }


def main():
    base = sys.argv[1]
    jobs = []
    for cat, lsts in CATS.items():
        for lst in lsts:
            p = os.path.join(base, "listings", lst)
            jobs += [(cat, r | {"source": lst}, base) for r in csv.DictReader(open(p))]
    with ThreadPoolExecutor(6) as ex:
        rows = [r for r in ex.map(job, jobs) if r]
    seen, out = set(), []
    for r in rows:
        if r["file"] not in seen:
            seen.add(r["file"]); out.append(r)
    out.sort(key=lambda r: (r["category"], r["decision_date"], r["file"]))
    with open(os.path.join(base, "decisions.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0]))
        w.writeheader(); w.writerows(out)
    print(len(out), "decisions indexed", file=sys.stderr)


if __name__ == "__main__":
    main()
