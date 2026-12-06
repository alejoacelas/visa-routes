"""Usage: python3 -I parts_spainuscc.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'Spain-U.S. Chamber of Commerce (SUSCC)'
U = 'https://spainuscc.org/wp-content/uploads/2026/01/J-1-EV-Program-Host-Company-Application.-2-fusionado.pdf'
T = 'text/forms/spainuscc/J-1-EV-Program-Host-Company-Application.txt'
DT = '2026-01 (upload; PDF modified 2026-01-14)'
C = 'intern; trainee'
Q = doc_rows(S, C, 'host application form', U, DT, T, [
    ('Host Company Name', 'legal_status_ein'),
    ('Company Website', 'other'),
    ('Street Address (no P.O. Box) / City / State / Zip Code', 'residential_or_home_office'),
    ('Total # of Employees Companywide', 'staff_size'),
    ('# of Employees at Site of Activity', 'staff_size'),
    ('# of Exchange Visitors at Site of Activity', 'staff_size'),
    ('Date Business Began', 'new_organisation'),
    ('Employer Identification Number (EIN)', 'legal_status_ein'),
    ('Workers Compensation Insurance Policy Provider AND Policy Number', 'insurance_workers_comp'),
    ('The company has previously participated in the SUSCC J-1 Visa Program: [Yes / No]', 'site_visit'),
    ('The company has a companywide annual revenue in USD of: [$0-3 million / $3-10 million / $10-25 million / $25 million or more]', 'financials_revenue'),
    ('Workers Compensation Exemption: If your organization/company does NOT require a Workers Compensation Insurance Policy under the laws of the state, you must submit a document explaining the exemption. [I will attach an official document. Initial]', 'insurance_workers_comp'),
    ('Company Representative (responsible for completing this form): Mr./Ms. Full Name / Title / Telephone / Fax / Email', 'other'),
    ('EV Direct Supervisor: Mr./Ms. Full Name / Title / Telephone / Fax / Email', 'supervisor'),
    ('Department of Internship/Traineeship', 'other'),
    ('Stipend Amount per Month (USD)', 'self_funded_or_pay'),
    ('Site of Activity / Nearest Airport', 'residential_or_home_office'),
    ('Will the Exchange Visitor be paid on payroll and receive a W-2 form? [Yes / No]', 'self_funded_or_pay'),
    ('Will a contract or agreement be signed between the intern or trainee and the Host Company? [Yes / No] If yes, attach a copy of the signed document', 'other'),
    ('Financial Arrangements: Please check the box if the Host Company will provide any of the following: [Housing USD / Transportation USD / Flight Expense USD / Other USD] Please describe:', 'residential_or_home_office'),
    ('Insurance will be provided by: [Exchange Visitor / Host Company]', 'self_funded_or_pay'),
    ('What means of transportation will be available for the intern or trainee’s commute to the Host Company site of activity? [Subway / Bus / Walk / Other]', 'other'),
    ('Do you advise the purchase/lease of an automobile? [Yes / No]', 'other'),
    ('Please provide a rough estimate of monthly transportation expenses: USD', 'other'),
    ('Will the Host Company provide any assistance in finding housing for the intern or trainee? [Yes / No] If yes, please describe:', 'residential_or_home_office'),
    ('Please state a rough estimate of the monthly cost of room and board in the area the Exchange Visitor will be placed. [Room USD / Board USD]', 'residential_or_home_office'),
    ('Authorization: This is to certify that (a) ... the foreign national named herein intends to enter the United States for the purpose of practical training and does not intend to abandon his/her nonimmigrant status; ... (c) ... any substantial change in the intern/trainee’s program, activities, plans or training location must be approved, in advance, by the SUSCC. [Company Representative’s Name / Title / Signature / Date]', 'other'),
])
Q += doc_rows(S, C, 'host agreement (Third Party Agreement with Host Company)', U, DT, T, [
    ('8. Host Company will be required to allow the SUSCC the right to on-site visits of the Program location(s) where present or future Participants could be located, upon the request of the SUSCC.', 'site_visit'),
    ('10. The SUSCC must be convinced of the reputation and integrity of the Host Company. All Host Companies may be screened and vetted by the SUSCC', 'other'),
    ('12. Host Company must certify that sufficient equipment and training personnel will be dedicated to providing the specified experience to the Participant as per the DS-7002 Training/Internship Plan.', 'staff_size'),
    ('13. Host Company must agree to closely supervise Participant by means of regular meetings and progress reports.', 'supervisor'),
    ('14. Host Company must follow all IRS rules regarding salaries provided to a Participant.', 'self_funded_or_pay'),
    ('15. Host Company must abide by all local and federal health, safety and employment laws, including having adequate Workers Compensation coverage, unless exempt by state law.', 'insurance_workers_comp'),
    ('16. ... It is the responsibility of the Host Company itself a) to identify itself as the official Host Company b) to recruit its own Interns/Trainees, and c) to place them on its own internal payroll. [Initial Here]', 'self_funded_or_pay'),
    ('I certify that the information I have included as part of this application is truthful in its entirety. ... [Signature / Date of Completion / Authorization by (printed name) / Company Name]', 'other'),
])
Q += doc_rows(S, C, 'site visit checklist (Host Company Site Visit Form)', U, DT, T, [
    ('General Site Information: Organization/Company Name / Street Address / City, State ZIP / Company Representative / Trainee/Intern Supervisor (Email, Phone)', 'site_visit'),
    ('Location (1-10): Site Location / Transportation / Building / Office Appearance', 'residential_or_home_office'),
    ('Inside Office (1-10): Office Area / Reception / Meeting Room / Rest Rooms / Kitchen', 'residential_or_home_office'),
    ('Trainee/Intern Workspace (1-10): Individual Work station / Office Equipment / Supervisor direct contact', 'supervisor'),
    ('Work Environment (1-10): Decoration / Light / Formal Dress Code / Friendly Attitude', 'site_visit'),
    ('You will visit and see the location, take a few pictures of the site of activity and the intern or trainee\'s work space. Please be sure to take a photo of the company’s logo/name located at the suite or building entrance.', 'site_visit'),
])
D = [
    [S, 'J-1 EV Program Host Company Application: Offer of Internship/Traineeship, Third-Party Agreement, Site Visit guidance and form', U, DT, 'raw/forms/spainuscc/J-1-EV-Program-Host-Company-Application.pdf', 'Found via Exa. Combined PDF: host application (p1-4), host agreement (p5-7), site-visit guidance and scored site-visit form. SUSCC sponsors Intern/Trainee only.'],
]
RULES = """
# Spain-U.S. Chamber of Commerce (SUSCC) — host rules (intern; trainee)

