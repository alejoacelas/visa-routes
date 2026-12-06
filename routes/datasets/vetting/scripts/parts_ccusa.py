"""Usage: python3 -I parts_ccusa.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'CCUSA (Camp Counselors USA) Practical Training USA / Intern USA'
U = 'https://ccusa.com/wp-content/uploads/2023/08/App-InternUSA-Employer.pdf'
T = 'text/forms/ccusa/App-InternUSA-Employer.txt'
DT = '2023-08 (upload path)'
C = 'intern; trainee'
Q = doc_rows(S, C, 'employer (host) application form', U, DT, T, [
    ('Name of Company offering position', 'legal_status_ein'),
    ('Name of Trainee’s / Intern\'s Supervisor / Title', 'supervisor'),
    ('Type of Company', 'legal_status_ein'),
    ('Federal Tax ID # (EIN)', 'legal_status_ein'),
    ('Number of Full-time employees at Trainee/Intern\'s site of activity:', 'staff_size'),
    ('Annual revenue at Trainee/Intern\'s site of activity', 'financials_revenue'),
    ('Address where training program will take place: Street / City / State / Zip Code', 'residential_or_home_office'),
    ('3. Compensation per month', 'self_funded_or_pay'),
    ('4. Will housing or board be included or offered? [Yes / No] If yes, give specifics.', 'residential_or_home_office'),
    ('5. Will transportation be offered or reimbursed? [Yes / No] If yes, give specifics.', 'other'),
    ('6. Will the trainee rotate among various departments? [Yes / No] If yes, give specifics.', 'staff_size'),
    ('7. How will the trainee be introduced to your company (including staff and company activities)?', 'other'),
    ('8. How often will the trainee be evaluated, by whom and using what methods?', 'supervisor'),
    ('CHECKLIST: Your worker\'s compensation insurance page showing validity dates and coverage amounts.', 'insurance_workers_comp'),
    ('CHECKLIST: The license or certificate that allows you do business in your state or locality. If you are a non-profit organization please provide proof of your 501(c)3 status.', 'legal_status_ein'),
])
Q += doc_rows(S, C, 'host agreement (Company Letter of Agreement)', U, DT, T, [
    ('Company agrees to provide to each CCUSA Trainee/Intern: 5. Information about the stipend, if any, offered to the Trainee/Intern', 'self_funded_or_pay'),
    ('Company agrees to provide to each CCUSA Trainee/Intern: 6. Information about the community and living expenses and assistance with housing arrangements', 'residential_or_home_office'),
    ('Company agrees to provide CCUSA: 2. Complete evaluations on each Trainee/Intern through the full term of the program', 'supervisor'),
    ('Company further agrees that: 1. A CCUSA Trainee/Intern is not displacing a full-time or part-time US employee', 'staff_size'),
    ('Company further agrees that: 2. Sufficient physical plant, equipment, and trained personnel will be dedicated to provide the training specified', 'staff_size'),
    ('Release: Company agrees to waive and release all claims against CCUSA ...', 'insurance_workers_comp'),
])
Q += doc_rows(S, C, 'participant and company agreement (completed by employer)', U, DT, T, [
    ('Company name: / Supervisor/Manager: / Company address / Telephone / Email', 'supervisor'),
    ('Salary/Stipend / Pay Period: [Every two weeks / Every week / Other]', 'self_funded_or_pay'),
    ('Overtime? [Yes / No] If yes, what is the rate of hourly pay for overtime?', 'self_funded_or_pay'),
    ('Will the trainee be responsible for paying any fees for outside classes or seminars? [Yes / No] If yes, please give costs:', 'self_funded_or_pay'),
    ('Is employee housing available? [Yes / No]', 'residential_or_home_office'),
    ('Housing Type: [Apartment / Dorm / Other] Deposit amount:', 'residential_or_home_office'),
    ('If no housing is available, what is the annual cost of housing in the vicinity of employment?', 'residential_or_home_office'),
    ('Do you require the trainee to provide: Criminal Background Check [Yes / No] Medical History [Yes / No]', 'other'),
])
D = [
    [S, 'Practical Training USA / Intern USA Employer Application (with Letter of Agreement and Participant and Company Agreement)', U, DT, 'raw/forms/ccusa/App-InternUSA-Employer.pdf', 'Found via Exa. Checklist accepts nonprofit 501(c)(3) proof. Site visit "may" be needed. Not checked whether CCUSA still runs this intern/trainee program in 2026.'],
]
RULES = """
# CCUSA Practical Training USA / Intern USA — host rules (intern; trainee)

All quotes: CCUSA, Practical Training USA / Intern USA Employer Application, 2023-08, https://ccusa.com/wp-content/uploads/2023/08/App-InternUSA-Employer.pdf

- **Nonprofit hosts expected:** "The license or certificate that allows you do business in your state or locality. If you are a non-profit organization please provide proof of your 501(c)3 status."
- **Site visit:** "As per the US Department of State regulations, CCUSA may need to conduct a site visit of your company/location."
- **Employee housing asked (allowed):** "Is employee housing available? Yes No Housing Type: Apartment Dorm Other"
- **Staff:** "Sufficient physical plant, equipment, and trained personnel will be dedicated to provide the training specified"
"""
write(V + '/parts', 'ccusa', Q, D, RULES)
