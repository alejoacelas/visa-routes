"""Build employers.csv: one row per employer and fiscal year, FY2019-FY2026.

Run from this folder:
  uv run --with duckdb --with pandas --with rapidfuzz python -I build.py

Inputs (all downloaded, treated as data only):
  raw/uscis/tableau/h1b_hub_YYYY.csv.gz  USCIS H-1B Employer Data Hub, crosstab export
  raw/hf/dol_visas.duckdb                DOL OFLC LCA disclosure rows, stacked (Nason/dol-visas-database)
  ../../sevis/hosts/raw/eo{1..4}.csv      IRS Exempt Organizations Business Master File (read only)

Outputs:
  employers.csv       employer-year table
  matches_sample.csv  50 random name-based IRS matches for the hand check
  summary.json        the numbers quoted in FINDINGS.md
"""
import csv
import gzip
import json
import os
import re
import sys
from collections import Counter, defaultdict

import duckdb
import pandas as pd
from rapidfuzz import fuzz

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.join(HERE, "raw")
BMF_DIR = os.path.normpath(os.path.join(HERE, "..", "..", "sevis", "hosts", "raw"))
YEARS = range(2019, 2027)

# Hub measure -> (petition type, outcome). USCIS's older CSVs called "New Employment"
# "Initial" and folded the other five types into "Continuing" (checked against the
# FY2019 archive file in FINDINGS.md).
MEASURES = {
    "New Employment Approval": "new_appr", "New Employment Denial": "new_den",
    "Continuation Approval": "cont_appr", "Continuation Denial": "cont_den",
    "Change with Same Employer Approval": "chsame_appr", "Change with Same Employer Denial": "chsame_den",
    "New Concurrent Approval": "conc_appr", "New Concurrent Denial": "conc_den",
    "Change of Employer Approval": "chemp_appr", "Change of Employer Denial": "chemp_den",
    "Amended Approval": "amend_appr", "Amended Denial": "amend_den",
}
SUFFIX = {"INC", "INCORPORATED", "CORP", "CORPORATION", "LLC", "L L C", "LTD", "LIMITED", "CO",
          "COMPANY", "LP", "LLP", "PC", "PLLC", "PA", "NFP", "DBA", "THE"}
HIGHER_ED_SURVEY = re.compile(r"ACWIA|HIGHER ED|CUPA|INSTITUTION OF HIGHER|NON-?PROFIT RESEARCH|"
                              r"GOVERNMENTAL RESEARCH|AAMC|UNIVERSITY", re.I)
ANNUAL = {"Year": 1, "Hour": 2080, "Week": 52, "Bi-Weekly": 26, "Month": 12}


def norm(name):
    """Upper-case, '&'->AND, punctuation to spaces, drop corporate suffixes and 'THE'."""
    if not name:
        return ""
    s = str(name).upper().replace("&", " AND ")
    s = re.sub(r"[^A-Z0-9 ]", " ", s)
    toks = [t for t in s.split() if t not in SUFFIX]
    return " ".join(toks)


def zip5(z):
    d = re.sub(r"[^0-9]", "", str(z or ""))
    return d[:5].zfill(5) if d else ""


# ---------------------------------------------------------------- USCIS hub
def load_hub():
    rows = {}
    for y in YEARS:
        path = os.path.join(RAW, "uscis", "tableau", f"h1b_hub_{y}.csv.gz")
        with gzip.open(path, "rt", encoding="utf-8-sig", newline="") as f:
            r = csv.reader(f)
            next(r)
            for name, fy, naics, measure, city, state, z, tax, _line, val in r:
                key = (int(fy.strip()), name.strip(), naics.strip(), city.strip(), state.strip(),
                       zip5(z), tax.strip().zfill(4) if tax.strip() else "")
                d = rows.setdefault(key, Counter())
                d[MEASURES[measure]] += int(val.replace(",", "") or 0)
    recs = []
    for (fy, name, naics, city, state, z, tax), d in rows.items():
        rec = dict(fy=fy, hub_name=name, hub_naics2=naics, city=city, state=state, zip=z, tax4=tax)
        rec.update({k: d.get(k, 0) for k in MEASURES.values()})
        recs.append(rec)
    hub = pd.DataFrame(recs)
    hub["name_n"] = hub["hub_name"].map(norm)
    return hub


