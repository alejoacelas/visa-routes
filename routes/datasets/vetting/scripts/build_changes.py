"""Build wayback-changes.csv from hand-picked change entries.

Every quote is checked against the saved text of the named snapshot: the
script finds it in text/wayback/<sponsor>/<timestamp>-*.txt (or a live copy
path) and stores the text as it appears there, whitespace collapsed. An entry
whose before quote is None records an addition; the script then checks that
the after quote is absent from the earlier snapshot. Any failed check stops
the run.

Run from anywhere: python3 -I scripts/build_changes.py
"""
import csv
import glob
import os
import re
import sys

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROUTES = os.path.dirname(os.path.dirname(BASE))
LIVE = "live-2026-12-05"

# sponsor, page, from_ts, to_ts, field, before, after, note
# from_ts None: no earlier capture of this text exists.
# A timestamp may be "ts:fragment" to pick one of several files with that timestamp.
# A live copy is "live:<path relative to routes/>".
E = [
    # ---------------- Cenet
    ("cenet", "host", "20230924031524", "20250117102852", "category_offered",
     "Cenet has been designated by the U.S. Department of State to administer the following program categories",
     "As a State Department designated BridgeUSA (J-1 Visa) Research Scholar and Specialist sponsor",
     "2023 handbook lists Intern, Trainee, Summer Work Travel and Camp only; Research Scholar/Specialist site first captured 2025-01"),
    ("cenet", "host", "20260114032819", "20260415064954", "host_types",
     None, "Be an accredited post-secondary institution",
     "Added to the Researcher/Specialist host requirements, which in 2025-04 and 2026-01 asked only for a U.S. physical presence and resources"),
    ("cenet", "host", None, "20260521045731", "self_funded",
     None, "Cenet requires proof of available funds amounting to $1,500/month for the duration of the program.",
     "First seen in the 2026-05 scholar FAQ; no earlier capture of this page"),
    ("cenet", "fee", "20190921213128", "20201130202141", "fee",
     "Program fee: Up to 12 Months $1,275", "Program fee: Up to 12 Months $1,195", "Intern/Trainee"),
    ("cenet", "fee", "20190921213128", "20201130202141", "site_visit",
     "Site visit fee (If needed) $290", "Site visit fee (If needed) $295", ""),
    ("cenet", "fee", "20211016180913", "20230924024847", "fee",
     "Program fee: Up to 12 Months $1,195", "Program fee: Up to 12 Months $1,295", "Intern/Trainee"),
    ("cenet", "fee", "20211016180913", "20230924024847", "site_visit",
     "Site visit fee (if needed) $295", "Site visit fee (If needed) $150", ""),
    ("cenet", "fee", "20230924024847", "20241007224504", "fee",
     "Program fee: Up to 12 Months $1,295 ($300 non-refundable", "Program fee: Up to 12 Months $1,400 ($350 non-refundable",
     "Intern/Trainee; 2024 sheet also adds Reinstatement $350"),

    # ---------------- Cultural Vistas
    ("cultural-vistas", "host", "20190922230310", "20250612124852", "staff_min",
     "Five full-time staff, at minimum, at the training site",
     "GTDP cannot count contractors, part-time employees, remote employees, or employees that are frequently off-site",
     "Intern/Trainee; 5-staff minimum kept, but 2025 eligibility PDF excludes contractors, part-time and remote staff from the count"),
    ("cultural-vistas", "host", "20190922230310", "20250612124852", "staff_min",
     "Cultural Vistas requires a staff to participant ratio of 10-1 in most cases",
     "does not exceed 10% (20% for companies with less than 20 FTE)", "Ratio relaxed for companies under 20 FTE"),
    ("cultural-vistas", "host", "20190922230310", "20260106034321", "home_office",
     "home offices are also not eligible", "home offices are also not eligible", "Unchanged 2019-2026 (Intern/Trainee pages)"),
    ("cultural-vistas", "fee", "20221115044308", "20230206062621", "site_visit",
     None, "Regular Site Visit: $300", "Regular (non-expedited) site visit fee first listed 2023-02"),
    ("cultural-vistas", "fee", "20230206062621", "20250119183241", "fee",
     "Programs 0 – 6 months $1,000", "3 – 6 months $1,300", "Research Scholar/Short-Term Scholar/Specialist, 6-month programme"),
    ("cultural-vistas", "fee", "20250119183241", "20260512015702", "fee",
     "3 – 6 months $1,300", "3 – 6 months $1,400", "All scholar tiers rose $100 in 2026"),
    ("cultural-vistas", "host", "20240415100145", "20250101192408", "other",
     None, "Research Scholars must work in-person a minimum of 60% of the time.", "In-person rule added"),
    ("cultural-vistas", "host", "20250101192408", "20260106034344", "other",
     None, "full-time work schedule of at least 32 hours per week", "Full-time rule added"),
    ("cultural-vistas", "fee", "20230206062621", "20240419130033", "site_visit",
     None, "In-person site visits are required for companies with less than twenty-five full-time employees and less than $3 million in revenue",
     "Size threshold for in-person visits first stated on the 2024-04 fee page; the 2023 fee page listed visit fees without it"),

    # ---------------- CIEE
    ("ciee", "host", "20240425153156", "20250317090332", "other",
     None, "No fully remote training is allowed.",
     "Intern/Trainee host requirements: in-person at least 3 days a week added"),

    # ---------------- IIE
    ("iie", "fee", "20240324184900", "20260517151219", "fee",
     "Initial sponsorship fee (up to 12 months) = $1500", "(six to 12 months) = $1,650",
     "Scholar; up to 6 months stays $1,500"),
    ("iie", "fee", "20240324184900", "20260517151219", "self_funded",
     "cannot be “self-funded” and must show some type of third-party financial support",
     "cannot be “self-funded” and must show some type of third-party financial support",
     "Unchanged 2020-2025 (present in every scholar fact sheet)"),
    ("iie", "fee", "20230202010854", "20240324190900", "fee",
     "Initial sponsorship fee (up to 12 months) = $1500", "Initial sponsorship fee (up to 12 months) = $1,750", "Trainee"),
    ("iie", "fee", "20230202010854", "20240324190900", "fee",
     "New host company fee (if applicable) = $200", "New host company fee (if applicable) = $300", "Trainee"),

    # ---------------- IREX
    ("irex", "fee", "20251109174735", "20260512150205", "category_offered",
     "IREX does not sponsor visas for any professional J-1 programs outside of those for researchers.",
     "Intern & Trainee", "2026 sponsorship page lists Intern & Trainee, Research Scholar, Short-Term Scholar, Professor and Specialist; the application-process page still carried the old sentence on 2026-05-12"),
    ("irex", "host", None, "20260505155841", "site_visit",
     None, "fewer than 25 full-time employees or less than $3 million annual revenue must have a site visit",
     "New 2026 FAQ; 'or' means either test alone triggers a visit"),

    # ---------------- AIC
    ("aic", "host", "20230501103731", "20240522075036", "category_offered",
     "professors and research scholars", None,
     "2024-05 drops 'and research scholars' from the excluded list"),
    ("aic", "fee", "20250624110626", "20260127004915", "fee",
     None, "Reinstatement Fee", "New fee in 2026"),

    # ---------------- SHRM
    ("shrm", "host", "20231227112652", "20250422224444", "category_offered",
     "SHRM is designated by the U.S. Department of State as a J-1 Visa sponsor for the trainee and intern programs",
     "SHRM has a new three-in-one designation combining Research Scholar, Short-Term Scholar, and Specialist", ""),
    ("shrm", "fee", "20250124175627", "20260509235508", "site_visit",
     "Required site visit** - $650", "will require a site visit $200", "Site visit fee cut"),
    ("shrm", "fee", "20250124175627", "20260509235508", "site_visit",
     "annual revenue for the host organization is less than $3 million",
     "Host companies with less than 25 employees and/or less than $3 million dollars in revenue will require a site visit",
     "Trigger widened from revenue-only to employees and/or revenue"),

    # ---------------- Intrax
    ("intrax", "fee", "20250817110648", "20260722075054", "site_visit",
     "Annual revenue of $3 million or a minimum of 25 employees OR on-site visit",
     "Validation call OR site visit (if less than 3 million annual revenue AND less than 25 full time employees)",
     "2026 partners/companies page offers small hosts a validation call instead of a visit; the same-month how-it-works/eligibility page still says 'Annual revenue of $3 million or at least 25 employees, or agree to an on-site visit'"),
    ("intrax", "fee", "20250817110648", "20260722075054", "staff_min",
     "5 full-time employees per 1 intern ratio for host companies hosting more than 1 intern/trainee", "At least, 5 full-time employees",
     "2026 partners/companies page states an absolute 5-employee minimum; the same-month eligibility page keeps the per-intern ratio for hosts of more than one participant"),
    ("intrax", "fee", "20230128124533", "20240205064519", "fee",
     "Application fee ($300 USD)", "Application fee (if applicable)", ""),

    # ---------------- Stage-Global
    ("stage-global", "host", "20250120125527", "20260616091142", "category_offered",
     "offers a J-1 visa service in the J-1 Intern and J-1 Trainee category",
     "J-1 Intern, J-1 Trainee, J-1 Research Scholar, J-1 Specialist & J-1 Short Term Scholar", ""),

    # ---------------- Pan Atlantic
    ("pan-atlantic", "host", "20190722201754", "20200927023545", "category_offered",
     None, "Research Scholar", "research-scholar-program.html first captured 2020-09"),
    ("pan-atlantic", "host", "20260211082542", "20260521083316", "category_offered",
     None, "Short-Term Scholar", "research--short-term-scholar.html first captured 2026-05"),

    # ---------------- AIFS
    ("aifs", "host", "20240222103448", "20250117105303", "home_office",
     None, "Take place in home/ residential offices, retail locations, motels, or fast-food/casual dining sites",
     "Excluded training sites list added"),
    ("aifs", "fee", "20250117120136", "20260218063843", "site_visit",
     "Mandatory for all new hosts with fewer than 10 full-time employees and less than $3M in revenue",
     "Mandatory for all new hosts with fewer than 25 full-time employees and less than $3M in revenue", ""),
    ("aifs", "host", "20260710081040", "live:../visa-options/sponsors/raw/american-institute-for-foreign-study-intern-program/14-blog-research-scholar-specialist.md",
     "category_offered",
     "AIFS Professional Pathways is a sponsor for Intern, Trainee, and Teacher designations",
     "designated by the U.S. Department of State to legally sponsor the J-1 Research Scholar, Short-Term Scholar, and Specialist categories",
     "Live blog dated 29 Oct 2026"),

    # ---------------- IAA
    ("iaa", "fee", "20180125072445", "20241209100927", "site_visit",
     "There is a $250 charge for site visits", "Site visits are required if this is the first time IA&A will be sponsoring an exchange visitor at this host organization, or if a previous host organization has relocated to a different site of activity. The SVO fee is $ 250.", "Visit for every new host regardless of size; renamed Site Visit/New Host Orientation (SVO)"),

    # ---------------- Gravity
    ("gravity", "host", "20230204174502", "20260115184935", "category_offered",
     "in Training and Intern categories", "Specialist, Training and Intern categories", ""),
    ("gravity", "fee", "20250123170529", "20260209095046", "site_visit",
     "New Host Company Site Visit Fee $300.00", "New Host Company Site Visit Fee $500.00", ""),
    ("gravity", "fee", "20250123170529", "20260209095046", "fee",
     "Intern or Trainee Program Fee $1,450.00", "Intern or Training Program Fee $1,600.00", "Up to 6 months"),
    ("gravity", "fee", "20250123170529", "20260209095046", "fee",
     None, "Specialist Program Fee $2,600.00", "Specialist category new in 2026"),
]


