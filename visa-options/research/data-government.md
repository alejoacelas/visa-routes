# Government data bearing on the visa choice (checked 2026-12-05)

Scope: official US government datasets (State/ECA, DHS/ICE/SEVP, CBP, USCIS, DOL, GAO, OIG, Federal Register). For each: what it measures, granularity, latest period, format, the decision question it informs, how directly, processing effort, and one number relevant to a ~6-month foreign researcher/expert hosted by a tiny SF nonprofit.

Access friction on 2026-12-05: j1visa.state.gov returned HTTP 503 to curl, to a real Chrome and to Exa's crawler, so the sponsor list and the J-1 flyers were read from Wayback Machine copies (snapshots dated 2026-09 to 2026-11). travel.state.gov and its mirror adoption.state.gov return 403 to scripts; their PDFs were read through Exa's cache or Wayback. uscis.gov and ice.gov download normally.

Numbers marked "pulled" were read by me from the file named. Numbers marked "secondary" come from a non-government summary of the government file and were not re-checked against the file.

## A. J-1 (BridgeUSA) programme data

### A1. BridgeUSA category flyers, calendar 2025 (State/ECA)
- URL pattern: `https://j1visa.state.gov/wp-content/uploads/2026/04/2025-<Category>-Exchange-Visitors-CY-Flyer.pdf` (Specialist, Short-Term-Scholar, Research-Scholar-Student, Intern, Trainee, Professor...). Index page: https://j1visa.state.gov/facts-and-figures-2015-2025/
- Measures: new exchange visitors per category in CY2025, top 20 sending countries, top 20 US destination states.
- Granularity: category x country (top 20) and category x state (top 20). Annual. Latest: CY2025 (published April 2026). Earlier years: 2015-2024 flyers on the same page.
- Format: one-page PDF per category. Effort: trivial.
- Informs: whether the route is used at scale, whether California hosts it, which nationalities use it. Direct for volume, proxy for small-host use.
- Pulled (2025 new participants, California share):
  - Specialist: 1,148 total; California 103; top senders Malaysia 150, Israel 111, Japan 67, Mexico 67, India 57.
  - Short-Term Scholar: 11,188; California 2,340.
  - Research Scholar: 17,622; California 3,211; China 4,129, South Korea 2,198, India 1,588.
  - Intern: 16,877; California 3,265. Trainee: 8,605; California 1,053.
- Takeaway: Specialist is a tiny category (about 1,100 new people a year nationwide, about 100 in California). Research Scholar and Short-Term Scholar are 10-15x bigger but dominated by universities.

### A2. Participant and Sponsor Totals by programme and state (State/ECA)
- URL: https://j1visa.state.gov/basics/facts-and-figures/participant-and-sponsor-totals-2019 (Wayback 2025-06-18)
- Measures: participants and the number of distinct sponsors placing people, per category per state.
- Latest found: 2019 only (no later edition located). Format: HTML table. Effort: low (parse HTML).
- Informs: how many sponsors actually place people in California in each category, which is the best proxy available for "how many sponsors could we approach".
- Pulled (2019, California): Specialist 101 participants through 17 sponsors; Research Scholar 5,487 through 109 sponsors; Short-Term Scholar 3,499 through 92; Trainee 1,789 through 60; Professor 95 through 27. Nationally in 2019 Specialist had 1,458 participants.
- Directness: direct for sponsor counts, but six years old.

### A3. Designated Sponsor List (State/ECA)
- URL: https://j1visa.state.gov/participants/how-to-apply/sponsor-search/
- Measures: every designated sponsor, one row per sponsor x category, with address, state, phone, website.
- Format: WordPress wpDataTables table (table_id 45), server-side paged through `wp-admin/admin-ajax.php?action=get_wdtable&table_id=45`. There is no CSV/Excel export button and no documented API. When the site is up, a POST to that endpoint with `length=-1` should return the whole table as JSON (untested because the site was down).
- Informs: how many sponsors are designated for Specialist, Research Scholar and Short-Term Scholar, and which ones are non-university (umbrella) sponsors.
- Number: State says "nearly 1,450" designated sponsors in total (Report to Congress, July 2025). A per-category count could not be pulled on 2026-12-05: the live site was down and the cached copy holds only the first 100 rows (of these, 7 Specialist, 15 Research Scholar, 15 Short-Term Scholar rows).
- Effort: low once the site responds. Worth re-running.