# ---------------------------------------------------------------- DOL LCA
def load_lca():
    con = duckdb.connect(os.path.join(RAW, "hf", "dol_visas.duckdb"), read_only=True)
    df = con.execute("""
        select fiscal_year as fy, employer_name, employer_state as state, employer_postal_code as zip_raw,
               regexp_replace(coalesce(employer_fein,''), '[^0-9]', '', 'g') as fein,
               naics_code, visa_class, upper(case_status) as status,
               wage_rate_of_pay_from as wage, wage_unit_of_pay as unit,
               upper(coalesce(pw_survey_publisher,'') || ' | ' || coalesce(pw_survey_name,'') || ' | ' ||
                     coalesce(pw_wage_source_other,'') || ' | ' || coalesce(pw_other_source,'')) as pw_text
        from lca where is_latest and fiscal_year between 2019 and 2026
    """).df()
    df["zip"] = df["zip_raw"].map(zip5)
    df["state"] = df["state"].fillna("").str.strip().str.upper()
    df["employer_name"] = df["employer_name"].fillna("")
    df["fein"] = df["fein"].where(df["fein"].str.len() == 9, "")
    df["tax4"] = df["fein"].str[-4:]
    names = pd.Series(df["employer_name"].unique())
    nm = dict(zip(names, names.map(norm)))
    df["name_n"] = df["employer_name"].map(nm)
    df["vc"] = df["visa_class"].map({"H-1B": "h1b", "E-3 Australian": "e3",
                                     "H-1B1 Chile": "h1b1", "H-1B1 Singapore": "h1b1"})
    df["cert"] = df["status"].isin(["CERTIFIED", "CERTIFIED-WITHDRAWN"])
    df["annual"] = df["wage"] * df["unit"].map(ANNUAL)
    df["higher_ed_pw"] = df["pw_text"].str.contains(HIGHER_ED_SURVEY)
    return df


# ---------------------------------------------------------------- IRS BMF
def load_bmf():
    parts = []
    for i in range(1, 5):
        parts.append(pd.read_csv(os.path.join(BMF_DIR, f"eo{i}.csv"), dtype=str, keep_default_na=False))
    b = pd.concat(parts, ignore_index=True)
    b["zip"] = b["ZIP"].map(zip5)
    b["name_n"] = b["NAME"].map(norm)
    b["sort_n"] = b["SORT_NAME"].map(norm)
    b = b.drop_duplicates("EIN")
    return b


