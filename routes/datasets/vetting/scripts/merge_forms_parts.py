"""Merge per-sponsor parts/ files into host-questions.csv, forms-documents.csv
and host-rules-from-forms.md in the vetting folder.

Usage: python3 -I scripts/merge_forms_parts.py <vetting_dir>
"""
import csv
import pathlib
import sys

TRAITS = {"staff_size", "residential_or_home_office", "self_funded_or_pay",
          "new_organisation", "supervisor", "site_visit", "insurance_workers_comp",
          "financials_revenue", "legal_status_ein", "other"}
Q_COLS = ["sponsor", "category", "document_type", "question_verbatim", "trait",
          "source_url", "document_date_or_retrieved_date", "local_text_file"]
D_COLS = ["sponsor", "document", "URL", "date", "local_file", "notes"]

root = pathlib.Path(sys.argv[1])
parts = root / "parts"

questions, documents, rules = [], [], []
for f in sorted(parts.glob("*.questions.csv")):
    for r in csv.DictReader(open(f, newline="", encoding="utf-8")):
        r = {k: (r.get(k) or "").strip() for k in Q_COLS}
        if r["trait"] not in TRAITS:
            print(f"bad trait in {f.name}: {r['trait']!r}", file=sys.stderr)
        questions.append(r)
for f in sorted(parts.glob("*.documents.csv")):
    for r in csv.DictReader(open(f, newline="", encoding="utf-8")):
        documents.append({k: (r.get(k) or "").strip() for k in D_COLS})
for f in sorted(parts.glob("*.rules.md")):
    rules.append(f.read_text(encoding="utf-8").strip())

with open(root / "host-questions.csv", "w", newline="", encoding="utf-8") as out:
    w = csv.DictWriter(out, Q_COLS)
    w.writeheader()
    w.writerows(questions)
with open(root / "forms-documents.csv", "w", newline="", encoding="utf-8") as out:
    w = csv.DictWriter(out, D_COLS)
    w.writeheader()
    w.writerows(documents)
(root / "host-rules-from-forms.md").write_text(
    "# Host rules stated in sponsor forms, agreements and handbooks\n\n"
    "Rules (\"hosts must...\") quoted verbatim, as opposed to questions asked of the host,"
    " which are in host-questions.csv.\n\n" + "\n\n".join(rules) + "\n",
    encoding="utf-8")

missing = [r["local_text_file"] for r in questions
           if r["local_text_file"] and not (root / r["local_text_file"]).exists()]
print(f"{len(questions)} questions, {len(documents)} documents, {len(rules)} rule files")
if missing:
    print("missing text files:", sorted(set(missing)), file=sys.stderr)
