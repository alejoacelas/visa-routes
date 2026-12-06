# Do small nonprofits file for work visas, and do they get denied more?

**Yes to both, on thin evidence.** Each year, a few dozen to about 150 nonprofits with income under $500,000 file a Labor Condition Application (LCA). Almost all of these are for H-1B. E-3 filers number 0 to 13 a year and H-1B1 filers 0 to 7. For FY2021–26, USCIS denied **23 of 145** first-time H-1B workers (16%) at matched nonprofits with income under $100,000. The rate was **30 of 355** (8%) at $100,000–$499,999. Across all employers it was **3.0%**, and **4.3%** at small petitioners filing 1–10 first-time H-1Bs over FY2019–26. Large nonprofits ($50M+) were denied **1.5%**. Rates in the two smallest bands come from 70 and 209 employers. One employer accounts for 6 of the 23 under-$100k denials. The 95% interval for 16% is about 11–23% before allowing for clustering by employer, so treat it as "several times the base rate" rather than a point value.

## What each file is

| File | One row is | Years | Rows | Check against a published total |
|---|---|---|---|---|
| USCIS H-1B Employer Data Hub (`raw/uscis/tableau/`, crosstab export of the Tableau view) | employer × address × tax-ID last 4 × NAICS × fiscal year of first decision, with counts of **workers** approved and denied in six petition types | FY2009–FY2026 downloaded; FY2019–26 used | 56,000–65,000 employer rows a year (FY2025: 62,483) | FY2025 totals 406,347 approved and 8,925 denied. The USCIS I-129 H-1B report for FY2025 gives 406,349 and 8,926. |
| Archived Hub CSVs (`raw/uscis/h1b_datahubexport-YYYY.csv`) | same, but with only Initial and Continuing | FY2009–FY2023 (FY2023 file is partial: 38,315 initial approvals) | ~33,000–60,000 a year | FY2019 Initial 132,967 approved and 35,633 denied. The Tableau export has New Employment at 132,184 and 35,507. So "Initial" means New Employment. |
| DOL OFLC LCA disclosure, via `Nason/dol-visas-database` (`raw/hf/dol_visas.duckdb`, 3.9 GB, SHA-256 matches the dataset card) | one LCA (H-1B, H-1B1 or E-3) per disclosure-file appearance; we keep the latest appearance of each case | FY2019–FY2026 Q4 | 4.53 M latest-appearance cases (FY2025: 583,319, of them 569,622 H-1B, 9,976 E-3, 3,721 H-1B1) | Three DOL quarter files (FY2020 Q1, FY2023 Q2, FY2026 Q1), downloaded from dol.gov through the browser, match the stacked copy exactly. Rows, visa class × status cells and worker positions agree; only the label "Certified - Withdrawn" is spelled differently ([spotcheck_lca.out](spotcheck_lca.out)). DOL's FY2025 Selected Statistics gives 594,819 determinations; the four FY2025 files hold 596,552 rows. Q2–Q4 match exactly. The Q1 file has 1,733 more rows than published. |
| USCIS I-129 quarterly reports by classification (`raw/i129/`) | month × classification (H-1B, H-2A, H-2B, L, O, P, R-1, TN): received, approved, denied, RFE | FY2017–FY2026 Q3 | 10 classification sheets per file | FY2025 class approvals sum to 555,634. The all-forms report gives 568,759 I-129 approvals (98%). Denials do **not** reconcile: the class sheets sum to 16,948 against 93,120 I-129 denials in the all-forms report. I could not find the reason. E-3 and H-1B1 have no sheet. |
| IRS Exempt Organizations BMF (read from `../../sevis/hosts/raw/eo1–4.csv`, downloaded by the other agent, not copied) | one exempt organisation (EIN) as of the December 2026 extract | current snapshot only | 1,984,891 (1,659,108 in 501(c)(3)) | IRS Data Book FY2025 Table 2-6: 1,596,231 501(c)(3) organisations at 30 Sep 2025. The BMF is 4% higher 14 months later. |

**O-1 and other classes:** I found no public employer-level or petition-level O-1 data. USCIS publishes O only in aggregate: FY2025 had 29,733 approved and 1,948 denied (6.1%), O-1 and O-2 combined. The American Immigration Council has a 2018 FOIA request for all I-129 records by petitioner, but its page links no released data.

## The table