def main():
    hub = load_hub()
    lca = load_lca()
    bmf = load_bmf()
    print("hub rows", len(hub), "lca rows", len(lca), "bmf rows", len(bmf), file=sys.stderr)

    # ---- entities: normalized name + state + last 4 of tax ID
    # LCA rows without a FEIN (FY2019-23) attach to the single hub/LCA entity with that
    # name and state, if exactly one exists; otherwise they form a tax4="" entity.
    hub["ent"] = list(zip(hub["name_n"], hub["state"], hub["tax4"]))
    lca["ent"] = list(zip(lca["name_n"], lca["state"], lca["tax4"]))
    by_ns = defaultdict(set)
    for e in set(hub["ent"]) | set(lca.loc[lca["tax4"] != "", "ent"]):
        if e[0]:
            by_ns[(e[0], e[1])].add(e)
    def attach(e):
        if e[2] or not e[0]:
            return e
        c = by_ns.get((e[0], e[1]), set())
        return next(iter(c)) if len(c) == 1 else e
    lca["ent"] = lca["ent"].map(attach)

    # ---- aggregate hub per entity-year
    meas = list(MEASURES.values())
    hub = hub.sort_values("new_appr", ascending=False)  # "first" = the address with most new approvals
    hub_g = hub.groupby(["ent", "fy"]).agg(
        hub_name=("hub_name", "first"), hub_naics2=("hub_naics2", "first"),
        hub_zip=("zip", "first"), hub_city=("city", "first"),
        **{m: (m, "sum") for m in meas}).reset_index()
    hub_g["init_appr"] = hub_g["new_appr"]
    hub_g["init_den"] = hub_g["new_den"]
    hub_g["cont_appr_all"] = hub_g[[m for m in meas if m.endswith("_appr") and m != "new_appr"]].sum(axis=1)
    hub_g["cont_den_all"] = hub_g[[m for m in meas if m.endswith("_den") and m != "new_den"]].sum(axis=1)

    # ---- aggregate LCA per entity-year
    lca["ent_s"] = lca["ent"].map(lambda e: "\x1f".join(e))
    keys = ["ent_s", "fy"]
    first = lca.groupby(keys, sort=False).agg(
        ent=("ent", "first"), lca_name=("employer_name", "first"), lca_zip=("zip", "first"),
        lca_naics=("naics_code", "first"), lca_higher_ed_pw_survey=("higher_ed_pw", "any"))
    for vc in ("h1b", "e3", "h1b1"):
        lca[f"lca_{vc}_filed"] = (lca["vc"] == vc).astype(int)
        lca[f"lca_{vc}_cert"] = ((lca["vc"] == vc) & lca["cert"]).astype(int)
    sums = lca.groupby(keys, sort=False)[[f"lca_{v}_{k}" for v in ("h1b", "e3", "h1b1") for k in ("filed", "cert")]].sum()
    med = lca[lca["cert"] & lca["annual"].notna()].groupby(keys, sort=False)["annual"].median().round(0).rename("lca_median_wage")
    feins = lca[lca["fein"] != ""].groupby(keys, sort=False)["fein"].agg(lambda s: ";".join(sorted(set(s)))).rename("lca_fein")
    lca_g = first.join(sums).join(med).join(feins).reset_index().drop(columns="ent_s")

    t = hub_g.merge(lca_g, on=["ent", "fy"], how="outer")
    t["name_n"] = t["ent"].map(lambda e: e[0])
    t["state"] = t["ent"].map(lambda e: e[1])
    t["tax4"] = t["ent"].map(lambda e: e[2])

    # ---- IRS match per entity (strict)
    bmf_ein = bmf.set_index("EIN")
    # Primary names are indexed for all methods. SORT_NAME (secondary line) is indexed
    # separately and used only when the last 4 of the tax ID also agree: chapters and
    # honor societies often carry a university's name there.
    idx_nz, idx_ns, sidx_nz, sidx_ns = (defaultdict(set) for _ in range(4))
    for ein, n, sn, z, st in zip(bmf["EIN"], bmf["name_n"], bmf["sort_n"], bmf["zip"], bmf["STATE"]):
        if n:
            idx_nz[(n, z)].add(ein)
            idx_ns[(n, st)].add(ein)
        if sn and sn != n:
            sidx_nz[(sn, z)].add(ein)
            sidx_ns[(sn, st)].add(ein)
    ent_info = defaultdict(lambda: {"zips": set(), "feins": set(), "names": set()})
    for e, z in zip(hub["ent"], hub["zip"]):
        ent_info[e]["zips"].add(z)
    for e, z, f, n in zip(lca["ent"], lca["zip"], lca["fein"], lca["employer_name"]):
        ent_info[e]["zips"].add(z)
        if f:
            ent_info[e]["feins"].add(f)
    for e, n in zip(hub["ent"], hub["hub_name"]):
        ent_info[e]["names"].add(n)
    for e, n in zip(lca["ent"], lca["employer_name"]):
        ent_info[e]["names"].add(n)

    def match(e):
        name_n, state, tax4 = e
        info = ent_info[e]
        # 1. full EIN from the LCA equals an IRS EIN
        hits = [f for f in info["feins"] if f in bmf_ein.index]
        if len(hits) == 1:
            # A mistyped FEIN lands on an unrelated (usually small) organisation, so the
            # names must also resemble each other.
            names = {norm(n) for n in info["names"]} | {name_n}
            sc = max(fuzz.token_set_ratio(a, b) for a in names for b in
                     (bmf_ein.at[hits[0], "name_n"], bmf_ein.at[hits[0], "sort_n"]))
            return hits[0], "ein_exact" if sc >= 60 else "ein_exact_name_differs"
        if not name_n or len(name_n) < 4:
            return None, ""
        ok4 = lambda ein: (not tax4) or ein[-4:] == tax4
        # 2. exact normalized name + ZIP
        c = {ein for z in info["zips"] for ein in idx_nz.get((name_n, z), ())}
        c4 = {ein for ein in c if ok4(ein)}
        if len(c4) == 1:
            return c4.pop(), "name_zip" + ("_ein4" if tax4 else "")
        # 3. exact normalized name + state, unique in state
        c = idx_ns.get((name_n, state), set())
        c4 = {ein for ein in c if ok4(ein)}
        if len(c4) == 1 and (tax4 or len(c) == 1):
            return c4.pop(), "name_state" + ("_ein4" if tax4 else "")
        # 3b. secondary (sort) name + ZIP or state, only with matching last 4 of EIN
        if tax4:
            c = {ein for z in info["zips"] for ein in sidx_nz.get((name_n, z), ()) if ein[-4:] == tax4}
            c |= {ein for ein in sidx_ns.get((name_n, state), ()) if ein[-4:] == tax4}
            if len(c) == 1:
                return c.pop(), "sortname_ein4"
        # 4. last 4 of EIN + ZIP agree and the names are near-identical
        if tax4:
            best = None
            for z in info["zips"]:
                for ein in by4zip.get((tax4, z), ()):
                    sc = fuzz.token_sort_ratio(name_n, bmf_ein.at[ein, "name_n"])
                    if sc >= 90 and (best is None or sc > best[1]):
                        best = (ein, sc)
            if best:
                return best[0], "ein4_zip_fuzzy90"
        return None, ""

    by4zip = defaultdict(list)
    for ein, z in zip(bmf["EIN"], bmf["zip"]):
        by4zip[(ein[-4:], z)].append(ein)
    ent_match = {e: match(e) for e in t["ent"].unique()}
    t["irs_ein"] = t["ent"].map(lambda e: ent_match[e][0])
    t["irs_match_method"] = t["ent"].map(lambda e: ent_match[e][1])
    cols = {"NAME": "irs_name", "CITY": "irs_city", "STATE": "irs_state", "SUBSECTION": "irs_subsection",
            "RULING": "irs_ruling", "ASSET_CD": "irs_asset_cd", "INCOME_CD": "irs_income_cd",
            "REVENUE_AMT": "irs_revenue_amt", "FILING_REQ_CD": "irs_filing_req_cd", "NTEE_CD": "irs_ntee",
            "FOUNDATION": "irs_foundation"}
    irs = bmf.set_index("EIN")[list(cols)].rename(columns=cols)
    t = t.merge(irs, left_on="irs_ein", right_index=True, how="left")
    t["irs_ruling_year"] = t["irs_ruling"].str[:4]
    t["employer"] = t["hub_name"].fillna(t["lca_name"])
    t["zip"] = t["hub_zip"].fillna(t["lca_zip"])

    out_cols = ["fy", "employer", "state", "zip", "tax4", "hub_naics2", "lca_naics", "lca_fein",
                "init_appr", "init_den", "cont_appr_all", "cont_den_all", "chemp_appr", "chemp_den",
                "lca_h1b_filed", "lca_h1b_cert", "lca_e3_filed", "lca_e3_cert", "lca_h1b1_filed", "lca_h1b1_cert",
                "lca_median_wage", "lca_higher_ed_pw_survey",
                "irs_match_method", "irs_ein", "irs_name", "irs_city", "irs_state", "irs_subsection",
                "irs_foundation", "irs_ruling_year", "irs_income_cd", "irs_asset_cd", "irs_revenue_amt",
                "irs_filing_req_cd", "irs_ntee"]
    t = t[out_cols].sort_values(["employer", "state", "fy"], na_position="last")
    for c in ["init_appr", "init_den", "cont_appr_all", "cont_den_all", "chemp_appr", "chemp_den",
              "lca_h1b_filed", "lca_h1b_cert", "lca_e3_filed", "lca_e3_cert", "lca_h1b1_filed", "lca_h1b1_cert"]:
        t[c] = t[c].fillna(0).astype(int)
    t.to_csv(os.path.join(HERE, "employers.csv"), index=False)

    # ---- hand-check sample: 50 random entities matched by name (not by full EIN)
    m = t[t["irs_match_method"].str.len() > 0].drop_duplicates(["employer", "state", "tax4", "irs_ein"])
    m.groupby("irs_match_method").size().to_json(os.path.join(HERE, "match_methods.json"))
    nm = m[~m["irs_match_method"].str.startswith("ein_exact")].sample(50, random_state=20261206)
    nm[["employer", "state", "zip", "tax4", "hub_naics2", "lca_naics", "irs_match_method", "irs_ein", "irs_name",
        "irs_city", "irs_state", "irs_subsection", "irs_ntee"]].to_csv(os.path.join(HERE, "matches_sample.csv"), index=False)
    em = m[m["irs_match_method"] == "ein_exact"].sample(min(20, (m["irs_match_method"] == "ein_exact").sum()),
                                                        random_state=20261206)
    em[["employer", "state", "zip", "lca_fein", "irs_ein", "irs_name", "irs_city", "irs_state", "irs_subsection"]].to_csv(
        os.path.join(HERE, "matches_sample_ein.csv"), index=False)

    summarize(t)


