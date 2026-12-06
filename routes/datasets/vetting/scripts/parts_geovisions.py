"""Usage: python3 -I parts_geovisions.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'GeoVisions (Teacher Lounge)'
R = 'retrieved 2026-12-06'
U = 'https://www.teacherlounge.org/wp-content/uploads/2026/04/Self-Arranged-Offer-Form-and-Host-Agreement.pdf'
T = 'text/forms/geovisions/Self-Arranged-Offer-Form-and-Host-Agreement.txt'
DT = '2026-03-06 (PDF creation; agreement footer 251208F)'
C = 'teacher; intern; trainee'
Q = doc_rows(S, C, 'host offer form (school districts)', U, DT, T, [
    ('District & School Name:', 'legal_status_ein'),
    ('District Main Address:', 'residential_or_home_office'),
    ('Website:', 'other'),
    ('EIN:', 'legal_status_ein'),
    ('Primary Contact Name: / Primary Contact Job Title: / Email: / Phone 1:', 'other'),
    ('Number of Full-Time Employees at District (not including J1 Exchange Visitors:', 'staff_size'),
    ('Current # of J-1 exchange visitors:', 'staff_size'),
    ('Contributing to Program Fees for J-1 Intern/Trainee programs: Yes / No If yes, please list $ amount:', 'self_funded_or_pay'),
    ('Required Hours for Exchange Visitor:', 'other'),
    ('Supervisor Name:', 'supervisor'),
    ('Payroll Schedule: / Overtime Applicable:', 'self_funded_or_pay'),
    ('Position Information: Number of Openings / Position Title / Salary/wage / Special Requirements / Position Details & Description / Bonuses & Incentives', 'self_funded_or_pay'),
    ('For Intern/Trainee programs, we are required to have campus information such as Full-Time Employees on site, Annual Revenue Range of the previous year, Supervisor contact information.', 'financials_revenue'),
    ('Is Housing Provided by the Host District:', 'residential_or_home_office'),
    ('Name of housing lead: / Address: / Is public transportation available: / Deposit amount: / Weekly Rent cost: / Is housing furnished: / Distance to place of district/school:', 'residential_or_home_office'),
])
Q += doc_rows(S, C, 'host agreement (Host School Agreement)', U, DT, T, [
    ('Host School/District shall provide Teacher Lounge with the following: i. Host School/District’s Federal Employer Identification Number (EIN);', 'legal_status_ein'),
    ('ii. A copy of Host School/District’s current state accreditation;', 'legal_status_ein'),
    ('iii. Proof of a valid Worker’s Compensation Policy or proof of a state exemption from requirement of such coverage;', 'insurance_workers_comp'),
    ('iv. The total number of J-1 Exchange Visitors per program currently hosted by Host School/District;', 'staff_size'),
    ('vi. If Host School/District provides housing and/or transportation to and/or from the site of activity, Host School/District shall provide Teacher Lounge with details of all such arrangements, including: the cost to Participants; whether such arrangements deduct costs from Participants’ wages; and the market value in accordance with the Fair Labor Standards Act if considered part of the compensation packages.', 'residential_or_home_office'),
])
D = [
    [S, 'Self-Arranged Offer Form and Host (School) Agreement', U, DT, 'raw/forms/geovisions/Self-Arranged-Offer-Form-and-Host-Agreement.pdf', 'K-12 school districts only (teacher; intern/trainee in schools). Agreement pages not tabulated in full.'],
    [S, 'Special Education Paraprofessional TA INTERN TIPP Template (docx)', 'https://www.teacherlounge.org/wp-content/uploads/2026/04/Special-Education-Paraprofessional-TA-INTERN-TIPP-Template.docx', R, 'raw/forms/geovisions/Special-Education-Paraprofessional-TA-INTERN-TIPP-Template.docx', 'Sponsor DS-7002 template for school interns; not tabulated (school-specific).'],
    [S, 'Employer Handbook (January 2017)', 'https://www.geovisions.com/wp-content/uploads/2018/06/Employer_handbook-JANUARY-2017.pdf', '2017-01', 'raw/forms/geovisions/Employer_handbook-JANUARY-2017.pdf', 'Summer Work Travel employers; out of scope; not tabulated.'],
    [S, 'Employer FAQ', 'https://www.geovisions.com/wp-content/uploads/2018/07/GeoVisionsEmployer-FrequentlyAskedQuestions.pdf', '2018-07 (upload)', 'raw/forms/geovisions/GeoVisionsEmployer-FrequentlyAskedQuestions.pdf', 'Summer Work Travel; not tabulated.'],
    [S, 'Business host application for intern/trainee', 'https://www.geovisions.com/', '', '', 'NOT FOUND: GeoVisions J-1 intern/trainee now marketed via Teacher Lounge for schools only; no business host form.'],
]
RULES = """
# GeoVisions (Teacher Lounge) — host rules (school districts; teacher, intern, trainee)

- **Intern/trainee host data required:** "For Intern/Trainee programs, we are required to have campus information such as Full-Time Employees on site, Annual Revenue Range of the previous year, Supervisor contact information." — Teacher Lounge, Self-Arranged Offer Form and Host Agreement, 2026, https://www.teacherlounge.org/wp-content/uploads/2026/04/Self-Arranged-Offer-Form-and-Host-Agreement.pdf
- **Documents:** "Host School/District shall provide Teacher Lounge with the following: i. Host School/District’s Federal Employer Identification Number (EIN); ii. A copy of Host School/District’s current state accreditation; iii. Proof of a valid Worker’s Compensation Policy or proof of a state exemption from requirement of such coverage;" — same document.
- **Housing provided by host must be disclosed:** "If Host School/District provides housing and/or transportation to and/or from the site of activity, Host School/District shall provide Teacher Lounge with details of all such arrangements, including: the cost to Participants; whether such arrangements deduct costs from Participants’ wages; and the market value in accordance with the Fair Labor Standards Act if considered part of the compensation packages. If Host School/District does not provide housing, Host School/District will provide appropriate housing leads" — same document.
"""
write(V + '/parts', 'geovisions', Q, D, RULES)