def norm(s):
    return re.sub(r"\s+", " ", s).strip()


DASH = "-‐‑‒–—"
SQ = "'‘’"
DQ = "\"“”"


def pattern(q):
    out = []
    for ch in norm(q):
        if ch == " ":
            out.append(r"\s+")
        elif ch in DASH:
            out.append("[" + re.escape(DASH) + "]")
        elif ch in SQ:
            out.append("[" + re.escape(SQ) + "]")
        elif ch in DQ:
            out.append("[" + re.escape(DQ) + "]")
        else:
            out.append(re.escape(ch))
    return re.compile("".join(out))


def snap_index():
    idx = {}
    with open(os.path.join(BASE, "wayback-snapshots.csv"), newline="") as f:
        for r in csv.DictReader(f):
            idx[(r["sponsor"], r["text_file"])] = r
    return idx


def files_for(sponsor, ts):
    if ts.startswith("live:"):
        p = os.path.normpath(os.path.join(ROUTES, ts[5:]))
        return [p]
    frag = ""
    if ":" in ts:
        ts, frag = ts.split(":", 1)
    fs = sorted(glob.glob(os.path.join(BASE, "text", "wayback", sponsor, ts + "-*.txt")))
    return [f for f in fs if frag in os.path.basename(f)]


def find(sponsor, ts, quote):
    pat = pattern(quote)
    for f in files_for(sponsor, ts):
        with open(f, encoding="utf-8", errors="replace") as fh:
            m = pat.search(fh.read())
        if m:
            return f, norm(m.group(0))
    return None, None