def band(income_cd, asset_cd):
    """IRS size band from the BMF income code (latest return on file, not the petition year).

    Income code 0 means the BMF carries no income figure: 990-N filers, churches, government
    units, group members and new organisations, but also some large universities. It is
    not a size band.
    """
    return {"0": "z_no_income_data", "1": "b_under_100k", "2": "b_under_100k", "3": "b_under_100k",
            "4": "c_100k_500k", "5": "d_500k_1m", "6": "e_1m_5m", "7": "f_5m_50m", "8": "f_5m_50m",
            "9": "g_50m_plus"}.get(str(income_cd), "z_no_income_data")


def small_both(income_cd, asset_cd):
    """Income and assets both under $500k (codes 1-4), so a single odd year is less likely to mislabel a large org."""
    return str(income_cd) in "1234" and str(asset_cd) in "01234" and str(income_cd) != ""


# Matched employers whose BMF size figures do not describe the petitioner, found by
# reading every small-band filer (see FINDINGS.md). Public universities and school
# districts share an EIN with a small BMF record; Weber School District's LCA FEIN
# points at a sheet-metal union.
EXCLUDE_FROM_SIZE_BANDS = {
    "470049123": "Board of Regents of the University of Nebraska (state university)",
    "826000945": "University of Idaho (state university)",
    "640744716": "Vicksburg Warren School District (public school district)",
    "876000053": "Weber School District; FEIN matches an unrelated union",
}


