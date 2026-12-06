"""Usage: python3 -I parts_amideast.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'AMIDEAST'
R = 'retrieved 2026-12-06'
CF = 'https://www.cognitoforms.com/Amideast2/BridgeUSAJ1ExchangeVisitorProgramInterestForm'
J1 = 'https://www.amideast.org/our-work/develop-a-skill/internship/j-1-exchange-visitor-programs'
Q = doc_rows(S, 'intern; trainee', 'institutional interest form (Cognito Forms)', CF, R, 'text/forms/amideast/cognito-interest-form.txt', [
    ('This form should be completed by an institution representative.', 'other'),
    ('Full Name*', 'other'),
    ('Position / Title* (Your current job title or position.)', 'other'),
    ('Organization / Institution Name*', 'legal_status_ein'),
    ('Phone Number*', 'other'),
    ('City*', 'other'),
    ('Email Address*', 'other'),
    ('Interested In* [J-1 Intern Program / J-1 Trainee Program]', 'other'),
    ('Has your institution secured one or more U.S. host organizations for your intern(s)/ trainee(s), or will you require Amideast’s assistance in identifying potential host organizations?* [We have host organizations secured / We would like assistance securing placements]', 'other'),
    ('Field(s) of interest for internship or training* [Agriculture, Forestry and Fishing / Arts and Culture / Construction and Building Trades / Education, Social Sciences, Library Science, Counseling and Social Services / Health Related Occupations / Hospitality and Tourism / Information Media and Communications / Management, Business, Commerce and Finance / Public Administration and Law / Science, Technology, Engineering and Mathematics (STEM) / Architecture / Industrial Occupations]', 'other'),
    ('Message / Additional Information', 'other'),
])
D = [
    [S, 'BridgeUSA (J-1) Exchange Visitor Program Interest Form (Cognito Forms)', CF, R, 'raw/forms/amideast/cognito-interest-form.frames.json', 'Linked from Amideast Tunisia J-1 page. Institutional lead form for intern/trainee; read headless, not submitted.'],
    [S, 'J-1 Exchange Visitor Programs page (HQ)', J1, R, 'raw/forms/amideast/j1-page.html', 'Intern/trainee and academic (Research Scholar & Professor, Specialist, Student). Contact by email only (J1visasponsorship@amideast.org); no host form linked.'],
    [S, 'J-1 page (Tunisia) and J-1 Visa Program (West Bank)', 'https://www.amideast.org/tunisia/develop-a-skill/customized-training/j-1-visa-exchange-visitor-internship-and-training', R, 'raw/forms/amideast/tunisia-j1.html; raw/forms/amideast/westbank-j1.html', 'Country pages; Tunisia links the Cognito interest form.'],
    [S, 'J-1 internship and training page (archived 2024)', 'https://web.archive.org/web/20240303/https://www.amideast.org/our-work/develop-a-skill/internship/j-1-visa-exchange-visitor-internship-and-training-programs', 'Wayback 2024-03-03', 'raw/forms/amideast/wb-j1-2024.html', 'Participant eligibility only.'],
    [S, 'Host application / host agreement / training plan template / site visit checklist / host handbook', '', '', '', 'NOT FOUND. Searched Exa (host application, host agreement, research scholar host), amideast.org pages, Wayback CDX for /our-work/develop-a-skill/internship and /sites/default/files/otherfiles/hq/. Amideast handles hosts by email and works with MENA institutional sponsors; Fulbright handbooks found are for its government-grant programs, not this J-1 designation.'],
    [S, 'Research Scholar / Specialist host documents', J1, '', '', 'NOT FOUND. Page: "For J-1 academic programs, Amideast works exclusively with U.S. host organizations or MENA-based institutional sponsors"; no forms published.'],
]
RULES = """
# AMIDEAST — rules from public J-1 pages and forms (no host application, agreement or checklist is public)

- **Who can apply (institutional only):** "For J-1 intern exchange visitor programs, Amideast works exclusively with U.S. host organizations or MENA-based institutional sponsors interested in supporting prospective intern exchange visitors." — AMIDEAST, J-1 Exchange Visitor Programs, retrieved 2026-12-06, https://www.amideast.org/our-work/develop-a-skill/internship/j-1-exchange-visitor-programs
- **Academic categories (Research Scholar, Specialist):** "For J-1 academic programs, Amideast works exclusively with U.S. host organizations or MENA-based institutional sponsors interested in supporting prospective exchange visitors under these categories." — same page.
- **Who pays (self-funded):** intern/trainee: "Costs must be covered by the host organization or the participant." Academic programs: "Costs must be covered by the host organization or the participant’s institutional sponsor." — same page.
- **Participant funds:** "Show financial means to cover living expenses, insurance, and visa-related fees." — same page (eligibility requirements, all applicants).
- **Form completed by institution:** "This form should be completed by an institution representative. Individuals interested in the program are encouraged to contact their university or employer to initiate an institutional application with us." — AMIDEAST, BridgeUSA (J-1) Exchange Visitor Program Interest Form, retrieved 2026-12-06, https://www.cognitoforms.com/Amideast2/BridgeUSAJ1ExchangeVisitorProgramInterestForm
"""
write(V + '/parts', 'amideast', Q, D, RULES)
