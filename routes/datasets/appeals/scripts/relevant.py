"""Keyword-search the decision texts for cases close to a small nonprofit host.

usage: python3 -I scripts/relevant.py APPEALS_DIR

Writes relevant-hits.csv: every decision matching at least one theme, with the
themes, hit counts and the first matching sentence per theme. The curated
relevant.csv is written by hand from this file.
"""
import csv, os, re, sys

THEMES = {
    # H-1B cap exemption via a nonprofit (8 CFR 214.2(h)(19)/(h)(8)(iii)(F))
    "cap_exempt": (r"cap[- ]exempt|exempt from the (?:h-1b |numerical )?(?:cap|limitation)|nonprofit research organi[sz]ation"
                   r"|related to or affiliated with|affiliated nonprofit|214\.2\(h\)\(19\)|\(h\)\(8\)\(iii\)\(F\)", "h1b"),
    "few_employees": (r"\b(?:no|zero|one|two|three|four|five|six|seven|eight|nine|ten|[0-9]|10)[- ](?:full[- ]time[- ]|part[- ]time[- ]|paid[- ]|other[- ]|person[- ])?employees?\b"
                      r"|sole employee|only employee|no other employees|one-person|sole proprietor", None),
    "home_worksite": (r"home office|residential (?:address|property|home|building|area|neighborhood)|single[- ]family"
                      r"|private residence|(?:his|her|their|the beneficiary's) (?:home|residence|apartment)\b|work(?:s|ed|ing)? from home"
                      r"|virtual office", None),
    "agent_petitioner": (r"as (?:an |the )?agent\b|agent[- ]petitioner|petitioner,? an agent|214\.2\(o\)\(2\)\(iv\)\(E\)", "o1"),
    "unpaid_stipend": (r"\bunpaid\b|\bstipend|without (?:pay|compensation|salary|remuneration)|\bvolunteer|no salary"
                       r"|not be paid|will not receive (?:a )?(?:salary|wage|compensation)|honorari", None),
    "fellowship_residency": (r"\bfellowship|artist[- ]in[- ]residence|residency program|\bresidency\b(?! requirement)|visiting (?:scholar|researcher)"
                             r"|research scholar|post-?doctoral", None),
    "nonprofit_petitioner": (r"(?:petitioner|petitioning organization)(?:, | is | was )(?:a |an )?(?:\w+[- ]?){0,4}(?:non-?profit|501\(c\))", None),
    "new_or_startup": (r"start-?up|newly (?:formed|established|incorporated|created)|(?:established|incorporated|founded) in (?:the )?(?:same year|20\d\d)", None),
}


def sentences(flat, pat):
    for m in re.finditer(pat, flat, re.I):
        s = flat.rfind(". ", 0, m.start()) + 2
        e = flat.find(". ", m.end())
        yield flat[max(s, m.start() - 250):(e if e > 0 else m.end() + 200)][:400]


def main():
    base = sys.argv[1]
    rows = list(csv.DictReader(open(os.path.join(base, "decisions.csv"))))
    out = []
    for r in rows:
        t = open(os.path.join(base, "text", r["file"][:-4] + ".txt"), errors="replace").read()
        flat = re.sub(r"\s+", " ", t)
        hits, counts, snips = [], [], []
        for name, (pat, only) in THEMES.items():
            if only and r["category"] != only:
                continue
            n = len(re.findall(pat, flat, re.I))
            if n:
                hits.append(name); counts.append(f"{name}:{n}")
                snips.append(f"[{name}] " + next(sentences(flat, pat)))
        if hits:
            out.append({"file": r["file"], "category": r["category"], "decision_date": r["decision_date"],
                        "outcome": r["outcome"], "url": r["url"], "themes": ";".join(hits),
                        "counts": ";".join(counts), "snippets": " || ".join(snips)})
    with open(os.path.join(base, "relevant-hits.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0]))
        w.writeheader(); w.writerows(out)
    print(len(out), "decisions with at least one theme", file=sys.stderr)


if __name__ == "__main__":
    main()