def where(sponsor, ts, f, idx):
    if ts is None:
        return "", ""
    if ts.startswith("live:"):
        return LIVE, os.path.relpath(f, BASE)
    rel = os.path.relpath(f, BASE)
    r = idx.get((sponsor, rel))
    return r["timestamp"], r["wayback_url"]


def main():
    idx = snap_index()
    rows, bad = [], []
    for sp, page, a, b, field, before, after, note in E:
        fa = fb = None
        bv = av = ""
        if before is not None:
            fa, bv = find(sp, a, before)
            if not fa:
                bad.append(f"{sp} before not in {a}: {before}")
                continue
        elif a is not None:
            fa = (files_for(sp, a) or [None])[0]
            if after is not None and find(sp, a, after)[0]:
                bad.append(f"{sp} 'added' text already present in {a}: {after}")
                continue
            bv = "(not present)"
        else:
            bv = "(no earlier capture)"
        if after is not None:
            fb, av = find(sp, b, after)
            if not fb:
                bad.append(f"{sp} after not in {b}: {after}")
                continue
        else:
            fb = (files_for(sp, b) or [None])[0]
            if find(sp, b, before)[0]:
                bad.append(f"{sp} 'removed' text still present in {b}: {before}")
                continue
            av = "(removed)"
        ta, ua = where(sp, a, fa, idx)
        tb, ub = where(sp, b, fb, idx)
        rows.append({"sponsor": sp, "page": page, "from_snapshot": ta, "to_snapshot": tb,
                     "field": field, "before_verbatim": bv, "after_verbatim": av,
                     "from_wayback_url": ua, "to_wayback_url": ub, "note": note})
    for x in bad:
        print("FAIL", x, file=sys.stderr)
    if bad:
        sys.exit(1)
    cols = ["sponsor", "page", "from_snapshot", "to_snapshot", "field", "before_verbatim",
            "after_verbatim", "from_wayback_url", "to_wayback_url", "note"]
    with open(os.path.join(BASE, "wayback-changes.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        w.writerows(rows)
    print(len(rows), "rows written")


if __name__ == "__main__":
    main()
