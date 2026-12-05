# Non-government data sources: O-1, H-1B cap-exempt, J-1 outcomes, policy analyses, news, datasets

Compiled 2026-12-05. "Read" = I opened the source itself. "Snippet" = known only from a search-engine summary or a secondary article; the number needs checking before use. Firm-published numbers are marketing and self-selected (firms choose which cases to take and how to count), so they are upper bounds on what a random petitioner would see.

Decision questions: **A** approval likelihood, **T** time, **C** cost, **N** nationality risk, **S** whether small hosts use the route.

---

## 1. O-1A outcomes (firms, platforms, analysts)

### 1.1 NFAP, "Analysis of USCIS Denial Rates for High Skilled Immigrants and Temporary Visas" (Apr 2026)
- URL: https://nfap.com/wp-content/uploads/2026/04/Analysis-of-USCIS-Denial-Rates-for-High-Skilled-Immigrants-and-Temporary-Visas.NFAP-Policy-Brief.April-2026.pdf (copy: /tmp/visa-data-traces/o1/nfap/nfap-apr2026.pdf, text in nfap.txt)
- Publisher: National Foundation for American Policy (pro-immigration think tank, Stuart Anderson)
- Measures: quarterly and annual USCIS denial rates (denials / (approvals+denials)) for O, L-1A, L-1B, TN, R-1, P, H-1B, EB-1A, NIW
- Coverage/bias: all USCIS adjudications (repackaged USCIS data); O-1A, O-1B and O-2 combined; no petitioner-type split. Advocacy framing but numbers are straight from USCIS.
- Latest period: FY2025 Q4 (Jul–Sep 2025)
- Format: PDF tables
- Informs: A (O-1 and TN), trend after Jan 2025
- Directness: direct for the O category, proxy for O-1A alone
- Effort: low
- Number: O denial rate rose from 5.0% (FY24 Q4) to 7.3% (FY25 Q4); annual O denial rate 6.1% in FY2025; TN 5.2% FY2025; EB-1A green card denial 46.6% in FY25 Q4 (relevant if the person later wants a green card). Read.

### 1.2 F1Jobs, "O-1, L-1 and TN Approval and RFE Rates in 2026" (1 Nov 2026)
- URL: https://www.f1jobs.io/resources/blog/o1-l1-tn-approval-and-rfe-rates-2026
- Publisher: F1Jobs (job platform for international students), repackaging USCIS I-129 quarterly RFE spreadsheet
- Measures: decided petitions, approval rate, RFE rate, approval-after-RFE, by class
- Coverage: FY2026 Q1–Q3 (Oct 2025–Jun 2026); O-1A/O-1B/O-2 combined; TN only USCIS-filed (excludes border/consular TN)
- Format: web table
- Informs: A (O-1, TN, H-1B), RFE risk
- Directness: direct for O category; latest available
- Effort: low
- Number: O category 23,417 decided, 91.0% approved, 24.2% got an RFE, 66.8% approved after an RFE; TN (USCIS) 94.9% approved, 13.0% RFE; H-1B 97.0% approved, 8.5% RFE. Read. Predates USCIS policy alert PA-2026-05 (effective 5 Aug 2026), so post-August conditions are not captured.

### 1.3 Beyond Border Global, "O-1A Approval & Success Rate (USCIS Data) (2026)"
- URL: https://www.beyondborderglobal.com/resources/o-1a-visa-approval-rate
- Publisher: Beyond Border (O-1 firm)
- Measures: annual O-1 approvals/denials FY2020–FY2025, RFE rate by year, premium fee
- Coverage: USCIS aggregate; no firm-specific success rate or case count is published; no agent/startup split
- Format: web table
- Informs: A, T, C
- Directness: direct (aggregate); some internal inconsistencies (FY2025 row of 29,733 approvals looks like double counting vs ~15k in earlier years; treat with care)
- Effort: low
- Number: O-1 RFE rate 19.7% in FY2025, down from 27.8% in FY2021; premium processing $2,965 from 1 Mar 2026. Read.