### A4. SEVIS by the Numbers 2024 + Top 500 Program Sponsors of New Exchange Visitors (DHS/ICE SEVP)
- URLs: https://www.ice.gov/doclib/sevis/btn/25_0605_2024-sevis-btn.pdf ; https://www.ice.gov/doclib/sevis/btn/2024/2024_Top500_ProgramSponorsNewExchangeVisitors.pdf
- Measures: total J-1 exchange visitors (all categories); new J-1s per sponsor for the top 500 sponsors.
- Latest: CY2024 (published June 2025). No 2025 edition found. Format: PDF. Effort: low.
- Informs: the throughput of the umbrella sponsors Mox-style hosts use, and how small most sponsors are.
- Pulled: J-1 exchange visitors 300,940 in 2024. Sponsor 500 on the list had 31 new exchange visitors, so roughly 950 of the ~1,450 sponsors bring in fewer than about 31 people a year. Umbrella sponsors (all categories combined, 2024 new EVs): Cultural Exchange Network (CENET) 2,420; Cultural Vistas 2,936; Spirit Cultural Exchange 2,651; American Immigration Council 452; AIESEC US 422; Center for International Career Development 167; Institute of International Education 543. University of California, San Francisco 350; Stanford 1,436.
- Directness: proxy. Counts mix categories (a sponsor's Specialist volume is not separated).

### A5. Report to Congress on the J-1 Visa Program (State, July 2025)
- URL: https://www.state.gov/wp-content/uploads/2025/08/Tab-1-Report-to-Congress-on-the-J-1-Visa-Program-Accessible-7.30.2025.pdf
- Measures: oversight structure, sponsor designation rules, sponsor count. PDF, narrative.
- Number: "nearly 1,450 entities" designated; sponsors need 3 years' exchange experience and an audit to be designated (why Forward Pass cannot become its own sponsor).
- Directness: order of magnitude.

### A6. Compliance Reviews and Sanction Actions (State/ECA)
- URL: https://j1visa.state.gov/regulations-compliance/compliance-reviews-and-sanction-actions
- Measures: sanctions imposed on sponsors (reprimand, probation, corrective action plan, reduced DS-2019 allotment, suspension, revocation).
- Status: page down on 2026-12-05; I could not confirm it still lists individual sanctioned sponsors. Informs whether an umbrella sponsor has a compliance record. Proxy.

### A7. Older oversight audits of J-1 (GAO, State OIG)
- GAO-06-106 (2005, oversight of Trainee and Summer Work Travel), GAO-15-265 (2015, Summer Work Travel), State OIG ISP-C-13-51 (2013 compliance follow-up on 78 recommendations from the 2012 ECA inspection), State OIG 2000 audit 00-CI-028.
- No GAO or OIG audit of the Specialist, Research Scholar or Short-Term Scholar categories, or of umbrella sponsors placing at small hosts, was found from 2016 onward. Informs regulatory risk only indirectly.

### A8. INA 212(e) waiver recommendation statistics (State Visa Office)
- URL pattern: `https://travel.state.gov/content/dam/visas/Statistics/Non-Immigrant-Statistics/waivers/INA%20212(e)%20Waiver%20Recommendations%20-%20Fiscal%20Year%202021.pdf` (FY2010-FY2021 found).
- Measures: waiver recommendations by basis (No Objection Statement, hardship, persecution, Interested Government Agency) and favourable vs unfavourable.
- Latest found: FY2021. PDF. Effort: low.
- Secondary/unverified totals: about 7,300 recommendations in FY2021 and about 7,400 in FY2019, almost all favourable, mostly No Objection Statements.
- Informs: if a J-1 participant becomes subject to the two-year home-residence rule, waivers are routine and almost always favourable. Proxy (no processing times; nothing for FY2022 onward).

### A9. Exchange Visitor Skills List (State, Federal Register 2024)
- Measures: the 44 countries/areas and fields that trigger 212(e) by skills. Federal Register notice; CRS IF13350 summarises it. Direct for "which nationalities get the two-year rule". Effort: look up per country.

## B. Visa issuance, refusal and processing

### B1. Report of the Visa Office, Table XVB: NIV issued by classification (State)
- URL: https://travel.state.gov/content/dam/visas/Statistics/AnnualReports/FY2024AnnualReport/Table%20XVB.pdf
- Measures: issuances by visa class, FY2020-2024. Latest: FY2024 (FY2025 report not published as of 2026-12-05). PDF.
- Number: J-1 visas issued FY2024: 322,820; O-1 19,457; H-1B1 3,070; E-3 3,933.

### B2. NIV Workload by Visa Category (State)
- URL: https://travel.state.gov/content/dam/visas/Statistics/Non-Immigrant-Statistics/NIVWorkload/FY%202024NIVWorkloadbyVisaCategory.pdf
- Measures: issued, refused, total applications per visa class. Latest FY2024. PDF. Effort: trivial.
- Informs: raw (unadjusted) refusal odds by class. Direct at class level, not by nationality.
- Pulled (FY2024 refused / applications): J-1 39,747 / 362,567 (11.0%); O-1 1,212 / 20,669 (5.9%); H-1B 6,298 / 225,957 (2.8%); E-3 96 / 4,029 (2.4%); H-1B1 218 / 3,288 (6.6%); B-1/B-2 2,497,104 / 8,995,108 (27.8%).
- Caveat: refusals include 221(g) refusals later overcome, so these overstate final denial.

### B3. Monthly NIV issuances by nationality and class, and by post and class (State)
- URLs: https://travel.state.gov/content/travel/en/legal/visa-law0/visa-statistics/nonimmigrant-visa-statistics/monthly-nonimmigrant-visa-issuances.html ; files like `.../MonthlyNIVIssuances/FEBRUARY%202026%20-%20NIV%20Issuances%20by%20Post%20and%20Visa%20Class.pdf`
- Measures: issuances per month by nationality x class and by consular post x class. Latest indexed: February 2026 (later months may exist). PDF. Effort: medium (12 PDFs a year; State warns monthly figures do not sum exactly to annual).
- Informs: whether a given nationality or post actually issues J-1, O-1, E-3, H-1B1, TN in volume. Direct.
- Number (sum of 12 FY2025 monthly files, computed by the other agent in `sources/nationality/fy2025-niv-issuance-sums.csv`): J-1 292,742; O-1 20,015; H-1B 214,596; E-3 initial 3,758; H-1B1 3,009 (Chile 2,022, Singapore 987); TN 16,877 (Mexico 16,762).

### B4. B visa adjusted refusal rates by nationality (State)
- URL: https://travel.state.gov/content/dam/visas/Statistics/Non-Immigrant-Statistics/RefusalRates/FY25.pdf (plus multi-year FY2006-FY2025 table)
- Measures: adjusted refusal rate for B visas by nationality. Latest FY2025. PDF. Effort: trivial.
- Informs: B-1/B-2 approval odds per nationality, and a rough proxy for 214(b) intent scrutiny in J-1 interviews (J-1 has no published per-nationality refusal rate). Direct for B, proxy for J.
- Pulled (FY2025): Argentina 7.47%, Brazil 14.87%, China 20.21%, India 22.04%, Philippines 30.76%, Colombia 32.84%, Pakistan 52.32%, Nigeria 57.00%, Ghana 64.34%, Kenya 68.23%, Bangladesh 61.45%.

### B5. Visa ineligibilities by INA ground (Report of the Visa Office Table XIX, State)
- URL: https://travel.state.gov/content/dam/visas/Statistics/AnnualReports/FY2024AnnualReport/Table%20XIX.pdf
- Measures: ineligibility findings and the number later overcome, by legal ground, immigrant vs nonimmigrant. Latest FY2024. PDF (4 pages).
- Informs: how common 221(g) administrative refusals are and how often they clear; how final 214(b) refusals are. Direct worldwide, no breakdown by class or nationality.
- Pulled (FY2024, nonimmigrant): 221(g) findings 809,735, overcome 672,461 (83%). 214(b) findings 3,010,544, overcome 11,910 (0.4%). 212(e) (former exchange visitor) 53 findings.
- No dataset gives administrative-processing durations.

### B6. Global Visa Wait Times (State)
- URL: https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html
- Measures: next available interview by post, split into B1/B2, F/M/J and petition-based (H/L/O/P/Q). Updated roughly monthly; last update seen 21 Oct 2026. Web table, current snapshot only.
- History: State keeps no public archive. Since April 2025 it reports next-available appointment instead of average wait, so earlier series are not comparable. Wayback captures are patchy. A third-party snapshot (visainterviews.com, 2026-11-24) is already saved in `sources/crosscutting/visainterviews-wait-times-dataset.md`.
- Informs: whether a J-1/O-1 interview can happen inside a 6-month planning window. Direct.
- Example: Accra, F/M/J next available 10 months; petition-based 6 months. Abidjan F/M/J 0.5 month.

### B7. GAO-26-107902, Nonimmigrant Visas: staffing and wait times (GAO, 28 Sep 2026)
- URL: https://files.gao.gov/reports/GAO-26-107902/index.html
- Measures: average visitor-visa interview wait by country FY2019, FY2024, FY2025; consular staffing. HTML/PDF.
- Pulled: average visitor-visa wait 201 days in FY2025 (246 in FY2024, 26 in FY2019); 65 of 205 posts over 90 days in FY2025; Colombia 597 days, Turkey 489, Canada 475, India 346, Mexico 283, China 34, Brazil 32. Consular officers on NIV work fell from 1,342 (FY2024) to 904 (FY2025).
- Informs: B-visa timing directly; J/O interview capacity indirectly (same consular staff).

## C. Admissions, overstays and enforcement (DHS/CBP)

### C1. CBP Entry/Exit Overstay Report, FY2024 data (published as the "FY2025 Report to Congress", July 2025)
- URL (copy): https://cis.org/sites/default/files/2026-04/25_0716_cbp_entry-exit-overstay-report-fy25.pdf ; DHS hosts earlier editions on dhs.gov.
- Measures: expected departures and overstay rates by admission type and by country; F/M/J split. PDF with country tables. Effort: medium.
- Informs: which nationalities face overstay-driven restrictions (the 2025 travel ban and visa-bond country lists cite these rates), and J-1 compliance as a class. Direct for nationality risk.
- Pulled (FY2024): J total overstay rate 3.03% (in-country 2.44%) of 436,743 J expected departures; Visa Waiver Program visitors 0.49%; non-VWP B visitors 2.33%; all nonimmigrants 1.15%.

### C2. DHS OHSS Yearbook, nonimmigrant admissions by class (Table 26) and by country (Table 29)
- URL: https://ohss.dhs.gov/topics/immigration/yearbook/2024/table26
- Measures: I-94 admissions per year by class and by country. Latest FY2024. Web/Excel.
- Pulled: exchange visitor admissions FY2024 586,390 (admissions count entries, not people).
- Directness: order of magnitude.

### C3. NTTO I-94 Arrivals Program (Commerce/NTTO, data from CBP ADIS)
- URL: https://www.trade.gov/i-94-arrivals-program
- Measures: monthly overseas arrivals by country of residence/citizenship and visa type, but only for business, pleasure and student classes (B-1, B-2, WB, WT, F, M). No J or O.
- Informs: ESTA (WB/WT) vs B volumes by country. Proxy. Effort: medium (Excel).

### C4. ESTA denial rates (CBP)
- No regular publication. Latest official figures found: CBP testimony to House Homeland Security (May 2022): 0.56% of applications denied in FY2018, 0.80% FY2019, 1.18% FY2020.
- Informs: ESTA is near-automatic for eligible nationals; the risk for a 6-month stay is at the border, not at the application. Proxy.

### C5. Visa revocations (State statements, not a dataset)
- State said it revoked more than 100,000 visas in 2025, over twice the 40,000 of 2024, including about 8,000 students and 2,500 "specialized workers"; later statements cite 175,000 since January 2025. Press statements only, no category breakdown. Order of magnitude for revocation risk.

### C6. Travel ban (Proclamation 10998) counts
- The proclamation text and country lists are in the Federal Register (2025-23570). No published count of national-interest exceptions granted. FY2024 Table XIX shows 212(f) nonimmigrant findings 1,102 (before the current ban).

## D. Petition-based options (USCIS, DOL)

### D1. USCIS I-129 quarterly reports by classification (O, H-1B, L) and the AIC analysis built on them
- USCIS data library: https://www.uscis.gov/tools/reports-and-studies/immigration-forms-data ; AIC FY2016-FY2025 analysis: https://www.americanimmigrationcouncil.org/report/uscis-nonimmigrant-workers/
- Measures: receipts, approvals, denials, RFEs per quarter. Latest: FY2026 Q3 (secondary reports). PDF/Excel.
- Informs: O-1 approval odds and processing time. Direct at class level; no split by petitioner size.
- Secondary: O-1 approval rate 93.9% in FY2025 (Manifest Law, from USCIS data). FY2026 Q3, O category (O-1 plus O-2): 8,759 completions, 7,970 approved, 789 denied (about 91%) (Beyond Border). USCIS's published I-129 RFE-rate file (FY2016-FY2022) covers H-1B only.

### D2. USCIS H-1B Employer Data Hub
- URL: https://www.uscis.gov/tools/reports-and-studies/h-1b-employer-data-hub (interactive, FY2009-FY2026 Q4); CSV per year at `https://www.uscis.gov/sites/default/files/document/data/h1b_datahubexport-2023.csv` (direct CSVs listed only to FY2023).
- Measures: initial and continuing approvals and denials per employer, with 2-digit NAICS, city, state, ZIP, last 4 of tax ID. No cap-exempt or nonprofit flag.
- Informs: whether small AI-safety/research nonprofits actually petition for H-1B. Proxy (cap-exempt status must be inferred).
- Pulled (FY2023 CSV): "FAR AI INC" (San Diego address) 1 initial approval; Allen Institute 4 initial + 5 continuing. Shows small research nonprofits do file. Effort: low (2 MB CSV per year).

### D3. DOL OFLC LCA disclosure data
- URL: https://www.dol.gov/agencies/eta/foreign-labor/performance
- Measures: every Labor Condition Application (H-1B, H-1B1 Chile/Singapore, E-3), with employer, worksite, SOC code, wage. Latest: FY2026 Q4 (`LCA_Disclosure_Data_FY2026_Q4.xlsx`). Excel, large.
- Informs: which SF employers file for E-3/H-1B1/H-1B, at what wages. Required SF wage levels are already in `sources/nationality/wagelevels-sf-area.md`. I expect a visa-class field from earlier layouts but did not re-check the FY2026 record layout (dol.gov returned 403 to curl). Effort: medium-high (large files).

### D4. DOS NIV issuance for TN, E-3, H-1B1 by nationality
- Covered by B1 and B3. FY2025: E-3 initial 3,758 against a 10,500 cap; H-1B1 3,009 against a 6,800 cap; TN 16,877 visas (Canadians get TN at the border without a visa, so they do not appear).

## E. Looked for, not found or not public

- **Designated sponsor list as a download or API.** None. Only the paged web table (A3), down on 2026-12-05.
- **Count of sponsors per category for 2020-2026.** Only 2019 state-level counts (A2). The live list would give current designations once it is back up.
- **J-1 participants or sponsor activity at small hosts** (host organisations or third-party sites per sponsor). Not published. SEVIS records site of activity, but no public extract was found; would need a FOIA request to State/ECA (SPLC's Summer Work Travel FOIA took 18 months).
- **J-1 refusal rate by nationality or by category.** Not published. Only the class-level FY2024 figure (B2) and B-visa rates (B4).
- **Administrative processing (221(g)) durations.** Not published. Only counts (B5).
- **Historical wait-time series from State.** Not kept publicly; method changed in April 2025.
- **SEVIS by the Numbers 2025.** Not published as of 2026-12-05.
- **Report of the Visa Office FY2025.** Not published as of 2026-12-05.
- **212(e) waiver statistics after FY2021.** Not found.
- **ESTA denial statistics after FY2020.** Not found.
- **Travel-ban national-interest exception counts.** Not published.
- **Recent GAO/OIG audit of the Specialist, Research Scholar or Short-Term Scholar categories or of umbrella sponsors.** None found since 2015.
- **USCIS O-1 RFE rate and approval by petitioner size or agent-petitioner use.** Not published.
- **Cap-exempt flag in H-1B employer data.** Not in the Hub or LCA files.

## Top 5 most decision-useful datasets

1. **2025 BridgeUSA category flyers (A1).** They give the actual scale of each J-1 route: Specialist about 1,150 new people a year nationally and about 100 in California, against about 17,600 Research Scholars and 11,200 Short-Term Scholars. They also show which nationalities use each route.
2. **2019 Participant and Sponsor Totals (A2) plus the live sponsor list (A3).** These are the only numbers on how many sponsors actually place people in California per category (17 for Specialist in 2019). The live list will give current designations once j1visa.state.gov is back up.
3. **CBP overstay report (C1) with the B-visa refusal rates (B4).** Together they predict, per nationality, both refusal odds and exposure to the overstay-driven travel-ban and visa-bond lists. They are the best screen for which invitees to steer away from B or J.
4. **NIV workload by category (B2) with Table XIX ineligibilities (B5).** These give class-level refusal odds (J-1 11.0%, O-1 5.9%, E-3 2.4%, B 27.8% in FY2024) and show that 83% of 221(g) holds clear while 214(b) refusals almost never reverse.
5. **Global Visa Wait Times (B6) with GAO-26-107902 (B7).** These decide whether a 6-month visit can be scheduled at all from a given country: next-available J and petition interviews by post, and FY2025 visitor-visa averages of 201 days, up to 597 days for Colombia.