def rate(a, d):
    return round(d / (a + d), 4) if a + d else None


def summarize(t):
    s = {}
    s["rows"] = len(t)
    hub_any = (t[["init_appr", "init_den", "cont_appr_all", "cont_den_all"]].sum(axis=1) > 0)
    lca_any = (t[["lca_h1b_filed", "lca_e3_filed", "lca_h1b1_filed"]].sum(axis=1) > 0)
    s["rows_with_hub"] = int(hub_any.sum())
    s["rows_with_lca"] = int(lca_any.sum())
    s["rows_with_both"] = int((hub_any & lca_any).sum())
    s["all_employers_initial"] = {}
    for label, yrs in (("FY2019-26", range(2019, 2027)), ("FY2021-26", range(2021, 2027))):
        g = t[t["fy"].isin(yrs)]
        a, d = int(g["init_appr"].sum()), int(g["init_den"].sum())
        s["all_employers_initial"][label] = dict(appr=a, den=d, den_rate=rate(a, d))
    # baseline: all employers whose FY2019-26 initial petitions total 1-10 (small petitioners)
    t = t.copy()
    t["ekey"] = t["employer"].fillna("") + "|" + t["state"].fillna("") + "|" + t["tax4"].fillna("").astype(str)
    tot = t.groupby("ekey")[["init_appr", "init_den"]].sum().sum(axis=1)
    for label, lo, hi in (("1-10", 1, 10), ("11-100", 11, 100), ("over_100", 101, 10**9)):
        keys = set(tot[(tot >= lo) & (tot <= hi)].index)
        for ylabel, yrs in (("FY2019-26", range(2019, 2027)), ("FY2021-26", range(2021, 2027))):
            g = t[t["ekey"].isin(keys) & t["fy"].isin(yrs)]
            a, d = int(g["init_appr"].sum()), int(g["init_den"].sum())
            s.setdefault("all_employers_by_initial_volume", []).append(dict(
                initial_petitions_FY2019_26=label, years=ylabel, employers=len(keys), appr=a, den=d, den_rate=rate(a, d)))
    m = t[t["irs_ein"].notna() & ~t["irs_ein"].isin(EXCLUDE_FROM_SIZE_BANDS)
          & (t["irs_match_method"] != "ein_exact_name_differs")].copy()
    s["excluded_from_size_bands"] = EXCLUDE_FROM_SIZE_BANDS
    m["band"] = [band(i, a) for i, a in zip(m["irs_income_cd"], m["irs_asset_cd"])]
    m["small_both"] = [small_both(i, a) for i, a in zip(m["irs_income_cd"], m["irs_asset_cd"])]
    m.loc[m["small_both"], "band2"] = "s_income_and_assets_under_500k"
    m["c3"] = m["irs_subsection"] == "03"
    rows = []
    for (b, yrs_label), g in [((b, lbl), m[((m["band"] == b) | (m["band2"] == b)) & m["fy"].isin(yrs)])
                              for b in sorted(m["band"].unique()) + ["s_income_and_assets_under_500k"]
                              for lbl, yrs in (("FY2019-26", range(2019, 2027)), ("FY2021-26", range(2021, 2027)))]:
        a, d = int(g["init_appr"].sum()), int(g["init_den"].sum())
        filers = g[(g["init_appr"] + g["init_den"]) > 0]
        rows.append(dict(band=b, years=yrs_label, init_appr=a, init_den=d, den_rate=rate(a, d),
                         employers_with_initial=int(filers["irs_ein"].nunique()),
                         employers_with_any_initial_denial=int(filers[filers["init_den"] > 0]["irs_ein"].nunique()),
                         share_c3=round(float(g["c3"].mean()), 3) if len(g) else None))
    s["matched_by_band"] = rows
    # matched nonprofits (any subsection) by band with any LCA, per year and visa class
    by_year = {}
    for fy, g in m.groupby("fy"):
        by_year[int(fy)] = {}
        for b in ("b_under_100k", "c_100k_500k", "s_income_and_assets_under_500k", "z_no_income_data"):
            gg = g[(g["band"] == b) | (g["band2"] == b)]
            d = {vc: int(gg.loc[gg[f"lca_{vc}_filed"] > 0, "irs_ein"].nunique()) for vc in ("h1b", "e3", "h1b1")}
            d["any"] = int(gg.loc[(gg[["lca_h1b_filed", "lca_e3_filed", "lca_h1b1_filed"]].sum(axis=1) > 0), "irs_ein"].nunique())
            by_year[int(fy)][b] = d
    s["small_band_lca_filers_by_year"] = by_year
    s["matched_rows_by_method"] = t["irs_match_method"].fillna("").value_counts().to_dict()
    s["matched_employers_by_method"] = m.drop_duplicates("irs_ein")["irs_match_method"].value_counts().to_dict()
    s["higher_ed_pw_rows"] = int(t["lca_higher_ed_pw_survey"].fillna(False).astype(bool).sum())
    # every matched employer in the two smallest bands, for hand inspection
    small = m[m["band"].isin(["b_under_100k", "c_100k_500k"])]
    agg = small.groupby("irs_ein").agg(
        employer=("employer", "first"), state=("state", "first"), irs_name=("irs_name", "first"),
        irs_city=("irs_city", "first"), band=("band", "first"), small_both=("small_both", "first"),
        income_cd=("irs_income_cd", "first"), asset_cd=("irs_asset_cd", "first"), revenue=("irs_revenue_amt", "first"), method=("irs_match_method", "first"),
        subsection=("irs_subsection", "first"), ntee=("irs_ntee", "first"), ruling_year=("irs_ruling_year", "first"),
        init_appr=("init_appr", "sum"), init_den=("init_den", "sum"), cont_appr=("cont_appr_all", "sum"),
        lca_h1b=("lca_h1b_filed", "sum"), lca_e3=("lca_e3_filed", "sum"), lca_h1b1=("lca_h1b1_filed", "sum"),
        lca_naics=("lca_naics", "first"), years=("fy", lambda x: ",".join(str(int(v)) for v in sorted(set(x)))))
    agg.sort_values(["band", "init_den", "init_appr"], ascending=[True, False, False]).to_csv(
        os.path.join(HERE, "small_band_filers.csv"))
    with open(os.path.join(HERE, "summary.json"), "w") as f:
        json.dump(s, f, indent=1, default=str)
    print(json.dumps(s, indent=1, default=str))


if __name__ == "__main__":
    if "--summary" in sys.argv:
        summarize(pd.read_csv(os.path.join(HERE, "employers.csv"), dtype={
            "irs_income_cd": str, "irs_filing_req_cd": str, "irs_subsection": str, "irs_ein": str,
            "zip": str, "tax4": str, "irs_asset_cd": str, "lca_naics": str}, low_memory=False))
    else:
        main()