### 1.4 Alma (tryalma.com), "O-1 approval rate statistics" and "What does an O-1A actually cost: 2026 pricing guide"
- URLs: https://www.tryalma.com/blog/o1-approval-rate-statistics ; https://www.tryalma.com/learn/what-does-an-o-1a-actually-cost-a-2026-pricing-guide
- Publisher: Alma (tech-enabled immigration firm)
- Measures: self-reported approval rate, flat fee, prep turnaround; plus third-party USCIS figures
- Coverage/bias: SELF-SELECTED; no period, case count or method for its own rate; article mixes issuance and petition figures
- Format: blog
- Informs: C (flat legal fee), A (upper bound)
- Directness: proxy (firm marketing)
- Effort: low
- Number: $8,000 flat O-1 legal fee; claims "98%+ approval rate" (no denominator). Read.

### 1.5 Lighthouse (lighthousehq.com), employer page
- URL: https://lighthousehq.com/employers (pricing: https://lighthousehq.com/pricing)
- Publisher: Lighthouse (O-1 platform with attorney review)
- Measures: own RFE rate, time to submission
- Coverage/bias: SELF-SELECTED; "based on Lighthouse case data to date"; no case count, no approval rate published
- Format: marketing page
- Informs: A (RFE risk), T (prep time)
- Directness: proxy
- Effort: low
- Number: 16.5% RFE rate (vs 24.2% USCIS-wide FY26 Q1–Q3); 2–6 weeks from onboarding to filing. Read.

### 1.6 Manifest Law, O-1 pages and "O-1 visa statistics applicants should know"
- URLs: https://manifestlaw.com/immigration/O1-visa ; https://manifestlaw.com/blog/o1-visa-statistics-applicants-should-know ; https://manifestlaw.com/blog/o1-visa-attorney-fee/
- Publisher: Manifest Law (startup-focused firm)
- Measures: self-reported approval rate, fees, USCIS aggregates
- Coverage/bias: SELF-SELECTED and internally inconsistent (97%, 100%, and blended 94–96% across O-1/EB-1/NIW on different pages)
- Informs: C, A (upper bound)
- Directness: proxy
- Effort: low
- Number: advertises "97% approval rate, money-back guarantee". Snippet (pages not opened individually).

### 1.7 O-1 attorney fee ranges (several firm blogs: Manifest, Tukki, Peter Chu, Khandelwal, eb1aexperts, usavisalaw)
- URLs: https://manifestlaw.com/blog/o1-founder-cost-legal-fees ; https://tukki.ai/blog/o1-visa-cost ; https://eb1aexperts.com/o-1a-visa-cost-2026-filing-attorney-and-hidden-fees ; https://khandelwalaw.com/attorney-fees-for-o1-visa/
- Publisher: law firms / legal-tech marketing
- Measures: quoted fee ranges; no survey method
- Informs: C
- Directness: order-of-magnitude
- Number: legal fees mostly $5,000–$15,000; founder cases $8,000–$12,000 at specialist firms; RFE responses sometimes billed extra $2,000–$4,000; all-in (legal + I-129 + asylum fee + premium) about $10,000–$25,000. Snippet. No independent fee survey exists (see "not found").

### 1.8 VisaGrader, "O1 Visa Stamping Statistics"
- URL: https://visagrader.com/visa-approvals-and-refusals/O1 (country pages at /O1/<country>)
- Publisher: VisaGrader (private site repackaging State Dept refusal data)
- Measures: consular O-1 refusal rate by fiscal year and country (stamping step, after USCIS approval)
- Coverage: FY2013–FY2024; worldwide and per country
- Format: web tables
- Informs: N (consular step for O-1 holders), A
- Directness: direct for consular stage; method is approvals vs refusals as reported by State (refusals include 221(g) later overcome, so overstates final denials)
- Effort: low (scrapable by country)
- Number: worldwide O-1 consular refusal rate 5.86% in FY2024 (2.96% FY2019). Read.

### 1.9 O-1 processing-time claims (firm blogs: Colombo & Hurd, Beyond Border, Alma, F1Jobs)
- URLs: https://www.colombohurdlaw.com/visas/o-1-visa/o-1-visa-processing-time/ ; https://www.f1jobs.io/resources/blog/o1-visa-processing-time ; https://www.beyondborderglobal.com/resources/o-1-visa-premium-processing
- Measures: standard vs premium processing times, consular wait
- Coverage: repackaged USCIS processing-time page and State wait-time dashboard; conflicting figures across blogs (4–6, 11, 14, 16 months standard)
- Informs: T
- Directness: proxy (use USCIS page directly)
- Number: one source says 80% of O I-129s under regular processing decided within 14 months (data through Sep 2026); premium = 15 business days. Snippet; figures conflict.

---

## 2. H-1B cap-exempt and the $100K fee