All quotes: SUSCC, J-1 EV Program Host Company Application (with Third Party Agreement and site-visit guidance), 2026-01, https://spainuscc.org/wp-content/uploads/2026/01/J-1-EV-Program-Host-Company-Application.-2-fusionado.pdf

- **Site visit tied to size/revenue:** "Site Visits are conducted if host companies have not previously participated in the SUSCC Exchange Visa Program and do not meet at least one of these criteria: o More than 25 full-time employees o More than $3 million in annual revenue"
- **Site visit standard = professional office:** "Complete the attached form, grading each section on a scale from 1 to 10 ... The idea is to confirm the location is a suitably professional work environment" and "If a site visit shows that a Host Company is not a suitable location for the training of ayoung professional the application will be denied sponsorship." Form scores "Office Area / Reception / Meeting Room / Rest Rooms / Kitchen", "Formal Dress Code".
- **Address:** "Street Address (no P.O. Box)"
- **Payroll required:** "It is the responsibility of the Host Company itself a) to identify itself as the official Host Company b) to recruit its own Interns/Trainees, and c) to place them on its own internal payroll."
- **Workers' comp:** "Host Company must abide by all local and federal health, safety and employment laws, including having adequate Workers Compensation coverage, unless exempt by state law." and exemption: "you must submit a document explaining the exemption."
- **Supervisor:** "Host Company must agree to closely supervise Participant by means of regular meetings and progress reports."
"""
write(V + '/parts', 'spainuscc', Q, D, RULES)