[`build.py`](build.py) writes `employers.csv`: one row per employer and fiscal year for FY2019–26, 642,152 rows. At 86 MB the file is git-ignored; rerun the script to rebuild it. An employer is a normalised name plus state plus the last 4 of the tax ID. Hub rows and LCA rows join on that key. LCAs from before FY2024 carry no FEIN; they join a Hub employer when exactly one shares the name and state. Petitions and LCAs fall in different years for the same hire, so read the counts side by side rather than as one hire.

- **H-1B:** `init_*` is the Hub's New Employment, the closest match to a new hire from abroad. `cont_*_all` covers the other five types; `chemp_*` is change of employer. All counts are workers, not petitions.
- **LCA:** `lca_{h1b,e3,h1b1}_filed` counts all statuses; `_cert` counts certified plus certified-withdrawn, which is how DOL reports certified. `lca_median_wage` is the median annualised offered wage on certified LCAs.
- **Cap-exempt proxy:** DOL's layouts have **no cap-exempt or ACWIA field**. I checked the FY2019 layout, which has `PW_OTHER_SOURCE_1`, `PW_SURVEY_PUBLISHER_1` and `PW_SURVEY_NAME_1`, and the FY2020 and FY2026 Q4 layouts, which have `PW_OTHER_SOURCE` (CBA/DBA/SCA/Other-Survey), `PW_SURVEY_PUBLISHER` and `PW_SURVEY_NAME`. An employer using OFLC's ACWIA higher-education wage leaves no trace. `lca_higher_ed_pw_survey` is set when any LCA cites a higher-education salary survey in those free-text fields (mostly CUPA-HR). It flags 1,574 employer-years, so it is a weak proxy.
- **IRS match** (`irs_match_method`), strictest first:
  1. `ein_exact`: the LCA's full FEIN, FY2024 onward, equals an IRS EIN and the names resemble each other (token-set score ≥ 60). 7,816 employers.
  2. `name_zip` / `name_state`: exact normalised name plus ZIP, or plus state when only one such organisation exists in the state. The `_ein4` variants also require the IRS EIN to end in the Hub's tax-ID digits.
  3. `sortname_ein4`: the IRS secondary name, only with agreeing last 4.
  4. `ein4_zip_fuzzy90`: last 4 and ZIP agree and the names score ≥ 90.

  A mismatched FEIN gets `ein_exact_name_differs` (818 rows), stays in the table and is left out of the size bands.

**Match error rate:** I read 50 random name-based matches ([matches_sample.csv](matches_sample.csv)). **0 of 50 were wrong** (95% upper bound about 7%). In 2 of them the name and EIN digits agree but the city differs, so I could not confirm them. All 20 sampled `ein_exact` matches were right ([matches_sample_ein.csv](matches_sample_ein.csv)). An earlier version indexed IRS secondary names with no tax-ID check, and 3 of 50 matches were wrong: university names on honor-society chapters. That rule now requires the last 4.

## Denial rate for first-time H-1B workers by IRS income band

Income band comes from the BMF's income code, taken from the latest return on file, not the petition year. Bands are pooled across subsections; 96–99% of matched rows are 501(c)(3).

| Band | FY2021–26 approved / denied | Denial rate | Employers with any first-time H-1B (with a denial) | FY2019–26 rate |
|---|---|---|---|---|
| Income $1–99,999 | 122 / 23 | 15.9% | 70 (17) | 18.6% (32 of 172) |
| $100k–499,999 | 325 / 30 | 8.5% | 209 (26) | 11.5% |
| $500k–999,999 | 235 / 30 | 11.3% | 187 (26) | 11.8% |
| $1M–4.99M | 2,377 / 109 | 4.4% | 838 (83) | 5.1% |
| $5M–49.9M | 5,704 / 262 | 4.4% | 2,018 (213) | 5.1% |
| $50M+ | 50,658 / 752 | 1.5% | 2,448 (376) | 1.7% |
| No income figure in BMF (code 0) | 15,073 / 208 | 1.4% | 597 (116) | 1.4% |
| Income **and** assets under $500k | 359 / 45 | 11.1% | 221 (35) | 14.3% |
| **All employers** | 749,496 / 23,005 | **3.0%** | | 7.1% |
| All employers with 1–10 first-time H-1Bs over FY2019–26 | 170,600 / 7,692 | 4.3% | 129,092 | 7.8% |