### 2.1 NFAP, "H-1B Petitions and Denial Rates for FY 2025" (Nov 2025)
- URL: https://nfap.com/wp-content/uploads/2025/11/H-1B-Petitions-and-Denial-Rates-For-FY-2025.NFAP-Policy-Brief.2025.pdf (copy: /tmp/visa-data-traces/o1/nfap/h1b-fy2025.pdf, .txt)
- Publisher: NFAP
- Measures: H-1B approvals and denial rates by employer, state, city, industry; employer concentration
- Coverage: all USCIS H-1B decisions FY2025 (from USCIS Employer Data Hub); no cap-exempt flag, so universities vs affiliated nonprofits cannot be separated
- Format: PDF tables
- Informs: A (H-1B), S (how many employers file very few petitions)
- Directness: proxy for cap-exempt
- Effort: low
- Number: educational services had 15,941 of 114,806 initial-employment approvals (about 14%) in FY2025; 28,277 employers got at least one new H-1B and 61% of them got exactly one (so single-petition employers are normal); initial-employment denial rate 2.8%. Read.

### 2.2 IFP, "Survey of Companies and Universities on $100K Duty" (7 Aug 2026)
- URL: https://ifp.org/wp-content/uploads/July-2026-H1B-Duty-Survey.pdf (copy: /tmp/visa-data-traces/o1/ifp/duty-survey-2026.pdf, .txt)
- Publisher: Institute for Progress
- Measures: expected change in initial H-1B filings if a $100K duty applied to all initial petitions, including cap-exempt
- Coverage/bias: n=16 (7 universities, 9 companies), 32% response rate, all medium/large H-1B users; hypothetical scenario; advocacy context (IFP opposes the fee)
- Format: PDF tables
- Informs: C, S (cap-exempt behaviour under a fee)
- Directness: proxy (hypothetical, large institutions)
- Effort: low
- Number: universities' median expected cut in initial H-1B petitions is 99% under a universal duty; one large university added "we would do J or O". Read. Note: the actual 2025 proclamation fee applies to new petitions for beneficiaries outside the US (consular), including cap-exempt employers, not to changes of status.

### 2.3 IFP + NAFSA, "Surveys on International Talent Pipelines" (15 Sep 2025)
- URL: https://ifp.org/wp-content/uploads/2025-Surveys-on-International-Talent-Pipelines-1.pdf (copy: /tmp/visa-data-traces/o1/ifp/talent-pipelines-2025.pdf, .txt)
- Publisher: IFP and NAFSA
- Measures: student/postdoc stay intentions (n=1,039, incl. 271 postdocs, F-1 or J-1), prospective students (n=611), H-1B employer practices (n=75, 41% higher-ed, 31% file fewer than 5 H-1Bs a year)
- Coverage/bias: convenience samples via science societies and associations
- Informs: S (small H-1B filers exist), outcome of J-1 postdocs (intentions)
- Directness: proxy
- Effort: low
- Number: 64% of current F-1/J-1 grad students and postdocs say they will definitely or probably try to stay in the US after their program. Read.

### 2.4 AIP FYI, "H-1B fee" tracker
- URL: https://www.aip.org/research/visa-immigration/h-1b-fee
- Publisher: American Institute of Physics (science policy news)
- Measures: timeline of the $100K fee: proclamations, USCIS guidance, litigation, proposed rule
- Informs: C (whether a cap-exempt nonprofit would face the fee)
- Directness: direct for legal status, no petition counts
- Effort: low
- Number: Sept 30, 2026 preliminary injunction (Global Nurse Force case) and DHS suspended the fee pending proceedings; Aug 25, 2026 proposed rule sets $103,265 on cap-subject H-1B petitions. Read (AIP summary; court documents not checked).

### 2.5 Penn Wharton Budget Model, "Effects of the New $100,000 Fee and Wage-Weighted Lottery on the H-1B Visa" (3 Aug 2026)
- URL: https://budgetmodel.wharton.upenn.edu/p/2026-08-03-effects-of-the-new-100000-fee-and-wage-weighted-lottery-on-the-h-1b-visa/
- Publisher: Penn Wharton Budget Model
- Measures: share of cap-subject registrations exposed to the fee, simulated selection
- Coverage: cap-subject only (excludes cap-exempt)
- Informs: C (context only)
- Directness: proxy, not about cap-exempt
- Number: about 60.5% of FY2024 registrations were for workers abroad and thus fee-subject. Read.

