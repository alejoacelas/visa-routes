"""Check that each question_verbatim in host-questions.csv appears in its
local_text_file, after normalising whitespace, quotes and dashes.
Bracketed answer options like "[Yes/No]" are stripped before matching.

Usage: python3 -I scripts/check_verbatim.py <vetting_dir>
Prints per-sponsor counts and writes a list of misses to stdout.
"""
import collections
import csv
import pathlib
import re
import sys

root = pathlib.Path(sys.argv[1])


def norm(s):
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    s = s.replace("–", "-").replace("—", "-").replace(" ", " ").replace("", " ")
    s = re.sub(r"[•●□☐☑_]+", " ", s)
    return re.sub(r"\s+", " ", s).strip().lower()


cache = {}
stats = collections.Counter()
misses = []
for i, r in enumerate(csv.DictReader(open(root / "host-questions.csv", newline="", encoding="utf-8")), 2):
    path = root / r["local_text_file"]
    if path not in cache:
        cache[path] = norm(path.read_text(encoding="utf-8", errors="replace")) if path.is_file() else None
    text = cache[path]
    q = norm(re.sub(r"\[[^\]]*\]\s*$", "", r["question_verbatim"]))
    if text is None:
        res = "no_file"
    elif q in text:
        res = "exact"
    elif all(f.strip(" :;.-") in text for f in re.split(r" \.\.\. | / |\.\.\.|: | - ", q) if len(f.strip(" :;.-")) > 3):
        res = "fragments"
    else:
        # fall back: every 6-word window of the question appears in the text
        words = q.split()
        wins = [" ".join(words[j:j + 6]) for j in range(max(1, len(words) - 5))]
        hit = sum(w in text for w in wins)
        res = "windows" if hit == len(wins) else ("partial" if hit else "miss")
    stats[(r["sponsor"], res)] += 1
    if res in ("partial", "miss", "no_file"):
        misses.append((i, r["sponsor"], res, r["local_text_file"], r["question_verbatim"][:120]))

sponsors = sorted({s for s, _ in stats})
print("sponsor,exact,fragments,windows,partial,miss,no_file")
for s in sponsors:
    print(",".join([s] + [str(stats[(s, k)]) for k in ("exact", "fragments", "windows", "partial", "miss", "no_file")]))
print("\nMISSES (csv line, sponsor, result, file, question):")
for m in misses:
    print(" | ".join(map(str, m)))
