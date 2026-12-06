"""Check that every blockquote in rulemaking-passages.md appears verbatim (whitespace-collapsed)
in the most recently named local text file above it.

Usage: python3 -I check_quotes.py rulemaking-passages.md BASEDIR
"""
import re
import sys


def norm(s):
    s = s.replace("­", "")
    return re.sub(r"\s+", " ", s).strip()


def main():
    md, base = sys.argv[1], sys.argv[2]
    current = None
    bad = 0
    n = 0
    for line in open(md):
        m = re.findall(r"`(text/rulemaking/[^`]+\.txt)`", line)
        if m:
            current = m[-1]
        if line.startswith("> "):
            n += 1
            q = norm(line[2:])
            text = norm(open(f"{base}/{current}", errors="replace").read())
            if q not in text:
                bad += 1
                print("NOT FOUND in", current, ":", q[:120])
    print(n, "quotes checked,", bad, "not found")


main()
