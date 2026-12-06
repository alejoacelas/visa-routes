"""Usage: python3 -I parts_aspire.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'ASSE Aspire'
U = 'https://www.architect-us.com/public/Host%20Company%20Agreement'
T = 'text/forms/aspire/Host-Company-Agreement.txt'
DT = '01/01/2024 (footer; PDF dated 2023-12-14)'
C = 'intern; trainee'
Q = doc_rows(S, C, 'host company verification form', U, DT, T, [
    ('Host Organization Name (DBA)', 'legal_status_ein'),
    ('Corporate or Parent Company (if applicable)', 'legal_status_ein'),
    ('Complete Address (please include City, State and Zip Code)', 'residential_or_home_office'),
    ('Year Registered/Incorporated', 'new_organisation'),
    ('State Registered/ Incorporated', 'legal_status_ein'),
    ('Employer ID Number', 'legal_status_ein'),
    ('Number of Full Time Employees Onsite at Location:', 'staff_size'),
    ('Number of J1 Trainee/Interns Onsite at Location', 'staff_size'),
    ('Number of H-2B workers at Location:', 'staff_size'),
    ('Annual Revenue [$0 - $3 Million / $3 - $10 Million / $10 - $25 Million / $25 Million or More]', 'financials_revenue'),
    ('Type of Company [LLC / ‘S’ Corp / ‘C’ Corp / Other]', 'legal_status_ein'),
    ('Do you carry a valid Worker’s Compensation Policy? [Yes / No]', 'insurance_workers_comp'),
    ('If yes, will the coverage be maintained for any and all trainee/intern’s program duration? [Yes / No] Please attach a copy of the Policy Summary', 'insurance_workers_comp'),
    ('Housing [trainee/intern search on own / Host Company]', 'residential_or_home_office'),
    ('Estimated monthly cost of Host Company Housing (please provide additional information in the next page) $____/month', 'residential_or_home_office'),
    ('Estimated monthly cost of room and board in the area where trainee/intern is placed $____/month', 'residential_or_home_office'),
    ('Transportation available for the trainee/intern commute to training site: [Host Company provided (company car or shuttle) / Public Transportation / Walk / Other]', 'residential_or_home_office'),
    ('Do you recommend an automobile purchase? [Yes / No] Estimated transportation expenses: $____/month', 'other'),
    ('Company Description (please attach additional materials such as brochures, company summary, etc)', 'other'),
    ('Do you have any full-time or part-time employees involved in teaching or responsible for childcare? [Yes / No]', 'other'),
    ('Will you have any trainees or interns involved in teaching or responsible for childcare? [Yes / No]', 'other'),
    ('Do you have any full-time or part-time employees involved with providing medical treatment to human or animal patients or having any contact with human or animal patients? [Yes / No]', 'other'),
    ('Will you have any trainees or interns involved with providing medical treatment to human or animal patients or having any contact with human or animal patients? [Yes / No]', 'other'),
    ('Do you have any full-time or part-time employees involved with clients in a medical, psychological or social services setting? [Yes / No]', 'other'),
    ('Will you have any trainees or interns involved with clients in a medical, psychological or social services setting? [Yes / No]', 'other'),
    ('Is your Company in the business of hiring individuals for the purpose of supplying workers to other businesses, where the workers remain on your payroll and the other businesses pay you a fee? [Yes / No]', 'other'),
    ('Will you have any trainees or interns spending more than 20% of their time on clerical work? [Yes / No]', 'other'),
    ('Additional information (please add information regarding Host Company Housing and/or Transportation and Part 2)', 'residential_or_home_office'),
])
Q += doc_rows(S, C, 'host agreement (initialled clauses)', U, DT, T, [
    ('Initial 1. I acknowledge that the information on the Host Company Verification form, Host Company Training Information forms, and the DS-7002 Training/Internship Placement Plans are true and correct and truly reflect the objectives of the trainee/intern.', 'other'),
    ('Initial 4. I shall provide adequate space, equipment, plant, and on-site supervision dedicated to the trainee/intern.', 'supervisor'),
    ('Initial 5. ... we, therefore, have no intent to employ any trainee/intern upon completion of the training/internship period and will not sponsor and/or petition for temporary or permanent work visas for any participants (i.e. H-1B) during the program.', 'other'),
    ('Initial 6. I understand that the training/internship program is not a means to avoid hiring US workers for regular part-time or full-time employment with my company.', 'staff_size'),
    ('Initial 7. I also understand that the trainee/intern shall not be given the tasks and responsibilities that allow him/her to displace a part-time and/or full-time employee.', 'staff_size'),
    ('Initial 8. I shall comply with United States federal, state, and local labor and wage regulations for J- visa holders in the trainee/intern category.', 'self_funded_or_pay'),
    ('Initial 9. I shall conduct an entry orientation for the trainee/intern and inform him/her of the company’s rules and policies at the beginning of the training/internship program.', 'other'),
    ('Initial 11. I shall inform ASSE ASPIRE if the Host Company’s contact information, including the address where the training/internship is taking place, changes at any time during the program.', 'residential_or_home_office'),
    ('Initial 12. I understand that any changes to the Training/Internship Placement Plan including change in training location, supervisor and/or change in rotations can only take place after the written approval from ASSE ASPIRE', 'supervisor'),
    ('Initial 14. I am aware that our company must evaluate the trainee/intern’s performance. I confirm that the company will complete and submit the Mid-point and Final Evaluation in a timely manner as they are required by ASSE ASPIRE.', 'supervisor'),
    ('Initial 15. I shall promptly respond to every contact that ASSE ASPIRE makes with my company, or ensure there is a contact person available to coordinate with ASSE ASPIRE.', 'other'),
    ('Initial 21. I acknowledge that I have spoken with a representative from ASSE ASPIRE, and that I understand all of the regulations of the program.', 'other'),
    ('AGREED AND ACCEPTED: HOST COMPANY NAME / Name of Signatory / Position in the Company / Signature / Date', 'other'),
])
D = [
    [S, 'Host Company Agreement + Host Company Verification form (ASSE Aspire Intern and Trainee Program)', U, DT, 'raw/forms/aspire/Host-Company-Agreement.pdf', 'Hosted by partner Architect-US (lead already in marketing scan). 21 initialled clauses plus 2-part verification form.'],
    [S, 'Host Company Training Information form', '', '', '', 'NOT FOUND (referenced in agreement clause 1). aspireww.com hosts intern/trainee handbooks for participants only.'],
    [S, 'Site visit checklist / host handbook', '', '', '', 'NOT FOUND. ASSE Aspire sponsors Intern/Trainee/SWT only (no RS/STS/Specialist).'],
]
RULES = """
# ASSE Aspire — host rules (intern; trainee)

