# Data traces outside government: what crowdsourced trackers, sponsors, think tanks and firms publish

Compiled 2026-12-05 for the Forward Pass Institute visa comparison. This file holds data, not advice.
Every number is tagged with how direct it is for our case: **direct**, **proxy** or **order of magnitude**.
"Snippet" means the number came from a search summary and was not read at the source.

Decision questions used below: **A** chance of approval, **T** time, **C** cost, **N** which nationalities hit trouble, **S** whether small hosts accept or use the route.

The file has five parts:
1. Crowdsourced trackers (checkee, VisaGrader, immihelp, Reddit) and survey data (Open Doors, NAFSA)
2. J-1 umbrella sponsors: fees, timelines, host rules, Form 990s, and Mox/Manifund
3. O-1, H-1B cap-exempt, think-tank and academic studies, news, datasets
4. Top 5 most decision-useful sources
5. Sources looked for that don't exist

---

## Part 1. Crowdsourced trackers and survey data

### 1.1 checkee.info: US visa administrative-processing tracker
- URL: https://www.checkee.info/main.php?dispdate=YYYY-MM (one page per month the case entered administrative processing)
- Publisher: volunteer site. Users are mostly Chinese STEM students and researchers.
- Measures: each case in administrative processing (221(g)): visa class, new or renewal, consulate, field of study, date it entered processing, date it cleared or was refused, days waited.
- Coverage: I scraped Jan 2025 to Dec 2026, 4,318 cases (2,400 checked in 2025, 1,918 in 2026). 83% applied at a consulate in China. There are 49 J-1 cases from outside China in 2026.
- Bias:
  - Only people already in administrative processing report, so the data says nothing about how often processing happens.
  - Most cases are sensitive-STEM Chinese applicants.
  - About half of all cases stay "Pending" forever because users don't come back to update. Pending ages for 2025 J-1 cases have a median of 549 days, which is abandonment, not real waits.
  - Recent cases are right-censored: long waits haven't finished yet.
  - The "Reject" count also undercounts, because people who get refused report less.
- Latest period: live, through 2026-12-05.
- Format: HTML table behind Cloudflare. Plain curl gets blocked; I read it through the remote Chrome and parsed it with a small script (`/tmp/vdt-scripts/checkee.py`).
- Informs: T once a case goes into administrative processing; N (China, sensitive fields).
- Directness: proxy. It is direct for a Chinese STEM J-1 applicant, and the right order of magnitude for anyone put into administrative processing.
- Effort: low to medium (scrape 24 pages).
- **Numbers (my computation):**
  - J-1 cases checked in 2025: n=295. Of the 190 that finished, the median wait was **68 days** (p25 45, p75 97, p90 112).
  - Of 180 cleared 2025 J-1 cases, only 13 (7%) cleared within 30 days and 121 (67%) within 90.
  - J-1 cases checked Jan–Jun 2026: n=145. 79 cleared, 4 refused, 62 never updated; the median finished wait was **52 days**.
  - Across all visa classes in 2026, the median finished wait was 50 days (n=1,117). H-1B was 44 and B-1 was 49, so J-1 is not special.
  - Refusals were about 5% of finished J-1 cases (19 of 298 finished in 2025–26). Refused fields include CS/AI, EE and biomedical engineering.
- Use: if a fellow is a Chinese national, or works in a field on the Technology Alert List, plan for roughly **2 months of administrative processing, sometimes 3–4**, after the interview. That is on top of the sponsor's DS-2019 time and the appointment wait.

### 1.2 VisaGrader: 221(g) tracker and refusal-rate pages
- URLs: https://visagrader.com/us-visa-trackers/221g-tracker ; https://visagrader.com/visa-approvals-and-refusals/J1 (and /O1, /B1, by country)
- Publisher: private site.
- Measures:
  - The 221(g) tracker holds timelines submitted by users.
  - The refusal pages repackage State Department issuance and refusal totals by fiscal year and nationality, FY2013–FY2024.
- Coverage:
  - The 221(g) tracker is tiny: 96 cases all-time, 80 still pending, mostly H-1B from India and Pakistan. It has about 1 J-1 case (Colombo, Aug 2026) and 2 O-1 cases.
  - The refusal pages cover all applicants. J-1 figures mix in Summer Work Travel, au pairs and so on.
- Bias: the tracker is too small to use. The refusal rate counts 221(g) refusals that were later overcome, so it overstates final denials.
- Latest period: FY2024 for refusal rates; the tracker is live.
- Format: HTML tables, which can be scraped by country.
- Informs: A and N (consular step by nationality).
- Directness: refusal rates are a proxy, because they mix J categories.
- Effort: low.
- **Number: worldwide J-1 refusal rate 10.96% in FY2024 (322,820 issued, 39,747 refused), against 8.2% in FY2019. Worldwide O-1 refusal rate 5.86% in FY2024.** The per-country pages give the nationality split.

### 1.3 immihelp.com trackers
- URL: https://www.immihelp.com/221g-tracker/ (plus visitor, H-1B and student stamping trackers)
- Publisher: immihelp (community site).
- Measures: forum-style timelines; 3,367 posts in the 221(g) tracker and 301 in the visitor tracker.
- There is no J-1 tracker and no filter by visa class, and the site publishes no aggregates.
- Directness: anecdotal. Effort: high (unstructured).
- Number: none usable without manual coding.

### 1.4 Reddit
- r/J1Visa is **banned** ("banned for being unmoderated", about mid-2026). J-1 talk is spread across r/immigration, r/visainterviews, r/J1waiver, r/IMGreddit (physicians) and r/f1visa.
- Reddit's search API refused scripted requests, and its sitewide search returned noise. Search-engine indexing of reddit is blocked for my tools.
- I found no thread series with researcher J-1 timelines through an umbrella sponsor.
- Directness: anecdotal. Effort: high. Number: none.

### 1.5 Visa appointment wait trackers (not run by government)
- **IFP visalimbo.org**, IFP's history of visitor-visa waits by post ("No Time to Visit", Jun 2025: https://ifp.org/no-time-to-visit/):
  - The site was down for maintenance on 2026-12-05.
  - Number (Jun 2025): the unweighted average B-visa interview wait across posts had not fallen below 2 months since tracking began.
  - Directness: order of magnitude for B-1/B-2 timing.
- **BAL** and **PermWatch** copies of the State Department wait-time table are already saved in `../sources/crosscutting/` (bal-2026-10-21…, permwatch-…).
- **underyx/visawhen** on GitHub (fork saqib-s/visawhen) is updated daily (last commit 2026-12-01). It mostly covers immigrant-visa (NVC) and consulate schedules, not J or B nonimmigrant waits, so it is of low relevance.
- **Alliance for International Exchange**, "Making J-1s a Priority" (Mar 2026): https://www.alliance-exchange.org/alliance-commentary/making-j-1s-a-priority-the-importance-of-j-1-visa-appointment-availability-to-the-us-in-summer-2026
  - Number: **7 embassies (Kazakhstan, Mongolia, Poland, Serbia, Slovakia, Thailand, Turkey) cut J-1 interview capacity by 50–90%** for summer 2026.
  - These are mostly Summer Work Travel source countries. Directness: proxy for T at those posts.
