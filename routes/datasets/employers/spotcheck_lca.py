"""Compare DOL's own LCA quarterly files with the Hugging Face stacked copy.

Usage: uv run --with openpyxl --with duckdb python -I spotcheck_lca.py raw/hf/dol_visas.duckdb raw/lca/LCA_*.xlsx
Prints, per file, counts by visa class and case status, total worker positions
and distinct employer FEINs in both sources, and whether they agree.
"""
import collections
import os
import sys

import duckdb
import openpyxl


def dol_counts(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb.worksheets[0]
    rows = ws.iter_rows(values_only=True)
    header = [str(h).strip().upper() for h in next(rows)]
    ix = {h: i for i, h in enumerate(header)}
    counts = collections.Counter()
    positions = 0
    feins = set()
    for r in rows:
        if r[ix["CASE_NUMBER"]] is None:
            continue
        counts[(str(r[ix["VISA_CLASS"]]).strip(), str(r[ix["CASE_STATUS"]]).strip().upper())] += 1
        try:
            positions += int(r[ix["TOTAL_WORKER_POSITIONS"]] or 0)
        except (TypeError, ValueError):
            pass
        if "EMPLOYER_FEIN" in ix:
            feins.add(str(r[ix["EMPLOYER_FEIN"]]).strip())
    return counts, positions, len(feins)


def hf_counts(con, name):
    counts = collections.Counter()
    for vc, st, n in con.execute(
        "select visa_class, upper(case_status), count(*) from lca where source_file=? group by all", [name]
    ).fetchall():
        counts[(vc, st)] = n
    pos, nf = con.execute(
        "select sum(total_worker_positions), count(distinct trim(employer_fein)) from lca where source_file=?", [name]
    ).fetchone()
    return counts, int(pos or 0), nf


def main():
    con = duckdb.connect(sys.argv[1], read_only=True)
    for path in sys.argv[2:]:
        name = os.path.basename(path)
        d, dpos, dfein = dol_counts(path)
        h, hpos, hfein = hf_counts(con, name)
        print(f"== {name}")
        print(f"  rows DOL {sum(d.values()):,}  HF {sum(h.values()):,}")
        print(f"  worker positions DOL {dpos:,}  HF {hpos:,}")
        print(f"  distinct FEIN DOL {dfein:,}  HF {hfein:,}")
        diffs = {k: (d.get(k, 0), h.get(k, 0)) for k in set(d) | set(h) if d.get(k, 0) != h.get(k, 0)}
        print("  visa_class x status cells that differ:", diffs or "none")
        for vc in sorted({k[0] for k in d}):
            print(f"    {vc}: DOL {sum(v for k, v in d.items() if k[0] == vc):,}")


if __name__ == "__main__":
    main()