### 2.6 Bloomberg Law, "H-1B Demand Plummeted in Fallout From Trump's First $100,000 Fee" (8 Sep 2026)
- URL: https://news.bloomberglaw.com/daily-labor-report/h-1b-demand-plummeted-in-fallout-from-trumps-first-100-000-fee
- Publisher: Bloomberg Law (paywalled)
- Measures: lottery registration changes by employer (DHS data)
- Informs: C, context
- Directness: proxy (cap-subject)
- Number: registrations fell 85–100% for the most affected firms. Read (intro only; paywall).

### 2.7 Hoover Institution, "H-1B Worker Education & Sectors of Employment" (15 Sep 2026)
- URL: https://www.hoover.org/node/390952
- Publisher: Hoover Institution (Sarah Iagudaeva)
- Measures: education and sector of approved cap-subject H-1Bs, FY2021–24, from Bloomberg FOIA records
- Coverage: 363,024 approved petitions; explicitly EXCLUDES universities/cap-exempt
- Informs: nothing on cap-exempt directly; listed because the underlying Bloomberg FOIA petition-level data is the only public file that could in principle flag employer type
- Directness: not direct
- Number: 363,024 approved cap-subject petitions analysed. Read.

### 2.8 Ellis (ellis.com) cap-exempt employer directory
- URL: https://www.ellis.com/visa-sponsors/cap-exempt
- Publisher: Ellis (commercial job/sponsor directory)
- Measures: list of cap-exempt H-1B employers with filing counts
- Coverage: unclear method; likely derived from USCIS/DOL data
- Informs: S (whether small nonprofits appear as cap-exempt filers)
- Directness: proxy; could be scraped to count small non-university filers
- Effort: medium (scrape paginated list, classify)
- Number: 2,356 cap-exempt employers listed. Snippet.

---

## 3. IFP, NFAP, Cato