- **Extra review for social-services settings:** "If YES to any of the below Part 2 questions, please explain on an attached sheet, so we can assess whether ASSE ASPIRE can sponsor interns and trainees assigned to your company" — Part 2 includes "Do you have any full-time or part-time employees involved with clients in a medical, psychological or social services setting?" and childcare/teaching questions. — ASSE Aspire, Host Company Agreement / Host Company Verification, 01/01/2024, https://www.architect-us.com/public/Host%20Company%20Agreement
- **Supervision / space:** "I shall provide adequate space, equipment, plant, and on-site supervision dedicated to the trainee/intern." — same, clause 4.
- **Workers' comp:** verification form asks "Do you carry a valid Worker’s Compensation Policy?" and "will the coverage be maintained for any and all trainee/intern’s program duration?" with "Please attach a copy of the Policy Summary" — same.
- **Host-provided housing allowed (asked):** "Housing ☐trainee/intern search on own ☐Host Company" and "Estimated monthly cost of Host Company Housing" — same.
- **All fields mandatory:** "Part 1 (please fill out the information – all fields are mandatory)" — same.
- **Staff size / site visit (partner Architect-US, already in marketing scan):** 4 full-time payroll employees (3 in exceptional cases) and "If the company has less than 25 employees, then a 'Site Visit' will be necessary" — Architect-US, https://www.architect-us.com/blog/2019/04/eligibility-requirements-for-an-american-company-to-host-j1-participant/ (see visa-options/sponsors/scans for the verbatim lines).
"""
write(V + '/parts', 'aspire', Q, D, RULES)