- **PIE News** (2026) reports that F and J applicants were pushed behind World Cup visitors for appointments (https://thepienews.com/us-world-cup-visa-processing-sidelines-international-students/). Qualitative.

### 1.6 IIE Open Doors: International Scholars 2024/25 (released 5 Feb 2026)
- URLs: https://opendoorsdata.org/wp-content/uploads/2026/02/Open-Doors25_Scholars_PresentationPDF.pdf ; tables at https://opendoorsdata.org/data/international-scholars/
- Publisher: Institute of International Education, funded by the State Department.
- Measures: scholars at about 1,700 US higher-education institutions, by origin, field, primary function, length of stay, and institution type and sector.
- Bias: universities only. Research institutes, labs and think tanks are explicitly excluded, so a host like Forward Pass or Mox is invisible here.
- Latest period: academic year 2024/25. The 2025/26 scholars release is due about Feb 2027.
- Format: PDF slides plus web tables. The visa-status split is not in the public tables, and some member tables need a login.
- Informs: S (baseline: who J-1 scholars are and where they go).
- Directness: order of magnitude.
- Effort: low.
- **Numbers:**
  - 116,540 scholars, up 4%.
  - China 25,983, India 19,156.
  - 75% mainly do research; 78% are in STEM.
  - **35% of appointments are shorter than 1 year**, so 6-month visits are common in academia.
  - 92% are at doctoral universities; 59% at private nonprofit institutions.
  - Caution: the extracted text of the origin chart gives South Korea as 17,862 while the map gives 7,862. Use the web tables.

### 1.7 NAFSA and other surveys of international offices (2026)
- NAFSA 2026 conference poll (Inside Higher Ed, 1 Jun 2026: https://www.insidehighered.com/news/global/2026/06/01/nafsa-educators-expressed-concerns-about-federal-policy):
  - Of about 270 international-office staff, **about 45% said visa processing for their students and scholars was going worse than usual** and about 45% said as usual.
  - Directness: proxy for T and A. It is a convenience poll.
- NAFSA fall 2026 outlook (https://nafsa.org/fall2026outlook, 11 Aug 2026): projects up to 111,000 fewer international students (−9.5%). About students, so a proxy.
- CGS 2026 International Flash Survey (https://cgsnet.org/wp-content/uploads/2026/08/2026-International-Flash-Survey-Brief.pdf): 82.6% of graduate schools report longer visa processing for admitted students. Students, so a proxy.
- NAFSA, "Year in Review 2026", is already saved in `../sources/crosscutting/nafsa-2026-year-in-review.md`.
- None of these separates J-1 scholars from F-1 students.

### 1.8 American Immigration Council, "High-Skilled Nonimmigrant Petitions: USCIS Filing and Processing Trends, FY2016–FY2025" (Aug 2026)
- URL: https://www.americanimmigrationcouncil.org/wp-content/uploads/2026/08/USCIS-Report_High-Skilled-Nonimmigrant-Petitions.pdf
- Access: blocked by Cloudflare; I downloaded it through the remote Chrome.
- Publisher: American Immigration Council (pro-immigration). It is also a J-1 umbrella sponsor.
- Measures: I-129 receipts, backlog, processing time, RFE rates and approval rates for H-1B, L-1, O and TN, from USCIS data.
- Coverage: all petitions. O-1A, O-1B and O-2 are combined, with no split by petitioner type.
- Latest period: FY2025 Q4. Format: PDF with figures. Effort: low.
- Informs: A and T for O-1A and cap-exempt H-1B.
- Directness: direct for the O category, proxy for O-1A.
- **Numbers (FY2025):**
  - Average O approval rate 93.9%.
  - **O petitions without an RFE: 99.5% approved; with an RFE: 71% approved.**
  - **O processing time without premium: 13 months**, against 9.5 months for H-1B.
  - O-1A approvals rose 97.3% FY2018→FY2023; STEM was 48.1% of O-1A approvals.
- Use: whether the O-1A succeeds mostly comes down to avoiding an RFE. Pay for premium processing ($2,965 since 1 Mar 2026, 15 business days), because the regular wait is longer than a 6-month visit.

---

## Part 2. J-1 umbrella sponsors: fees, timelines, host rules, Form 990s, Mox/Manifund


Retrieved 2026-12-05. Fee pages were already saved as markdown in
`~/best/work/projects/2026-12-05-j1-visa-brief/sources/sponsors/` (cited by filename); this pass re-read them and added
990 data. 990 figures come from ProPublica's rendered e-file pages (`/nonprofits/full_text/<object_id>/IRS990`),
converted to text in `/tmp/visa-data-traces/990/txt/`. ProPublica's XML download returned a bot "Security Check" page, so the renders were used instead.
990 "current year" column is quoted, not the API's `tax_prd_yr` (the API labels lag the render by one year).

Context for every fee below: on top of the sponsor fee, the participant pays the $220 SEVIS I-901 fee (some sponsors include it) and a $185 visa application fee.
The State Department's 25-employee / $3M site-visit rule is written for Intern/Trainee hosts; most sponsors do not say whether it applies to Research Scholar or Specialist hosts.

---

### A. Fee, timeline and host-rule pages (Research Scholar / Specialist)

#### 1. Cultural Vistas – J-1 fee disclosure
- URL: https://culturalvistas.org/j-1-fees-intern-trainee-research-scholar-specialist (saved: `cv-fees.md`, `cv-research-scholar.md`)
- Publisher: Cultural Vistas (nonprofit sponsor). Measures: full fee schedule incl. Research Scholar, Short-Term Scholar, Specialist, Professor.
- Latest period: live page, 2026. Format: HTML tables. Effort: trivial.
- Informs: cost, timeline, host eligibility. Directness: direct.
- Key number: **Research Scholar/Specialist 3–6 months $1,400**; + $300 one-time New Host Company fee; mandatory CV insurance $60/month; SEVIS $220 → about **$2,280 for a 6-month scholar at a new host** (+$185 visa fee). Expedite: $1,350 (10 business days) or $1,500 (5 days).
- Timeline: fee page says "All complete applications are processed in four to six weeks"; the Research Scholar page says "four weeks or less". The two pages conflict.
- Host rules: Research Scholar host needs "a physical U.S. location and the resources to host". No employee minimum is stated for Research Scholar hosts. The site-visit rule (<25 full-time employees and <$3M) is stated for "New J-1 Intern & Trainee host companies" only ($300 site visit).
- Research Scholars must be in person at least 60% of the time.
- Quality: published and specific. Whether CV would accept a host with no staff is not stated.

#### 2. American Immigration Council (AIC) – Fees & Refund Policies + Host Organization page
- URLs: https://www.americanimmigrationcouncil.org/cultural-exchange/fees/ , https://www.americanimmigrationcouncil.org/host-organization/ , https://www.americanimmigrationcouncil.org/exchange-visitor/research-scholar/ (saved: `aic-fees.md`, `aic-host.md`, `aic-research-scholar.md`)
- Measures: fee table, host requirements, step-by-step timeline. Latest: live 2026. Effort: trivial.
- Informs: cost, timeline, small-host acceptance. Directness: direct.
- Key number: Research Scholar program administration **$1,550 for programs up to 23 months**; + $550 application review; + $150 export-control screening; + $220 SEVIS; insurance $100/month. That adds up to about **$3,070 for 6 months**, or $3,570 if the $500 host-site fee applies.
- Timeline: "approximately 8 weeks" from gathering documents to receiving the visa. The sponsorship decision comes about 5 business days after the webcam interview (2 days with the $900 expedite).
- Host rules: the intern/trainee list says operational ≥2 years and ≥6 full-time employees on site. A general FAQ line says "All organizations eligible to host through the American Immigration Council must have at least 6 employees onsite." Hosts with <25 employees or <$3M are visited before first approval.
- The Research Scholar host section asks only for "capacity to support exchange visitors adequately" plus documentation of objectives, funding and duration.
- Quality: the 6-employee line is ambiguous about Research Scholars. Read literally, it **excludes a host with no staff**. Confirm with AIC before relying on AIC.

#### 3. Cenet (Cultural Exchange Network) – Research Scholar/Specialist FAQ and programme pages
- URLs: https://www.cenet.org/impact/faqs-bridgeusa-research-scholar-short-term-scholar-professor-specialist-programs (saved: `cenet-researcher-faq.md`, `cenet-researcher-programs.md`); trainee fee form https://form.jotform.com/ISTPlus/2026-cenet-ist-plus-trainee (`cenet-fee-2026.md`)
- Measures: timeline, host requirements, funding minimum. Latest: 2026. Effort: trivial.
- Informs: timeline, host eligibility, cost. Directness: direct for timeline. Cost is only a proxy: Cenet publishes no Research Scholar or Specialist fee ("competitive fees").
- Key number: **internal review "roughly 10 to 12 days"; overall 5–6 weeks to visa**. Scholars must show $1,500/month in funds.
- The 2026 Trainee/Intern fee is $1,540–$2,540 for 1–12 months (via the IST Plus agent), which serves as a proxy for Research Scholar cost.
- Host rules: "physical site of activity … sufficient resources and staff to support the program's goals … must not require excessive remote work or travel." No numeric staff minimum is given.
- Quality: good on process, weak on price.

#### 4. IIE – Scholar Program Fact Sheet and Fees (Jan 2025 PDF)
- URL: https://iie.org/wp-content/uploads/2024/12/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf (saved: `iie-scholar-fees.md`); host types: `iie-academic.md`
- Measures: host-paid fees for Research Scholar, Professor and Short-Term Scholar. Latest: Jan 2025, so it may be stale. Format: PDF. Effort: low.
- Informs: cost, host type. Directness: direct.
- Key number: **initial sponsorship fee (up to six months) $1,500, paid by the host**; 6–12 months $1,650; expedite $1,000; insurance $75–200/month. IIE recommends the scholar have ≥$2,500/month available.
- IIE says scholars "cannot be 'self-funded'" and must show third-party support: wages, home salary, scholarship, fellowship or government funding.
- Host types: "corporations, established businesses, law firms, research institutes, museums, libraries…". The word "established" suggests a new tiny nonprofit is a weak fit, but that is an inference.
- Quality: the third-party-funding rule matters. Mox's model (fellows cover their own costs) would need to frame funding as a grant or fellowship to work with IIE.

#### 5. SHRM – J-1 Processing Timelines and Fees; Research Scholar page; Information & Eligibility
- URLs: https://www.shrm.org/business-solutions/j-1-visa-sponsorship/processing-timelines-fees (saved `shrm-fees.md`), https://www.shrm.org/business-solutions/j-1-visa-sponsorship/j1-research-scholar , https://shrm.org/business-solutions/j-1-visa-sponsorship/information-eligibility
- Measures: fees and processing tiers. Latest: live 2026. Effort: trivial.
- Informs: cost, timeline. Directness: direct.
- Key number: **J-1 sponsorship fee $2,110, 15 business days**; expedited $800 (5 business days); premium $1,500 (1 business day, case by case). SEVIS $220 is extra.
- Host rules (Research Scholar page): U.S.-based with a physical location; "resources to host"; "must be engaged in research and development initiatives"; must provide cultural exchange, supervision and evaluations. No size, age or revenue minimum is published.
- Quality: the clearest published processing tiers. Host vetting criteria beyond these lines are not public; SHRM says to request a consultation.

#### 6. IREX – Research Scholar sponsorship and application process
- URLs: https://www.irex.org/node/202 , https://www.irex.org/node/194 (saved: `irex-research-scholar.md`, `irex-application.md`)
- Measures: process and host types. Latest: live 2026. Effort: trivial.
- Informs: timeline, host eligibility. Directness: direct for timeline. **No fee is published**; contact jvisaexchange@irex.org.
- Key number: **approval "within approximately 15 business days" (10 with a rush fee); apply ≥6 weeks before the start date.**
- Host rules: "IREX partners with established research institutes, companies, nonprofits, colleges…". No numeric minimum.

#### 7. CIEE – Researchers/Scholars/Professors/Specialists FAQ, How to Host, intern/trainee fee disclosure
- URLs: https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists/resources/frequently-asked-questions , https://www.ciee.org/partner/employers/host-interns-and-trainees/fee-disclosure (saved: `ciee-researchers-faq.md`, `ciee-fee-disclosure.md`, `ciee-how-to-host.md`)
- Informs: timeline. Directness: direct for timeline. **No Research Scholar or Specialist fee is published.** The intern/trainee fee table is per country and all-in, e.g. Australia max intern USD 3,190 and trainee USD 4,380.
- Key number: **"allow at least 4–6 weeks"**; expedite is available for a fee.
- Host rules: "Many different types of companies and institutions can be host organizations", e.g. hospitals, research institutions, tech companies, libraries and museums. No numeric rule is given.

#### 8. InterExchange – Career Training USA (Intern/Trainee only) fee disclosure and host requirements
- URLs: https://iex-website2012.s3.amazonaws.com/files/career-training-usa/pdfs/ct-fee-disclosure.pdf , https://www.interexchange.org/programs/career-training/intern-trainee/resources/eligibility/host-reqs/ (saved: `interexchange-fee-2026.md`, `interexchange-host-reqs.md`, `interexchange-host-faq.md`)
- Informs: cost and host-size floor **for the Intern/Trainee route only**. InterExchange is not a Research Scholar or Specialist umbrella. Directness: proxy.
- Key number: program fee $1,250 (shortest) to $2,650 (18 months); **host must have ≥3 full-time on-site employees**, and 5:1 employees per J-1 for multiple participants. $250 site visit if <25 employees and <$3M.
- Timeline: review "approximately 10 days" after a complete application; start 6–8 weeks ahead.
- Quality: a clear exclusion for a host with no staff, but on a different category.

#### 9. Intrax / Global Internships – pricing and employer requirements; Intrax Research Scholar page
- URLs: https://www.globalinternships.com/how-it-works/pricing , https://www.globalinternships.com/post/j1-visa-cost , https://www.intraxinc.com/programs/research-scholar (saved: `intrax-gi-*.md`, `intrax-research-scholar.md`)
- Publisher: Intrax Inc. (for-profit, San Francisco; acquired CICD in 2022). Informs: timeline, cost (intern/trainee). Directness: proxy for Research Scholar, which has **no published fee**.
- Key number: applications reviewed in 48 hours; **DS-2019 within two weeks**; expedited DS-2019 in 4 business days. Example intern budget: 6 months from France €1,390 all-in, plus $185 visa fee.
- Host rules: Intrax "works with organizations in the private sector as well as universities, non-profit organizations…". The pricing page says Intrax understands "startups … smaller, fast-moving teams".

#### 10. 10zeros – home page with pricing (Mox's compliance vendor)
- URL: https://10zeros.com/ (pricing is a section of the home page; `/pricing` returns 404; read via remote Chrome)
- Publisher: 1e10 LLC ("A project of Alley Khimulya Enterprises"), San Jose; for-profit and **not a designated sponsor**. Its FAQ asks "Are you a visa provider?", but the answers did not render.
- Measures: subscription price and speed claims. Latest: live, "Pilot Exclusive Pricing … Limited spots available for Q2 2026". Effort: low.
- Informs: cost, timeline for the Mox-style route. Directness: direct for price, but the speed claims are marketing.
- Key number: **Incubate $240/month billed annually (1 "Warpspeed" visa token per month, 6-month program increments)**; Build $675/month; Grow $1,200/month.
- Speed claim: "9 days median" from click to visa-appointment approval, against "60+ days" traditionally. It names "J-1 Researcher" and "J-1 Specialist".
- Unclear: whether the sponsor's own program fee is included or charged on top.
- Testimonials: Apart Research ("approved in 2 days"), Seldon Lab, Counterweight.

#### 11. Alliance Abroad, Geovisions, ASSE, Greenheart, Cultural Homestay International (CHI) – relevance check
- Alliance Abroad (`alliance-*.md`): hospitality and culinary intern/trainee plus a "Self-Arranged J-1" route that "typically takes 2 to 3 months". No host fee schedule was found. No Research Scholar.
- Geovisions (`geovisions-regulations.md`): intern/trainee/teach rules only; no fee page found.
- ASSE: high-school exchange only (990 Part III), so **not relevant**.
- Greenheart and CHI: intern/trainee only (990s below).
- Directness: none for Research Scholar or Specialist. Listed so the reader knows these were checked.

---

### B. IRS Form 990s (ProPublica Nonprofit Explorer) – sponsor scale

| Sponsor (EIN) | Tax year in render | Total revenue | J-1-relevant line (Part III) | Employees | Participant count stated |
|---|---|---|---|---|---|
| Cultural Vistas (13-6199596) | CY2025 | $18.58M | J-1 sponsor programme (Intern, Trainee, Researcher, Teacher, Korea WEST): revenue **$7.94M**, expenses $4.90M | 83 | Not in 990. CEO letter: ~4,000 participants in 2025, >400 host companies. Universities page: "over 140 J-1 Research Scholars" sponsored to date |
| American Immigration Council (52-1549711) | CY2024 | $11.94M | Cultural Exchange is bundled inside programme 4b; org-wide programme service revenue **$1.63M** | 87 | **"about 500 J-1 interns and trainees per year"**; launched ResearcherUSA.com Oct 2024 |
| Cenet / Cultural Exchange Network (43-1743027), Cape Girardeau MO | CY2024 | $1.83M | "International training program for business professionals": revenue **$1.53M**, expenses $2.01M | 18 | None stated |
| CIEE Inc (13-4038907) | FY Sep 2024–Aug 2025 | $218.1M | Single programme line, revenue $203.4M | 811 | **~40,000 participants/yr** studying or working in the U.S. (mostly high school and college: Work & Travel etc.), plus ~17,000 outbound |
| IIE (13-1624046) | FY Oct 2024–Sep 2025 | $306.4M | Exchange of students and scholars: expenses $210.8M, mostly grants; programme revenue $14.3M | 592 | None for J-1 sponsorship |
| IREX (22-3087809) | FY Jul 2024–Jun 2025 | $146.6M | Programme lines are grant-funded development work; J-1 sponsorship not broken out | 364 | None |
| SHRM (34-0948453), 501(c)(6) | CY2024 | $233.0M | J-1 sponsorship not mentioned in Part III | 522 | None |
| InterExchange (13-3449415) | CY2025 | $23.47M | Career Training & Interns USA: revenue **$741,514**, expenses $1.06M | 158 | Impact Report 2025: 14,000+ participants in all programmes; no Career Training count |
| Greenheart International (36-3417309) | FY to Aug 2025 | $17.24M | One combined line incl. "internships, trainee, and work programs" | 142 | None |
| Cultural Homestay Intl (94-2404633) | FY to Oct 2025 | $14.20M | Internship training program revenue $2.18M | 110 | None |

Source format: HTML render → text. Effort: moderate (one script, `/tmp/visa-data-traces/tools/ft2txt.py`).
Informs: sponsor scale and staying power (direct for revenue). Revenue ÷ participants is only an order-of-magnitude proxy for per-head price.
Example: AIC's $1.63M ÷ ~500 participants ≈ $3,300 per participant. Both figures are approximate and the revenue line is org-wide.

Individual entries (one number each):
- **Cultural Vistas 990 CY2025** — https://projects.propublica.org/nonprofits/organizations/136199596 — J-1 programme revenue $7,943,570; 990 states CV was designated in 5 J-1 categories in 2025, incl. "Researcher". Direct.
- **AIC 990 CY2024** — https://projects.propublica.org/nonprofits/organizations/521549711 — "about 500 J-1 interns and trainees per year"; Director of Cultural Exchange paid $135,949. Direct for scale. No Research Scholar count.
- **Cenet 990 CY2024** — https://projects.propublica.org/nonprofits/organizations/431743027 — 18 employees, $1.83M revenue. This is the smallest umbrella checked, so capacity is a risk. The entity is matched to Cenet by address (338 Broadway, Cape Girardeau) and phone (573-335-7111) in third-party listings.
- **CIEE 990 FY2025** — https://projects.propublica.org/nonprofits/organizations/134038907 — ~40,000 inbound participants/yr. Mostly not Research Scholar, so only a proxy.
- **IIE 990 FY2025** — https://projects.propublica.org/nonprofits/organizations/131624046 — $306M revenue. J-1 sponsorship is a small part of the organisation and not separately reported.
- **InterExchange 990 CY2025** — https://projects.propublica.org/nonprofits/organizations/133449415 — Career Training revenue $741,514.

---

### C. Mox / Manifund / Lightcone and funders

#### 12. Mox – "J-1 Global Expert Fellowship" (Notion page)
- URL: https://moxsf.notion.site/global-expert-fellowship (WebFetch got only "Notion"; read via remote Chrome)
- Publisher: Mox (SF). Measures: Mox's own host model. Latest: live, "This is a pilot program". Effort: low.
- Informs: all four questions; this is the model being copied. Directness: direct.
- Key facts:
  - Mox describes "J-1 Expert (J-1 Specialist and J-1 Researcher)". Fellows propose 6- or 12-month self-guided programs and must be in person at Mox 3+ days/week, with twice-monthly supervisor check-ins.
  - Mox pays no salary: fellows must "Prove you can cover your own costs while in the US … Meet any other requirements from the J-1 sponsor organization we connect you with, including their fees."
  - Mox charges its Resident-tier membership fee "to compensate for hosting costs and legal fees".
  - **"We partner with multiple State Department-Designated J-1 Sponsors and use 10zeros for compliance … as short as 1-2 weeks."**
  - Mox cites the State Department's Early Career STEM Research Initiative.
- Quality: self-description. Mox does not name its sponsors.

#### 13. Manifund – "Mox 2026 fundraiser" project page
- URL: https://manifund.org/projects/mox-2026-fundraiser
- Measures: Mox budget and relationship to Manifund. Informs: what kind of organisation runs this model. Directness: direct (self-reported, "all figures approximate").
- Key number: Mox spend "annualized to roughly $1.2M"; projected 2026 revenue $1.4M and costs $1.5M; an $813,000 grant via Lightcone Commons.
- The Global Expert Fellowship is described as "may be the highest-impact thing we can achieve this year". Mox reports to Manifund's CEO, Austin Chen. No J-1 sponsor is named and no fellow count is given.
- Relevance: Mox is a ~$1.2–1.5M/year operation with paid staff, roughly 100× the brief's $12K nonprofit.

#### 14. Manifund 990 (Manifold for Charity Inc, EIN 88-3668801), CY2024
- URL: https://projects.propublica.org/nonprofits/organizations/883668801
- Key number: total revenue $4,221,154; **0 employees**; programme expenses $224,465. **No mention of J-1, Mox or exchange visitors.** The address is 425 Divisadero St, SF.
- A CY2025 990 is not yet on ProPublica, so Mox's J-1 pilot (2025–26) is not yet visible in any 990. Directness: direct (negative result).

#### 15. Lightcone Infrastructure 990, CY2025 (EIN 92-0861538)
- URL: https://projects.propublica.org/nonprofits/organizations/920861538
- Key number: revenue $9.74M, 9 employees; Lighthaven hosts "extended collaborative research residencies". **No J-1 mention.** Directness: negative result.

#### 16. Talent Mobility Fund – "Announcing our first round of US grants" (Oct 2, 2024)
- URL: https://welcomingthefuture.substack.com/p/announcing-our-first-round-of-us
- Publisher: Talent Mobility Fund (Renaissance Philanthropy). Funders named in search snippets: Open Philanthropy, Eric & Wendy Schmidt, Livelihood Impact Fund, Founders Pledge members.
- Informs: whether philanthropic money subsidises J-1 Research Scholar sponsorship. Directness: direct.
- Key number: grant to Cultural Vistas for "direct sponsorship of visas"; **"Cultural Vistas is on track to sponsor 150 J-1 Research scholars by June 2025."** A separate grant went to Cultural Vistas and AIC for awareness of the category (which produced ResearcherUSA.com). No grant amounts are published.

#### 17. Open Philanthropy (now Coefficient Giving) – Fund for Global Talent Mobility grants, Nov 2024
- URL: https://openphilanthropy.org/grants/fund-for-global-talent-mobility-high-skilled-immigration-grants-november-2024 (now 301-redirects to coefficientgiving.org; the original page was not read)
- Key number (from search-result text only, unverified): $1.1M for high-skilled immigration grantmaking, plus $900K for regranting to increase use of existing pathways.
- No Open Philanthropy grant found that names a J-1 sponsor or J-1 researchers directly. The money reaches J-1 through the Talent Mobility Fund. Directness: proxy.

#### 18. IFP "J-1 Research Scholar" explainer and AIC practice advisory
- URLs: https://ifp.org/j-1-research-scholar-visa/ , https://www.americanimmigrationcouncil.org/practice-advisory/j1-research-scholar/ (saved `ifp-research-scholar.md`, `aic-research-scholar-advisory.md`)
- Key point: research "can be at/with/for any host entity of any size in any geography across the U.S., including a start-up". This is the legal floor; each sponsor's own vetting can be stricter (see AIC's 6-employee line).
- Directness: direct on what the rules allow, not on whether a given sponsor will accept a host.

---

### Looked for but missing or unreachable
- **Fees not published:** CIEE, IREX and Intrax for Research Scholar/Specialist; Cenet for Research Scholar/Specialist ("competitive fees" only); Alliance Abroad and Geovisions host fee schedules.
- **Per-sponsor Research Scholar or Specialist participant counts:** not in any 990. Only Cultural Vistas gives one ("over 140" cumulative; TMF target of 150 by June 2025). AIC gives ~500/yr for interns and trainees only.
- **Annual reports:** Cultural Vistas has no 2024 annual report online (only the 2025 CEO letter). The InterExchange Impact Report 2025 has no Career Training count. No AIC exchange-program annual report was found.
- **State Department "Facts and Figures" (j1visa.state.gov):** HTTP 503 via both fetch and remote Chrome on 2026-12-05.
- **ProPublica XML downloads:** blocked by a "Security Check" page; rendered HTML was used instead.
- **Intrax Foundation 990** render returned empty (41 bytes). Intrax Inc. and 10zeros are for-profit, so they file no 990.
- **Alliance Abroad Group:** no 990 found in ProPublica; likely for-profit (unverified).
- **Geovisions Foundation Inc (45-4101660):** last 990 is 2019 with $120K revenue. Probably not the operating sponsor entity (unverified).
- **10zeros FAQ answers** (incl. "Are you a visa provider?") did not render. Whether its price includes the sponsor's fee is unknown.
- **Mox's named sponsors, fellow count and resident membership price:** not published.
- **Rethink Priorities and CFAR 990s:** ProPublica API latest-year revenue only (RP $20.6M; CFAR $6.3M), but the full text was not searched for J-1. No public record links them to J-1.

---

## Part 3. O-1, H-1B cap-exempt, think tanks, academic studies, news, datasets


Compiled 2026-12-05. "Read" = I opened the source itself. "Snippet" = known only from a search-engine summary or a secondary article; the number needs checking before use. Firm-published numbers are marketing and self-selected (firms choose which cases to take and how to count), so they are upper bounds on what a random petitioner would see.

Decision questions: **A** approval likelihood, **T** time, **C** cost, **N** nationality risk, **S** whether small hosts use the route.

---

### 1. O-1A outcomes (firms, platforms, analysts)

#### 1.1 NFAP, "Analysis of USCIS Denial Rates for High Skilled Immigrants and Temporary Visas" (Apr 2026)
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

#### 1.2 F1Jobs, "O-1, L-1 and TN Approval and RFE Rates in 2026" (1 Nov 2026)
- URL: https://www.f1jobs.io/resources/blog/o1-l1-tn-approval-and-rfe-rates-2026
- Publisher: F1Jobs (job platform for international students), repackaging USCIS I-129 quarterly RFE spreadsheet
- Measures: decided petitions, approval rate, RFE rate, approval-after-RFE, by class
- Coverage: FY2026 Q1–Q3 (Oct 2025–Jun 2026); O-1A/O-1B/O-2 combined; TN only USCIS-filed (excludes border/consular TN)
- Format: web table
- Informs: A (O-1, TN, H-1B), RFE risk
- Directness: direct for O category; latest available
- Effort: low
- Number: O category 23,417 decided, 91.0% approved, 24.2% got an RFE, 66.8% approved after an RFE; TN (USCIS) 94.9% approved, 13.0% RFE; H-1B 97.0% approved, 8.5% RFE. Read. Predates USCIS policy alert PA-2026-05 (effective 5 Aug 2026), so post-August conditions are not captured.

#### 1.3 Beyond Border Global, "O-1A Approval & Success Rate (USCIS Data) (2026)"
- URL: https://www.beyondborderglobal.com/resources/o-1a-visa-approval-rate
- Publisher: Beyond Border (O-1 firm)
- Measures: annual O-1 approvals/denials FY2020–FY2025, RFE rate by year, premium fee
- Coverage: USCIS aggregate; no firm-specific success rate or case count is published; no agent/startup split
- Format: web table
- Informs: A, T, C
- Directness: direct (aggregate); some internal inconsistencies (FY2025 row of 29,733 approvals looks like double counting vs ~15k in earlier years; treat with care)
- Effort: low
- Number: O-1 RFE rate 19.7% in FY2025, down from 27.8% in FY2021; premium processing $2,965 from 1 Mar 2026. Read.

#### 1.4 Alma (tryalma.com), "O-1 approval rate statistics" and "What does an O-1A actually cost: 2026 pricing guide"
- URLs: https://www.tryalma.com/blog/o1-approval-rate-statistics ; https://www.tryalma.com/learn/what-does-an-o-1a-actually-cost-a-2026-pricing-guide
- Publisher: Alma (tech-enabled immigration firm)
- Measures: self-reported approval rate, flat fee, prep turnaround; plus third-party USCIS figures
- Coverage/bias: SELF-SELECTED; no period, case count or method for its own rate; article mixes issuance and petition figures
- Format: blog
- Informs: C (flat legal fee), A (upper bound)
- Directness: proxy (firm marketing)
- Effort: low
- Number: $8,000 flat O-1 legal fee; claims "98%+ approval rate" (no denominator). Read.

#### 1.5 Lighthouse (lighthousehq.com), employer page
- URL: https://lighthousehq.com/employers (pricing: https://lighthousehq.com/pricing)
- Publisher: Lighthouse (O-1 platform with attorney review)
- Measures: own RFE rate, time to submission
- Coverage/bias: SELF-SELECTED; "based on Lighthouse case data to date"; no case count, no approval rate published
- Format: marketing page
- Informs: A (RFE risk), T (prep time)
- Directness: proxy
- Effort: low
- Number: 16.5% RFE rate (vs 24.2% USCIS-wide FY26 Q1–Q3); 2–6 weeks from onboarding to filing. Read.

#### 1.6 Manifest Law, O-1 pages and "O-1 visa statistics applicants should know"
- URLs: https://manifestlaw.com/immigration/O1-visa ; https://manifestlaw.com/blog/o1-visa-statistics-applicants-should-know ; https://manifestlaw.com/blog/o1-visa-attorney-fee/
- Publisher: Manifest Law (startup-focused firm)
- Measures: self-reported approval rate, fees, USCIS aggregates
- Coverage/bias: SELF-SELECTED and internally inconsistent (97%, 100%, and blended 94–96% across O-1/EB-1/NIW on different pages)
- Informs: C, A (upper bound)
- Directness: proxy
- Effort: low
- Number: advertises "97% approval rate, money-back guarantee". Snippet (pages not opened individually).

#### 1.7 O-1 attorney fee ranges (several firm blogs: Manifest, Tukki, Peter Chu, Khandelwal, eb1aexperts, usavisalaw)
- URLs: https://manifestlaw.com/blog/o1-founder-cost-legal-fees ; https://tukki.ai/blog/o1-visa-cost ; https://eb1aexperts.com/o-1a-visa-cost-2026-filing-attorney-and-hidden-fees ; https://khandelwalaw.com/attorney-fees-for-o1-visa/
- Publisher: law firms / legal-tech marketing
- Measures: quoted fee ranges; no survey method
- Informs: C
- Directness: order-of-magnitude
- Number: legal fees mostly $5,000–$15,000; founder cases $8,000–$12,000 at specialist firms; RFE responses sometimes billed extra $2,000–$4,000; all-in (legal + I-129 + asylum fee + premium) about $10,000–$25,000. Snippet. No independent fee survey exists (see "not found").

#### 1.8 VisaGrader, "O1 Visa Stamping Statistics"
- URL: https://visagrader.com/visa-approvals-and-refusals/O1 (country pages at /O1/<country>)
- Publisher: VisaGrader (private site repackaging State Dept refusal data)
- Measures: consular O-1 refusal rate by fiscal year and country (stamping step, after USCIS approval)
- Coverage: FY2013–FY2024; worldwide and per country
- Format: web tables
- Informs: N (consular step for O-1 holders), A
- Directness: direct for consular stage; method is approvals vs refusals as reported by State (refusals include 221(g) later overcome, so overstates final denials)
- Effort: low (scrapable by country)
- Number: worldwide O-1 consular refusal rate 5.86% in FY2024 (2.96% FY2019). Read.

#### 1.9 O-1 processing-time claims (firm blogs: Colombo & Hurd, Beyond Border, Alma, F1Jobs)
- URLs: https://www.colombohurdlaw.com/visas/o-1-visa/o-1-visa-processing-time/ ; https://www.f1jobs.io/resources/blog/o1-visa-processing-time ; https://www.beyondborderglobal.com/resources/o-1-visa-premium-processing
- Measures: standard vs premium processing times, consular wait
- Coverage: repackaged USCIS processing-time page and State wait-time dashboard; conflicting figures across blogs (4–6, 11, 14, 16 months standard)
- Informs: T
- Directness: proxy (use USCIS page directly)
- Number: one source says 80% of O I-129s under regular processing decided within 14 months (data through Sep 2026); premium = 15 business days. Snippet; figures conflict.

---

### 2. H-1B cap-exempt and the $100K fee

#### 2.1 NFAP, "H-1B Petitions and Denial Rates for FY 2025" (Nov 2025)
- URL: https://nfap.com/wp-content/uploads/2025/11/H-1B-Petitions-and-Denial-Rates-For-FY-2025.NFAP-Policy-Brief.2025.pdf (copy: /tmp/visa-data-traces/o1/nfap/h1b-fy2025.pdf, .txt)
- Publisher: NFAP
- Measures: H-1B approvals and denial rates by employer, state, city, industry; employer concentration
- Coverage: all USCIS H-1B decisions FY2025 (from USCIS Employer Data Hub); no cap-exempt flag, so universities vs affiliated nonprofits cannot be separated
- Format: PDF tables
- Informs: A (H-1B), S (how many employers file very few petitions)
- Directness: proxy for cap-exempt
- Effort: low
- Number: educational services had 15,941 of 114,806 initial-employment approvals (about 14%) in FY2025; 28,277 employers got at least one new H-1B and 61% of them got exactly one (so single-petition employers are normal); initial-employment denial rate 2.8%. Read.

#### 2.2 IFP, "Survey of Companies and Universities on $100K Duty" (7 Aug 2026)
- URL: https://ifp.org/wp-content/uploads/July-2026-H1B-Duty-Survey.pdf (copy: /tmp/visa-data-traces/o1/ifp/duty-survey-2026.pdf, .txt)
- Publisher: Institute for Progress
- Measures: expected change in initial H-1B filings if a $100K duty applied to all initial petitions, including cap-exempt
- Coverage/bias: n=16 (7 universities, 9 companies), 32% response rate, all medium/large H-1B users; hypothetical scenario; advocacy context (IFP opposes the fee)
- Format: PDF tables
- Informs: C, S (cap-exempt behaviour under a fee)
- Directness: proxy (hypothetical, large institutions)
- Effort: low
- Number: universities' median expected cut in initial H-1B petitions is 99% under a universal duty; one large university added "we would do J or O". Read. Note: the actual 2025 proclamation fee applies to new petitions for beneficiaries outside the US (consular), including cap-exempt employers, not to changes of status.

#### 2.3 IFP + NAFSA, "Surveys on International Talent Pipelines" (15 Sep 2025)
- URL: https://ifp.org/wp-content/uploads/2025-Surveys-on-International-Talent-Pipelines-1.pdf (copy: /tmp/visa-data-traces/o1/ifp/talent-pipelines-2025.pdf, .txt)
- Publisher: IFP and NAFSA
- Measures: student/postdoc stay intentions (n=1,039, incl. 271 postdocs, F-1 or J-1), prospective students (n=611), H-1B employer practices (n=75, 41% higher-ed, 31% file fewer than 5 H-1Bs a year)
- Coverage/bias: convenience samples via science societies and associations
- Informs: S (small H-1B filers exist), outcome of J-1 postdocs (intentions)
- Directness: proxy
- Effort: low
- Number: 64% of current F-1/J-1 grad students and postdocs say they will definitely or probably try to stay in the US after their program. Read.

#### 2.4 AIP FYI, "H-1B fee" tracker
- URL: https://www.aip.org/research/visa-immigration/h-1b-fee
- Publisher: American Institute of Physics (science policy news)
- Measures: timeline of the $100K fee: proclamations, USCIS guidance, litigation, proposed rule
- Informs: C (whether a cap-exempt nonprofit would face the fee)
- Directness: direct for legal status, no petition counts
- Effort: low
- Number: Sept 30, 2026 preliminary injunction (Global Nurse Force case) and DHS suspended the fee pending proceedings; Aug 25, 2026 proposed rule sets $103,265 on cap-subject H-1B petitions. Read (AIP summary; court documents not checked).

#### 2.5 Penn Wharton Budget Model, "Effects of the New $100,000 Fee and Wage-Weighted Lottery on the H-1B Visa" (3 Aug 2026)
- URL: https://budgetmodel.wharton.upenn.edu/p/2026-08-03-effects-of-the-new-100000-fee-and-wage-weighted-lottery-on-the-h-1b-visa/
- Publisher: Penn Wharton Budget Model
- Measures: share of cap-subject registrations exposed to the fee, simulated selection
- Coverage: cap-subject only (excludes cap-exempt)
- Informs: C (context only)
- Directness: proxy, not about cap-exempt
- Number: about 60.5% of FY2024 registrations were for workers abroad and thus fee-subject. Read.

#### 2.6 Bloomberg Law, "H-1B Demand Plummeted in Fallout From Trump's First $100,000 Fee" (8 Sep 2026)
- URL: https://news.bloomberglaw.com/daily-labor-report/h-1b-demand-plummeted-in-fallout-from-trumps-first-100-000-fee
- Publisher: Bloomberg Law (paywalled)
- Measures: lottery registration changes by employer (DHS data)
- Informs: C, context
- Directness: proxy (cap-subject)
- Number: registrations fell 85–100% for the most affected firms. Read (intro only; paywall).

#### 2.7 Hoover Institution, "H-1B Worker Education & Sectors of Employment" (15 Sep 2026)
- URL: https://www.hoover.org/node/390952
- Publisher: Hoover Institution (Sarah Iagudaeva)
- Measures: education and sector of approved cap-subject H-1Bs, FY2021–24, from Bloomberg FOIA records
- Coverage: 363,024 approved petitions; explicitly EXCLUDES universities/cap-exempt
- Informs: nothing on cap-exempt directly; listed because the underlying Bloomberg FOIA petition-level data is the only public file that could in principle flag employer type
- Directness: not direct
- Number: 363,024 approved cap-subject petitions analysed. Read.

#### 2.8 Ellis (ellis.com) cap-exempt employer directory
- URL: https://www.ellis.com/visa-sponsors/cap-exempt
- Publisher: Ellis (commercial job/sponsor directory)
- Measures: list of cap-exempt H-1B employers with filing counts
- Coverage: unclear method; likely derived from USCIS/DOL data
- Informs: S (whether small nonprofits appear as cap-exempt filers)
- Directness: proxy; could be scraped to count small non-university filers
- Effort: medium (scrape paginated list, classify)
- Number: 2,356 cap-exempt employers listed. Snippet.

---

### 3. IFP, NFAP, Cato

#### 3.1 IFP high-skilled immigration resource index
- URL: https://ifp.org/high-skilled-immigration-resources/
- Publisher: IFP
- Measures: index of guides and comments; no O-1 or J-1 datasets
- Relevant items: "Guide to the O-1A for STEM Researchers in the National Security Innovation Base" (https://ifp.org/o1a-natsec-innovation-base/, Sep 2024); "J-1 Research Scholar Visa FAQ" (https://ifp.org/j-1-research-scholar-visa/, Jun 2025); "Using the J-1 Exchange Visitor Visa to Support U.S. Companies in the STEM Ecosystem" (https://ifp.org/using-the-j-1-exchange-visitor-visa-to-support-u-s-companies-in-the-stem-ecosystem/, Oct 2024); "Tech hub menu" (https://ifp.org/tech-hub-menu/)
- Informs: S (IFP says umbrella J-1 sponsors partner with host companies "of any size")
- Directness: qualitative guidance
- Number: none quantitative; J-1 research scholar maximum 5 years. Read.

#### 3.2 Cato (David Bier), student-visa refusal posts
- URLs: https://www.cato.org/blog/record-student-visa-denials-trump-41-rejected-2024 ; https://www.cato.org/blog/unprecedented-student-visa-denials-2022-35-rejected
- Publisher: Cato Institute
- Measures: F-1 refusal rate from State Dept data; F only, not J
- Informs: N (as a proxy for consular scrutiny of young/academic applicants)
- Directness: proxy (F, not J)
- Effort: low, but site blocks automated fetch (Incapsula)
- Number: 278,553 student visas refused in FY2024, 41% refusal rate. Snippet (page blocked).

#### 3.3 Cato, "Why Legal Immigration Is Nearly Impossible" (policy analysis)
- URL: https://www.cato.org/policy-analysis/why-legal-immigration-nearly-impossible
- Measures: odds of getting each status; general
- Informs: background only
- Number: not extracted (page blocked).

#### 3.4 Migration Policy Institute, "Chasing Growth: The Role of National Economies in U.S. Visa Refusal Rates"
- URL: https://www.migrationpolicy.org/article/chasing-growth-role-national-economies-us-visa-refusal-rates
- Measures: B-visa refusal rates vs national income
- Informs: N
- Directness: proxy
- Number: not extracted (403). Lead only.

#### 3.5 Center for Global Development, B-visa refusal analysis (2016-era)
- URL: https://www.cgdev.org/node/3125087
- Number: about one in five B-visa applications refused (2016 era). Snippet. Dated.

---

### 4. Academic and NGO studies of J-1 outcomes

#### 4.1 Kahn & MacGarvie, "Do return requirements increase international knowledge diffusion? Evidence from the Fulbright program", Research Policy 45(6), 2016
- URL: https://ideas.repec.org/a/eee/respol/v45y2016i6p1304-1322.html ; WP: https://projects.nber.org/confer/2010/RDIA10/Kahn_MacGarvie.pdf
- Measures: effect of the J-1 two-year home-residency rule (Fulbright) on location and citations
- Coverage: 249 Fulbright PhDs vs 249 matched controls
- Informs: whether a 212(e) bar binds (relevant if visitor's J-1 would be government-funded)
- Directness: direct for 212(e)-bound J-1 students; not for scholars hosted by umbrella sponsors
- Effort: medium (paper)
- Number: sample 249 vs 249; finding is that return requirement raises home-country citations mainly for low-income countries. Snippet (abstract).

#### 4.2 Health Affairs, "Share Of Physicians With J-1 Visas Training In The US Increased Steadily, 2016–24" (Jul 2026)
- URL: https://www.healthaffairs.org/doi/10.1377/hlthaff.2025.01860
- Measures: J-1 share of residents/fellows by region and specialty
- Informs: background only (clinical J-1 is a different category)
- Directness: not direct for our case
- Number: abstract gives direction only (share rose 2016–2024). Read (abstract).

#### 4.3 Kahn, Hagopian & Johnson, "Retention of J-1 visa waiver program physicians in Washington State's HPSAs", Acad Med 85(4), 2010
- URL: https://pubmed.ncbi.nlm.nih.gov/20354376/
- Measures: where J-1 waiver physicians are after their service
- Coverage: physicians placed 1995–2003, n=141
- Informs: J-1 waiver outcomes (only route-adjacent)
- Directness: not direct
- Number: 57% (80/141) still lived in Washington. Snippet (abstract).

#### 4.4 IIE Open Doors, International Scholars 2024/25 (Feb 2026)
- URL: https://opendoorsdata.org/wp-content/uploads/2026/02/Open-Doors25_Scholars_PresentationPDF.pdf (copy: /tmp/visa-data-traces/o1/iie/od25-scholars.pdf, .txt); survey notes: https://opendoorsdata.org/about/about-international-scholars-survey/
- Publisher: Institute of International Education (NGO; State Dept-funded)
- Measures: count of international scholars at US higher-ed institutions, origin, function, visa type
- Coverage/bias: universities only (no small nonprofits); 48% of surveyed institutions reported or were imputed
- Format: PDF slides; data tables on opendoorsdata.org
- Informs: S (baseline: J-1 scholars are overwhelmingly university-hosted)
- Directness: proxy
- Effort: low
- Number: 116,540 international scholars in 2024/25 (+4%); 75% primarily research. Read (visa-type split is in chart images, not extracted).

#### 4.5 CIS analyses of DHS overstay reports (e.g. "Analyzing the New Visa Overstay Report"; "Exchange Visa Programs Operate Mainly For Cheap Labor")
- URLs: https://cis.org/Report/Analyzing-New-Visa-Overstay-Report ; https://cis.org/Report/Exchange-Visa-Programs-Operate-Mainly-Cheap-Labor-Not-Cultural-Exchange
- Publisher: Center for Immigration Studies (restrictionist)
- Measures: overstay rates for F/M/J combined; critiques DHS method
- Coverage: DHS reports do not split J by category (scholar vs intern), so no category-level overstay rate exists
- Informs: N (overstay risk is a refusal factor for 214(b))
- Directness: proxy
- Number: FY2024 student/exchange total overstay rate 3.23% vs 1.15% all categories (per CIS citing DHS). Snippet.

#### 4.6 Pew Research, "Higher share of students than tourists overstayed" (2017)
- URL: https://www.pewresearch.org/fact-tank/2017/06/06/higher-share-of-students-than-tourists-business-travelers-overstayed-deadlines-to-leave-u-s-in-2016/
- Number: FY2016 F/M/J overstay rate 2.74% vs 1.18% for B visitors. Snippet. Dated.

#### 4.7 STAT / MassINC survey of NIH-funded researchers (May 2026)
- URL: https://www.statnews.com/2026/05/04/trump-immigration-policy-stat-survey-measures-science-impact/
- Measures: researcher-reported effects of funding and immigration changes
- Coverage: 989 respondents from ~41,000 invited NIH grantees, weighted; MoE 3.3 pts
- Informs: T/N (qualitative signal that visa friction is deterring researchers)
- Directness: proxy
- Number: 14% said immigration changes caused scientists, students or postdocs to turn down offers to work in their labs. Read.

#### 4.8 IIE Fall 2025 Snapshot (via ACE)
- URL: https://www.acenet.edu/News-Room/Pages/Open-Doors-2025.aspx
- Coverage: 828 institutions; students, not scholars
- Number: 96% of institutions cited visa application concerns (delays, denials) as main reason for drop in new international enrollment. Snippet.

---

### 5. News investigations and 2025–2026 coverage

#### 5.1 AP, "AP IMPACT: US fails to tackle student visa abuses" (Dec 2010) and follow-ups (2011–2012)
- URLs: https://www.nbcnews.com/id/wbna40520265 ; https://www.mprnews.org/story/2012/05/05/us-revamps-student-workvisa-program-after-abuses
- Measures: abuse in J-1 Summer Work Travel
- Informs: route-reputation context (SWT/intern categories, not scholar)
- Directness: not direct
- Number: State later capped Summer Work Travel at 109,000 participants. Snippet.

#### 5.2 SPLC, "Culture Shock: The Exploitation of J-1 Cultural Exchange Workers" (Feb 2014)
- URL: https://www.splcenter.org/resources/reports/culture-shock-exploitation-j-1-cultural-exchange-workers/ (PDF copy: https://core.ac.uk/download/75781651.pdf)
- Publisher: Southern Poverty Law Center
- Measures: interview-based findings on SWT and Intern/Trainee
- Coverage: "hundreds" of worker interviews; advocacy
- Informs: risk that an Intern/Trainee placement is scrutinised as labour substitution
- Directness: qualitative
- Number: SWT plus Intern/Trainee bring more than 130,000 J-1 workers a year (2014). Read (exec summary via remote Chrome).

#### 5.3 New York Times J-1 investigation (Sep 2025), via secondary coverage
- URLs: https://www.business-standard.com/world-news/promised-taste-of-america-j-1-visa-workers-faced-abuse-exploitation-125092100185_1.html ; https://www.business-humanrights.org/en/latest-news/usa-multiple-companies-accused-of-exploiting-j-1-visa-workers-under-cultural-exchange-scheme/
- Measures: abuse of seasonal workers, interns and trainees in New York; sponsor finances
- Informs: context on umbrella intern/trainee sponsors' fees ("no upper limit")
- Directness: qualitative
- Number: none extracted (original paywalled, secondary 403). Lead only.

#### 5.4 Bloomberg Law, "Au Pairs, Summer Workers Ensnared in Trump Visa Interview Freeze" (17 Jun 2025)
- URL: https://news.bloomberglaw.com/labor-relations/au-pairs-summer-workers-ensnared-in-trump-visa-interview-freeze
- Measures: effect of the May 27–Jun 2025 F/M/J interview pause
- Informs: T (J-1 consular risk)
- Number: Alliance for International Exchange estimated 1,000 camp counselors and 2,600 Summer Work Travel participants affected. Snippet.

#### 5.5 SHRM (a J-1 intern/trainee/research sponsor) statement on 2025 pause
- URL: https://www.shrm.org/topics-tools/news/talent-acquisition/shrm-update-student-exchange-visa-j1-interviews
- Informs: S (umbrella sponsor volume)
- Number: SHRM says it sponsored nearly 2,000 interns, trainees and research scholars since 2023. Snippet.

#### 5.6 Harvard Crimson, State Dept probe of Harvard's Exchange Visitor Program (24 Jul 2025)
- URL: https://www.thecrimson.com/article/2025/7/24/state-department-evp-investigation/
- Informs: sponsor-designation risk is real even for large academic sponsors
- Number: none. Snippet.

---

### 6. Datasets (GitHub, Hugging Face, Kaggle, scrapers)

#### 6.1 Hugging Face `Nason/dol-visas-database`
- URL: https://huggingface.co/datasets/Nason/dol-visas-database
- Measures: DOL OFLC LCA (H-1B, H-1B1, E-3) and PERM disclosure files, cleaned and stacked
- Coverage: FY2015–FY2026 Q4; 7,596,060 LCA rows, 1,391,471 PERM rows; public domain; updated 16 Nov 2026
- Informs: C (wages), S (how often small SF nonprofits file LCAs; E-3 and H-1B1 use), proxy for cap-exempt via ACWIA/higher-ed prevailing-wage source field (if retained in the 110 columns; not checked)
- Directness: direct for LCAs (applications, not approvals)
- Effort: medium (DuckDB query)
- Number: 7.6M LCA rows. Read.

#### 6.2 Kaggle "OFLC H-1B Program Data (2011–2018)" and Hugging Face `emperor-mew/uscis-h1b`
- URLs: (Kaggle listing via search); https://huggingface.co/datasets/emperor-mew/uscis-h1b
- Measures: older LCA filings; USCIS Employer Data Hub employer-year rows 2009–2023
- Directness: proxy; HF viewer showed empty dataset
- Number: 764,803 employer-year rows (claimed). Snippet.

#### 6.3 GitHub visa wait-time and bulletin scrapers
- URLs: https://github.com/underyx/visawhen ; https://github.com/DavidBellamy/visa_dates ; github.com/surajmandalcell/visa_appointment_wait_time_scraper ; Apify "US Visa Wait Times Scraper" (https://apify.com/martc03/visa-wait-times)
- Measures: consular appointment wait times (visawhen, suraj) and visa bulletin dates (visa_dates, green cards only)
- Informs: T (consular interview wait for J-1, O-1, B)
- Directness: direct if history exists; NAFSA reports State removed wait-time info from some pages (https://nafsa.org/regulatory-information/us-visa-interview-wait-times), so scrapes may be the only history
- Effort: medium (check repos for stored history)
- Number: not extracted. Lead.

#### 6.4 MyVisaJobs J-1 employer pages
- URL: https://www.myvisajobs.com/employers/j1.aspx
- Measures: J-1 host/sponsor rankings (method unclear)
- Informs: S
- Number: not extracted. Lead.

#### 6.5 Ellis cap-exempt directory (see 2.8)

---

### 7. Forum / crowd sources with counts
- Reddit (r/O1VisaHelp, r/immigration), Trackitt O-1 tracker: searched; no aggregated counts surfaced. Trackitt pages did not appear in search results. Not usable without manual scraping.

---

### Sources looked for that do not exist (or I could not find)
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

### 8. Visitors (ESTA, B-1/B-2): surveys of travel intent, not outcomes
- WTTC, Dec 2025–Jan 2026 (https://wttc.org/news/planned-u-s-border-social-media-changes-could-reduce-visitor-spend):
  - n=4,500+ travellers from Visa Waiver countries.
  - 34% would be less likely to visit if the proposed ESTA social-media rule takes effect.
  - Measures intent. Proxy at best.
- GBTA, Jan 2026 (https://gbta.org/gbta-calls-for-balanced-approach-to-new-esta-requirements-citing-risks-to-global-business-travel-u-s-competitiveness-and-international-data-privacy-compliance/): n=571 industry professionals, 78% concerned.
- AIP policy primer (https://www.aip.org/research/policy-primer-esta-social-media-screening) and the AAS comment to CBP (Feb 2026): qualitative concern about researchers at conferences. No denial counts.
- No non-government source counts ESTA denials or secondary-inspection referrals for researchers.

---

## Part 4. Top 5 most decision-useful sources

1. **Sponsor fee and host-rule pages (Cultural Vistas, AIC, SHRM, IIE, Cenet; Part 2 A).**
   - These give the real price and the real gate for a 6-month Research Scholar or Specialist:
     - $1,400–2,110 sponsor fee, or about $2,300–3,100 all-in with insurance and SEVIS, before the $185 visa fee.
     - DS-2019 in 2–6 weeks.
   - They also show the main risk for a host with no staff. AIC's FAQ says "must have at least 6 employees onsite". IIE says scholars "cannot be self-funded". Cultural Vistas, SHRM, Cenet and IREX ask only for "a physical location and resources to host".
   - Directly answers whether a $12K, no-staff nonprofit can be a host and what it costs.
2. **Mox's Global Expert Fellowship page and Manifund fundraiser (Part 2 C).**
   - The model being copied: fellows pay their own costs, Mox charges a membership fee, and Mox uses "multiple" sponsors plus 10zeros ($240/month and up) and claims "as short as 1-2 weeks".
   - It also shows the scale gap: Mox spends about $1.2–1.5M a year with staff, against FPI's $12K.
3. **checkee.info (Part 1.1).**
   - The only source with real dated samples of how long administrative processing lasts by visa class: **median about 52–68 days for J-1, n≈300**.
   - It tells the brief to budget 2–3 extra months for Chinese or sensitive-STEM fellows, and that a ~5% refusal rate among those cases is plausible.
4. **AIC's "High-Skilled Nonimmigrant Petitions" (Part 1.8), with F1Jobs/NFAP for FY2026 (Part 3 1.1–1.2).**
   - O approvals are about 91–94%, but 24% of petitions get an RFE, and only 71% of those are approved.
   - Regular processing takes 13 months, so premium processing ($2,965) is effectively mandatory for a 6-month visit.
   - This frames O-1A as high odds for strong candidates but slow and expensive. Add $5K–15K legal fees, from firm blogs.
5. **Talent Mobility Fund grant announcement plus the Cultural Vistas 990 (Part 2 C 16, Part 2 B).**
   - Philanthropy already pays an umbrella sponsor to place J-1 Research Scholars outside universities: **Cultural Vistas was "on track to sponsor 150 J-1 Research Scholars by June 2025"** (over 140 cumulative on its site).
   - That anchors the order of magnitude: non-university Research Scholar sponsorship runs at **hundreds a year, not thousands**, at the most active umbrella.

Runner-up: VisaGrader's per-country J-1 refusal rates (10.96% worldwide FY2024). It is the quickest way to check a specific fellow's nationality, but it mixes in Summer Work Travel and au pairs.

---

## Part 5. Sources looked for that don't exist (or couldn't be reached)

- **Crowdsourced J-1 timeline tracker for umbrella-sponsored researchers.** checkee is mostly Chinese students. VisaGrader's 221(g) tracker has about 1 J-1 case. immihelp has no J-1 tracker. Trackitt has none (not found). r/J1Visa was banned in 2026.
- **Count of non-university hosts or umbrella-sponsored Research Scholars and Specialists by sponsor.** No 990, annual report or State Department table splits it. The only figure is Cultural Vistas' "over 140 to date" and the Talent Mobility Fund's target of 150.
- **Any public record of how many hosts with no staff, or under 1 year old, sponsors accepted or refused.** None published.
- **Mox's named sponsors, number of fellows, approval and denial record, or membership price for fellows.** Not public. Manifund's 2025 990 isn't filed yet, and its 2024 990 doesn't mention J-1.
- **Research Scholar or Specialist fees for CIEE, IREX, Intrax and Cenet.** Not published ("contact us").
- **Refusal or overstay rates by J-1 category (Research Scholar vs Specialist vs Intern).** Neither the State Department, DHS nor any NGO publishes them. Only F/M/J combined (3.23% overstay, FY2024, via CIS) and all-J refusal rates exist.
- **O-1A outcomes by petitioner type (agent, startup, nonprofit) or O-1A alone.** USCIS lumps O-1A, O-1B and O-2. Firm success rates have no denominators. There is no independent survey of O-1 legal fees.
- **Cap-exempt H-1B petitions from small "affiliated" nonprofits vs universities.** No public data carries a cap-exempt flag by employer type.
- **IIE Open Doors scholar data for research institutes or nonprofits.** These are excluded by design. The visa-status split is not in the public tables.
- **IFP numerical analysis of J-1 Research Scholar or O-1 usage.** IFP publishes guides and surveys, not usage counts. Its visalimbo.org wait-time history was down for maintenance on 2026-12-05.
- **ESTA denial or secondary-inspection rates for researchers.** No non-government count exists; there are only intent surveys (WTTC, GBTA).
- **Non-government data on TN, E-3 or H-1B1 outcomes** beyond DOL LCA filings (Hugging Face dataset, Part 3 6.1) and NFAP's TN denial rate (5.2% FY2025).
- **State Department J-1 "Facts and Figures"** (government, for cross-checking): HTTP 503 on 2026-12-05. A saved copy is in `../sources/crosscutting/state-bridgeusa-facts-figures-2015-2025.md`.
- **Blocked to automated fetch:** Cato, Migration Policy Institute, Health Affairs, SPLC's PDF, ProPublica's 990 XML. ProPublica's rendered 990 pages were used instead.