### 3.1 IFP high-skilled immigration resource index
- URL: https://ifp.org/high-skilled-immigration-resources/
- Publisher: IFP
- Measures: index of guides and comments; no O-1 or J-1 datasets
- Relevant items: "Guide to the O-1A for STEM Researchers in the National Security Innovation Base" (https://ifp.org/o1a-natsec-innovation-base/, Sep 2024); "J-1 Research Scholar Visa FAQ" (https://ifp.org/j-1-research-scholar-visa/, Jun 2025); "Using the J-1 Exchange Visitor Visa to Support U.S. Companies in the STEM Ecosystem" (https://ifp.org/using-the-j-1-exchange-visitor-visa-to-support-u-s-companies-in-the-stem-ecosystem/, Oct 2024); "Tech hub menu" (https://ifp.org/tech-hub-menu/)
- Informs: S (IFP says umbrella J-1 sponsors partner with host companies "of any size")
- Directness: qualitative guidance
- Number: none quantitative; J-1 research scholar maximum 5 years. Read.

### 3.2 Cato (David Bier), student-visa refusal posts
- URLs: https://www.cato.org/blog/record-student-visa-denials-trump-41-rejected-2024 ; https://www.cato.org/blog/unprecedented-student-visa-denials-2022-35-rejected
- Publisher: Cato Institute
- Measures: F-1 refusal rate from State Dept data; F only, not J
- Informs: N (as a proxy for consular scrutiny of young/academic applicants)
- Directness: proxy (F, not J)
- Effort: low, but site blocks automated fetch (Incapsula)
- Number: 278,553 student visas refused in FY2024, 41% refusal rate. Snippet (page blocked).

### 3.3 Cato, "Why Legal Immigration Is Nearly Impossible" (policy analysis)
- URL: https://www.cato.org/policy-analysis/why-legal-immigration-nearly-impossible
- Measures: odds of getting each status; general
- Informs: background only
- Number: not extracted (page blocked).

### 3.4 Migration Policy Institute, "Chasing Growth: The Role of National Economies in U.S. Visa Refusal Rates"
- URL: https://www.migrationpolicy.org/article/chasing-growth-role-national-economies-us-visa-refusal-rates
- Measures: B-visa refusal rates vs national income
- Informs: N
- Directness: proxy
- Number: not extracted (403). Lead only.

### 3.5 Center for Global Development, B-visa refusal analysis (2016-era)
- URL: https://www.cgdev.org/node/3125087
- Number: about one in five B-visa applications refused (2016 era). Snippet. Dated.

---

## 4. Academic and NGO studies of J-1 outcomes

### 4.1 Kahn & MacGarvie, "Do return requirements increase international knowledge diffusion? Evidence from the Fulbright program", Research Policy 45(6), 2016
- URL: https://ideas.repec.org/a/eee/respol/v45y2016i6p1304-1322.html ; WP: https://projects.nber.org/confer/2010/RDIA10/Kahn_MacGarvie.pdf
- Measures: effect of the J-1 two-year home-residency rule (Fulbright) on location and citations
- Coverage: 249 Fulbright PhDs vs 249 matched controls
- Informs: whether a 212(e) bar binds (relevant if visitor's J-1 would be government-funded)
- Directness: direct for 212(e)-bound J-1 students; not for scholars hosted by umbrella sponsors
- Effort: medium (paper)
- Number: sample 249 vs 249; finding is that return requirement raises home-country citations mainly for low-income countries. Snippet (abstract).

### 4.2 Health Affairs, "Share Of Physicians With J-1 Visas Training In The US Increased Steadily, 2016–24" (Jul 2026)
- URL: https://www.healthaffairs.org/doi/10.1377/hlthaff.2025.01860
- Measures: J-1 share of residents/fellows by region and specialty
- Informs: background only (clinical J-1 is a different category)
- Directness: not direct for our case
- Number: abstract gives direction only (share rose 2016–2024). Read (abstract).

### 4.3 Kahn, Hagopian & Johnson, "Retention of J-1 visa waiver program physicians in Washington State's HPSAs", Acad Med 85(4), 2010
- URL: https://pubmed.ncbi.nlm.nih.gov/20354376/
- Measures: where J-1 waiver physicians are after their service
- Coverage: physicians placed 1995–2003, n=141
- Informs: J-1 waiver outcomes (only route-adjacent)
- Directness: not direct
- Number: 57% (80/141) still lived in Washington. Snippet (abstract).

### 4.4 IIE Open Doors, International Scholars 2024/25 (Feb 2026)
- URL: https://opendoorsdata.org/wp-content/uploads/2026/02/Open-Doors25_Scholars_PresentationPDF.pdf (copy: /tmp/visa-data-traces/o1/iie/od25-scholars.pdf, .txt); survey notes: https://opendoorsdata.org/about/about-international-scholars-survey/
- Publisher: Institute of International Education (NGO; State Dept-funded)
- Measures: count of international scholars at US higher-ed institutions, origin, function, visa type
- Coverage/bias: universities only (no small nonprofits); 48% of surveyed institutions reported or were imputed
- Format: PDF slides; data tables on opendoorsdata.org
- Informs: S (baseline: J-1 scholars are overwhelmingly university-hosted)
- Directness: proxy
- Effort: low
- Number: 116,540 international scholars in 2024/25 (+4%); 75% primarily research. Read (visa-type split is in chart images, not extracted).

### 4.5 CIS analyses of DHS overstay reports (e.g. "Analyzing the New Visa Overstay Report"; "Exchange Visa Programs Operate Mainly For Cheap Labor")
- URLs: https://cis.org/Report/Analyzing-New-Visa-Overstay-Report ; https://cis.org/Report/Exchange-Visa-Programs-Operate-Mainly-Cheap-Labor-Not-Cultural-Exchange
- Publisher: Center for Immigration Studies (restrictionist)
- Measures: overstay rates for F/M/J combined; critiques DHS method
- Coverage: DHS reports do not split J by category (scholar vs intern), so no category-level overstay rate exists
- Informs: N (overstay risk is a refusal factor for 214(b))
- Directness: proxy
- Number: FY2024 student/exchange total overstay rate 3.23% vs 1.15% all categories (per CIS citing DHS). Snippet.

### 4.6 Pew Research, "Higher share of students than tourists overstayed" (2017)
- URL: https://www.pewresearch.org/fact-tank/2017/06/06/higher-share-of-students-than-tourists-business-travelers-overstayed-deadlines-to-leave-u-s-in-2016/
- Number: FY2016 F/M/J overstay rate 2.74% vs 1.18% for B visitors. Snippet. Dated.

### 4.7 STAT / MassINC survey of NIH-funded researchers (May 2026)
- URL: https://www.statnews.com/2026/05/04/trump-immigration-policy-stat-survey-measures-science-impact/
- Measures: researcher-reported effects of funding and immigration changes
- Coverage: 989 respondents from ~41,000 invited NIH grantees, weighted; MoE 3.3 pts
- Informs: T/N (qualitative signal that visa friction is deterring researchers)
- Directness: proxy
- Number: 14% said immigration changes caused scientists, students or postdocs to turn down offers to work in their labs. Read.

### 4.8 IIE Fall 2025 Snapshot (via ACE)
- URL: https://www.acenet.edu/News-Room/Pages/Open-Doors-2025.aspx
- Coverage: 828 institutions; students, not scholars
- Number: 96% of institutions cited visa application concerns (delays, denials) as main reason for drop in new international enrollment. Snippet.

---

## 5. News investigations and 2025–2026 coverage

### 5.1 AP, "AP IMPACT: US fails to tackle student visa abuses" (Dec 2010) and follow-ups (2011–2012)
- URLs: https://www.nbcnews.com/id/wbna40520265 ; https://www.mprnews.org/story/2012/05/05/us-revamps-student-workvisa-program-after-abuses
- Measures: abuse in J-1 Summer Work Travel
- Informs: route-reputation context (SWT/intern categories, not scholar)
- Directness: not direct
- Number: State later capped Summer Work Travel at 109,000 participants. Snippet.

### 5.2 SPLC, "Culture Shock: The Exploitation of J-1 Cultural Exchange Workers" (Feb 2014)
- URL: https://www.splcenter.org/resources/reports/culture-shock-exploitation-j-1-cultural-exchange-workers/ (PDF copy: https://core.ac.uk/download/75781651.pdf)
- Publisher: Southern Poverty Law Center
- Measures: interview-based findings on SWT and Intern/Trainee
- Coverage: "hundreds" of worker interviews; advocacy
- Informs: risk that an Intern/Trainee placement is scrutinised as labour substitution
- Directness: qualitative
- Number: SWT plus Intern/Trainee bring more than 130,000 J-1 workers a year (2014). Read (exec summary via remote Chrome).

### 5.3 New York Times J-1 investigation (Sep 2025), via secondary coverage
- URLs: https://www.business-standard.com/world-news/promised-taste-of-america-j-1-visa-workers-faced-abuse-exploitation-125092100185_1.html ; https://www.business-humanrights.org/en/latest-news/usa-multiple-companies-accused-of-exploiting-j-1-visa-workers-under-cultural-exchange-scheme/
- Measures: abuse of seasonal workers, interns and trainees in New York; sponsor finances
- Informs: context on umbrella intern/trainee sponsors' fees ("no upper limit")
- Directness: qualitative
- Number: none extracted (original paywalled, secondary 403). Lead only.

### 5.4 Bloomberg Law, "Au Pairs, Summer Workers Ensnared in Trump Visa Interview Freeze" (17 Jun 2025)
- URL: https://news.bloomberglaw.com/labor-relations/au-pairs-summer-workers-ensnared-in-trump-visa-interview-freeze
- Measures: effect of the May 27–Jun 2025 F/M/J interview pause
- Informs: T (J-1 consular risk)
- Number: Alliance for International Exchange estimated 1,000 camp counselors and 2,600 Summer Work Travel participants affected. Snippet.

### 5.5 SHRM (a J-1 intern/trainee/research sponsor) statement on 2025 pause
- URL: https://www.shrm.org/topics-tools/news/talent-acquisition/shrm-update-student-exchange-visa-j1-interviews
- Informs: S (umbrella sponsor volume)
- Number: SHRM says it sponsored nearly 2,000 interns, trainees and research scholars since 2023. Snippet.

### 5.6 Harvard Crimson, State Dept probe of Harvard's Exchange Visitor Program (24 Jul 2025)
- URL: https://www.thecrimson.com/article/2025/7/24/state-department-evp-investigation/
- Informs: sponsor-designation risk is real even for large academic sponsors
- Number: none. Snippet.

---

## 6. Datasets (GitHub, Hugging Face, Kaggle, scrapers)

### 6.1 Hugging Face `Nason/dol-visas-database`
- URL: https://huggingface.co/datasets/Nason/dol-visas-database
- Measures: DOL OFLC LCA (H-1B, H-1B1, E-3) and PERM disclosure files, cleaned and stacked
- Coverage: FY2015–FY2026 Q4; 7,596,060 LCA rows, 1,391,471 PERM rows; public domain; updated 16 Nov 2026
- Informs: C (wages), S (how often small SF nonprofits file LCAs; E-3 and H-1B1 use), proxy for cap-exempt via ACWIA/higher-ed prevailing-wage source field (if retained in the 110 columns; not checked)
- Directness: direct for LCAs (applications, not approvals)
- Effort: medium (DuckDB query)
- Number: 7.6M LCA rows. Read.

### 6.2 Kaggle "OFLC H-1B Program Data (2011–2018)" and Hugging Face `emperor-mew/uscis-h1b`
- URLs: (Kaggle listing via search); https://huggingface.co/datasets/emperor-mew/uscis-h1b
- Measures: older LCA filings; USCIS Employer Data Hub employer-year rows 2009–2023
- Directness: proxy; HF viewer showed empty dataset
- Number: 764,803 employer-year rows (claimed). Snippet.

### 6.3 GitHub visa wait-time and bulletin scrapers
- URLs: https://github.com/underyx/visawhen ; https://github.com/DavidBellamy/visa_dates ; github.com/surajmandalcell/visa_appointment_wait_time_scraper ; Apify "US Visa Wait Times Scraper" (https://apify.com/martc03/visa-wait-times)
- Measures: consular appointment wait times (visawhen, suraj) and visa bulletin dates (visa_dates, green cards only)
- Informs: T (consular interview wait for J-1, O-1, B)
- Directness: direct if history exists; NAFSA reports State removed wait-time info from some pages (https://nafsa.org/regulatory-information/us-visa-interview-wait-times), so scrapes may be the only history
- Effort: medium (check repos for stored history)
- Number: not extracted. Lead.

### 6.4 MyVisaJobs J-1 employer pages
- URL: https://www.myvisajobs.com/employers/j1.aspx
- Measures: J-1 host/sponsor rankings (method unclear)
- Informs: S
- Number: not extracted. Lead.

### 6.5 Ellis cap-exempt directory (see 2.8)

---

## 7. Forum / crowd sources with counts
- Reddit (r/O1VisaHelp, r/immigration), Trackitt O-1 tracker: searched; no aggregated counts surfaced. Trackitt pages did not appear in search results. Not usable without manual scraping.

---

## Sources looked for that do not exist (or I could not find)
- Any dataset or analysis splitting O-1 petitions by petitioner type (US agent vs employer vs startup vs nonprofit). USCIS doesn't publish it; no FOIA-based analysis found. AILA has a FOIA release on O petitions FY2011–16 (https://www.aila.org/library/foia-response-on-uscis-o-petitions-fy2011-fy2016) with filing type (new/extension, premium) but not petitioner type.
- O-1A-only approval/RFE rates (all public figures combine O-1A, O-1B, O-2).
- Audited firm success rates with denominators (Alma, Lighthouse, Manifest publish rates without case counts; Beyond Border publishes none; Plymouth Street and Boundless publish no O-1 outcome stats that I found).
- An independent survey of O-1 legal fees.
- Counts of cap-exempt H-1B petitions by small "affiliated" nonprofits vs universities. No public data has a cap-exempt flag; NFAP and Hoover don't split it. Closest proxy: DOL LCA prevailing-wage source (ACWIA higher-ed survey) or I-129 ACWIA fee-exemption, neither published by employer type.
- Any count of national-interest exceptions granted from the $100K H-1B fee, or of cap-exempt filers paying it.
- Overstay rates by J-1 category (scholar vs short-term scholar vs intern); DHS and NGO analyses only give F/M/J combined.
- A J-1 refusal rate by category or for researchers in 2025–2026 (State publishes J totals; no NGO has split it); a Nature or Science survey with J-1 delay counts for 2025 (not found).
- A count of J-1 sponsors sanctioned in 2024–2026 as reported in news (none found; State's compliance page lists actions but no news tally).
- Cato analysis of J-1 refusals specifically (Cato covers F-1 and B; J not found).
- IFP quantitative work on O-1 usage by founders (IFP has guides and comments, not O-1 usage data).
- Kaggle/GitHub dataset of J-1 sponsors or O-1 petitions.
- American Immigration Council report "USCIS Report: High-Skilled Nonimmigrant Petitions" (Aug 2026) exists (https://www.americanimmigrationcouncil.org/wp-content/uploads/2026/08/USCIS-Report_High-Skilled-Nonimmigrant-Petitions.pdf) but was blocked (403) to both fetch and curl; may contain FOIA-based I-129 breakdowns worth a manual look.
