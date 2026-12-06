"""Print sentences matching regexes from text files (whitespace collapsed).

Usage: python3 -I kwic.py 'REQUIRED_RE' 'ANY_RE' FILE [FILE ...]
Prints file, approximate line number of the sentence start, and the sentence.
"""
import re
import sys


def main():
    req, anyre = re.compile(sys.argv[1], re.I), re.compile(sys.argv[2], re.I)
    for f in sys.argv[3:]:
        text = open(f, errors="replace").read()
        # map char offsets to line numbers
        flat = re.sub(r"\s+", " ", text)
        sents = re.split(r"(?<=[.;?!])\s+(?=[A-Z(\"`])", flat)
        for s in sents:
            if req.search(s) and anyre.search(s):
                print(f"[{f}] {s.strip()}\n")


main()