FY2019–20 rates run higher for every group: those years carry USCIS's 2018–2020 denial spike. FY2021–26 is the better guide to current practice.

**How thin the small bands are:** under $100k is 70 employers and 145 workers. Resilience Healthcare Chicago Graduate Education Foundation alone has 6 of the 23 denials. The remaining 17 denials are spread over 16 employers, most with 1 or 2 petitions. Before computing these rates I read every matched filer in the two smallest bands ([small_band_filers.csv](small_band_filers.csv)). Four employers were removed because the BMF row does not describe the petitioner. They are listed in `build.py`; they include the University of Nebraska regents, whose 542 approvals had put the under-$100k band at 6%.

Some large organisations still sit in small bands because one year's figures were small. For example, Redwood Research reported $22,060 revenue against $6.6M in assets. The "income and assets under $500k" row screens most of these out, and its rate (11%) sits between the two income bands.

## Nonprofits in the smallest bands filing any LCA, per year

Each count is a distinct matched organisation with at least one LCA in the fiscal year, after the same exclusions.

| FY | Income under $100k: H-1B / E-3 / H-1B1 (any) | $100k–499k: H-1B / E-3 / H-1B1 (any) |
|---|---|---|
| 2019 | 27 / 4 / 1 (32) | 54 / 6 / 3 (62) |
| 2020 | 21 / 2 / 2 (25) | 60 / 8 / 3 (71) |
| 2021 | 11 / 0 / 3 (14) | 53 / 10 / 4 (66) |
| 2022 | 26 / 3 / 2 (30) | 58 / 9 / 2 (68) |
| 2023 | 22 / 0 / 0 (22) | 71 / 9 / 6 (84) |
| 2024 | 33 / 1 / 0 (34) | 83 / 12 / 6 (101) |
| 2025 | 45 / 2 / 1 (47) | 130 / 13 / 7 (150) |
| 2026 | 37 / 0 / 1 (38) | 89 / 11 / 5 (104) |

The rise from FY2024 is at least partly a matching artefact. LCAs carry a full FEIN only from FY2024, so earlier years rely on name matches and miss more organisations. Do not read it as growth. Organisations with no income figure in the BMF (990-N filers, churches, new organisations, government units) are a separate group, about 200–520 a year, mostly H-1B.

## What the data cannot show

- **Cap-exempt status.** Neither the Hub nor the LCA files say whether a petition was cap-exempt. Nonprofit status here comes from the IRS match. No field records whether USCIS accepted an employer as "affiliated with" a university or as a nonprofit research organisation.
- **Petitions withdrawn or never filed.** The Hub counts only first decisions on adjudicated petitions; withdrawals, revocations and appeals are excluded. LCAs that never became petitions cannot be followed to USCIS. Employers that considered H-1B and gave up leave no record.
- **O-1, E-3 and H-1B1 outcomes per employer.** There are no public USCIS denials per employer for these. E-3 and H-1B1 are mostly decided at consulates, and the LCA is the only employer-level trace.
- **Size at the time of filing.** The BMF is a December 2026 snapshot. A nonprofit that was tiny in 2019 and large now sits in the large band, and the reverse also happens.
- **Unmatched nonprofits.** About 11,900 matched organisations account for about 9% of first-time H-1B approvals. Nonprofits whose petition name differs from their IRS name are missed. Tiny ones may be missed more often, which would bias the small bands in an unknown direction.
- **Why petitions were denied.** Whether denials at small nonprofits reflect the employer's size, the job, the beneficiary or attorney quality is not in the data.

## Reproduce

Downloads are in git-ignored `raw/` (4.1 GB). The Hub years came from `https://bigdataanalyticspub-sb.uscis.dhs.gov/views/H1BEmployerDataHub-Final/H1BPublic.csv?Fiscal%20Year%20%20%20=YYYY` (three spaces in the filter name). dol.gov returns 403 to scripts, so the three DOL quarter files, the record layouts and the Selected Statistics were fetched inside a browser tab.

    uv run --with duckdb --with pandas --with rapidfuzz python -I build.py            # employers.csv, samples, summary.json (~2–8 min)
    uv run --with duckdb --with pandas --with rapidfuzz python -I build.py --summary  # summary only, from employers.csv
    uv run --with openpyxl --with duckdb python -I spotcheck_lca.py raw/hf/dol_visas.duckdb raw/lca/LCA_*.xlsx
