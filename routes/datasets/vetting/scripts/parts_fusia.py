"""Usage: python3 -I parts_fusia.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import write

V = sys.argv[1]
S = 'FUSIA Communications'
R = 'retrieved 2026-12-06'
REQ = 'https://www.fusia.net/j1req'
D = [
    [S, 'Host application (Panel 02 A-E in FUSIA online panel)', 'https://www.fusia.net/login', '', 'raw/forms/fusia/login.frames.json', 'BEHIND LOGIN. j1how page: "hosts must complete Panel 02 A-E, followed by an interview, document signing, and fee payment." Login page read (ID/password only). Public /apply registration lists participant tracks only (CCIP-NYC, NTU-OEP, NTU-USA, Self-Sourced); no host registration option visible.'],
    [S, 'Apply / registration page', 'https://www.fusia.net/apply', R, 'raw/forms/fusia/apply.frames.json', 'Participant registration; fields read, not submitted. Not tabulated as host questions.'],
    [S, 'Host written agreement with sponsor', 'https://www.fusia.net/index.php?ev_id=4&n=17', '', '', 'NOT PUBLIC. Orientation page: hosts "implement exchange visitor program(s) through a written agreement with the designated sponsor." No copy found (Exa, site pages, login wall).'],
    [S, 'Host requirements checklist ("For US Entities Hosting J-1 Interns")', REQ, 'retrieved 2026-12-05 (marketing scan)', '../../../visa-options/sponsors/raw/fusia-communications-inc/02-j1req.md', 'Already collected as marketing scan; quoted in fusia.rules.md because it lists host vetting conditions in checklist form.'],
    [S, 'Host roster / host photos pages', 'https://www.fusia.net/hostroster', R, 'raw/forms/fusia/hostroster.frames.json; raw/forms/fusia/hostphotos.frames.json', 'Host roster page returned 400 Bad Request headless; host photos page has no questions.'],
    [S, 'CCIP host company call (press release, 2010)', 'https://news.pressrelease.com/news/ccip-calls-for-host-company-applications-165630', '2010-01-13', 'raw/forms/fusia/exa-orientation-pressrelease.json', 'Historical; says stipend not mandatory for CCIP hosts.'],
    [S, 'Training plan template / site visit checklist / host handbook', '', '', '', 'NOT FOUND. Searched Exa (host application, host agreement, DS-7002), fusia.net pages (apply, login, hostroster, j1req, j1how, orientation). FUSIA sponsors J-1 Intern (and Early Career STEM initiative); no RS/STS/Specialist designation.'],
]
RULES = """
# FUSIA Communications — host rules (host application itself is behind the FUSIA online panel login)

All quotes below: FUSIA, "For US Entities Hosting J-1 Interns", www.fusia.net/j1req, retrieved 2026-12-05 (category: intern).

- **New organisation / EIN:** "Operate as a US entity with EIN and at least one year of operation"
- **Vetting records:** "Cooperate with FUSIA to conduct necessary vetting by providing required records timely"
- **Workers' comp:** "Have Worker’s Compensation Insurance or equivalent coverage for EVs, unless exempt under state law"
- **Staff onsite:** "Have sufficient resources, facilities, equipment, and trained staff onsite to conduct the training"
- **Site visit tied to size/revenue:** "Allow FUSIA site visitation if the organization has fewer than 25 full-time staff or less than $3M in annual revenue, unless exempt"
- **Residential / home office excluded:** "Have a professional office setting conducive to training, as determined by FUSIA, excluding home-based or retail environments"
- **No remote work:** "Remote or hybrid work arrangements are not allowed due to the nature of the exchange visitor program"; site summary: "Provide a safe, accessible location with necessary resources, no remote work, and a professional office environment near EV housing."
- **Location vs housing:** "Ensure the site is in a safe area, accessible by public transportation, and within 25 miles of EV housing"
- **Supervisor:** "Have at least one knowledgeable and experienced staff onsite at all times" and "Assign one staff as the Main Program Supervisor (MPS/POC) and a Primary Phase Supervisor (PPS) for each DS-7002 phase"
- **Supervisor must be W-2 full-time employee:** "PPS(s) have a postsecondary certification or degree, or at least two years of professional experience in EV’s training field, work full-time and provide direct, onsite supervision to EV. Each PPS can supervise up to 3 interns concurrently unless otherwise permitted by FUSIA. Both MPS and PPS are W-2 employees of Host, can sign program-related documents, have a company domain email, can be reached via mobile for emergencies"
- **Pay / unpaid:** "Salaried positions are compensated as W-4 employees; 1099 workers are not considered employees" and "Unpaid or stipend positions meet DOL flsa1_ek requirements and any state or local laws"
- **Hours / clerical:** "Full-time commitment (32+ hours a week)" and "Clerical duties must not exceed 20%"
- **Other:** "Have no outstanding labor, health, or safety litigations, and do not violate any US laws"; "Is not, and does not involve, staffing or employment agencies in this program or for EV recruitment or training"; "Have screened EV with a documented interview and issued an offer letter with relevant details"
- **Participant funds (self-funded):** "You should have access to financial resources, either personally or through a sponsor, exceeding USD 450 per program week, and be prepared to provide proof of funds. While up to 50% of the minimum financial requirement may be covered by a stipend earned during the program" — same page (participant section).
- **Host application process:** "prospective J-1 interns must complete Panel 01 A-F, and hosts must complete Panel 02 A-E, followed by an interview, document signing, and fee payment." — FUSIA, www.fusia.net/j1how, retrieved 2026-12-05.
- **Written agreement:** "Hosts (also called “host companies” or “host organizations”) are third-party US-based entities that implement exchange visitor program(s) through a written agreement with the designated sponsor." — FUSIA, Resources - Orientation, https://www.fusia.net/index.php?ev_id=4&n=17, retrieved 2026-12-06.
"""
write(V + '/parts', 'fusia', [], D, RULES)
