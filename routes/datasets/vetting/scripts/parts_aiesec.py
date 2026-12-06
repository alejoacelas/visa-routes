"""Usage: python3 -I parts_aiesec.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'AIESEC United States (Global Current)'
R = 'retrieved 2026-12-06'
B = 'https://www.aiesecus.org/documents/'
APP = B + 'Step-2---GC-Application-Host-Company-2027.pdf'
AT = 'text/forms/aiesec/Step-2---GC-Application-Host-Company-2027.txt'
C = 'intern; trainee'
D27 = '2027 (form edition, ©2027)'
Q = []
Q += doc_rows(S, C, 'host application form', APP, D27, AT, [
    ('Company Name:', 'legal_status_ein'),
    ('Physical Address: Street / City / State / ZIP Code', 'residential_or_home_office'),
    ('Phone: / Fax:', 'other'),
    ('Company’s Website (required):', 'other'),
    ('Year host company was established:', 'new_organisation'),
    ('Type of Business / Description of Company Activities:', 'other'),
    ('Parent Company (if applicable):', 'legal_status_ein'),
    ('Federal Tax ID Number:', 'legal_status_ein'),
    ('Workers Compensation Insurance Policy Available? [Yes / No]', 'insurance_workers_comp'),
    ('Workers Compensation Insurer’s Name:', 'insurance_workers_comp'),
    ('Workers Compensation Insurer’s Policy Number: *MUST include copy of current & unexpired certificate - REQUIRED', 'insurance_workers_comp'),
    ('Annual Revenue company-wide in U.S.:', 'financials_revenue'),
    ('Number of Employees company-wide in U.S.:', 'staff_size'),
    ('Number of full time Employees on-site where Trainee/Intern is Placed:', 'staff_size'),
    ('Number of Any Additional International Trainees/Interns on-site:', 'staff_size'),
    ('Company Contact’s Name: / Contact’s Title: / Phone: / Email Address: / Fax:', 'other'),
    ('Name of Alternate Contact or Participant Supervisor (required): / Contact’s Title: / Phone: / Email Address: / Fax:', 'supervisor'),
    ('Site of Activity (1-4): Name of Location / Street / City / State / Zip Code / Dates of Training: From: To: / Phone / Fax', 'residential_or_home_office'),
    ('Site of Activity: Number of FT Employees at Site of Activity:', 'staff_size'),
    ('Site of Activity: Annual Revenue at Site of Activity:', 'financials_revenue'),
    ('Why is your company using the Exchange Visitor Program?', 'other'),
    ('Why has your company selected this candidate for an offer of training or internship?', 'other'),
    ('I confirm a representative from the Host Company interviewed the applicant and certifies that this applicant has verifiable English language skills sufficient to function on a day-to-day basis in their training environment.', 'other'),
    ('Global Current will only sponsor foreign nationals for J-1 visas when the host company accepts that it will not pursue ANY visa including the H-1B visa (including consular notification) and/or make any offer of U.S. employment to the exchange visitor during their J-1 training or internship program. Please confirm that your company agrees to these terms.', 'other'),
    ('They are not permitted to train before the start date or past the end date specified on the DS-2019 form. Please confirm that your company understands these terms.', 'other'),
    ('Reception & Orientation Plan: Please describe both the reception plan (picking the Trainee/Intern up from the airport, assisting with housing, etc.) and the structured orientation plan your company will provide for the Trainee or Intern.', 'residential_or_home_office'),
    ('Please describe the cross-cultural activities the the Trainee or Intern will participate in during the program.', 'other'),
    ('How did you hear about Global Current?', 'other'),
])
Q += doc_rows(S, C, 'host agreement (in host application)', APP, D27, AT, [
    ('The Host Company will: 2. Provide the Training/Internship onsite at the site of activity as outlined in the Form DS-7002;', 'residential_or_home_office'),
    ('The Host Company will: 3. Provide compensation in the form of stipend and/or other benefits to the Trainee/Intern as outlined in the DS-7002 (should compensation be offered, third-party staffing/employment agencies are strictly prohibited from being contracted to pay J-1 program participants); 1099s: It is inappropriate to classify interns/trainees as independent contractors for the duration of their program', 'self_funded_or_pay'),
    ('The Host Company will: 8. Complete all evaluations administered by Global Current and/or AIESEC U.S. in order to maintain ccompliance with J-1 visa regulations', 'supervisor'),
    ('The Host Company will: 10. Notify Global Current immediately about any changes to the Training/Internship duration, location, supervisor change or other status change.', 'supervisor'),
    ('The Host Company will: 11. Arrange for, advise on, or provide access to affordable housing and transportation;', 'residential_or_home_office'),
    ('Placement Eligibility: The Host Company certifies that: 1. The candidate meets either of the following eligibility requirements for the J-1 Trainee/Intern Program ...', 'other'),
    ('Placement Eligibility: 2. The Trainee/Intern has been screened for English skills ...', 'other'),
    ('Training/Internship Programs — The Host Company certifies that: 3. The proposed Training/Internship will not fill a staff vacancy, and the Trainee/Intern will not displace a part-time or full-time American worker;', 'staff_size'),
    ('The Host Company certifies that: 4. Continuous onsite training, supervision, and periodic evaluation of the Trainee/Intern will be provided;', 'supervisor'),
    ('The Host Company certifies that: 5. Sufficient facilities, equipment and qualified personnel are available onsite to provide the Training/ Internship specified;', 'staff_size'),
    ('The Host Company certifies that: 6. No transfer of visa status or offer of employment in the U.S. will be made to the Trainee/Intern at any time during the program or upon completion of the program.', 'other'),
    ('Orientations and Evaluations: 2. The Host Company is responsible for ensuring the Trainee/Intern’s arrival orientation and providing the Trainee/Intern with information on the following: local community resources (public transportation, medical centers, schools, libraries, etc.), locally available healthcare, and cross-cultural activities.', 'other'),
    ('Insurance: The Host Company understands that: 1. Enrollment of participants in Global Current’s group insurance plan is mandatory;', 'insurance_workers_comp'),
    ('I understand and agree to the following: The Intern/Trainee\'s program duties must not involve more than 20% clerical work.', 'other'),
    ('I understand and agree to the following: The program must include varied cultural opportunities inside as well as outside of the professional space.', 'other'),
    ('I understand and agree to the following: I confirm that the Host company training site of activity is located at a commercial address.', 'residential_or_home_office'),
    ('I understand and agree to the following: I understand that Global Current/AIESEC United States reserves the right to conduct a site visit either before or during the J-1 program in addition to mandatory site visits that are required by the regulations.', 'site_visit'),
    ('I understand and agree to the following: I agree to inform the sponsor of ANY changes that occur with the training as outlined in the DS-7002 including the following: supervisor changes, date changes, site of activity changes, etc.', 'supervisor'),
    ('I understand and agree to the following: Provide continuous on-site supervision and mentoring of trainees and interns by experienced and knowledgeable staff.', 'supervisor'),
    ('I understand and agree to the following: I confirm that I have reviewed that Host Company Orientation Documents and Program Information on that AIESEC US/Global Current website', 'other'),
    ('I understand and agree to the following: Our company adheres to federal, state, and local occupational health and safety Laws (OSHA). OSHA guidelines are posted at our site of activity.', 'other'),
    ('Agreement: The Host Company hereby agrees to participate in the Global Current exchange program under the sponsorship of AIESEC U.S. and to fulfill the responsibilities stated above. Signature of Company Representative / Print Name / Date', 'other'),
    ('Host Company Application Checklist: Complete Host Company Application with valid, unexpired Worker\'s Compensation Certificate', 'insurance_workers_comp'),
    ('Host Company Application Checklist: Program Overview The Program Overview should contain a company profile and an overall program objective.', 'other'),
    ('Host Company Application Checklist: Company Offer Letter ... The letter must be signed and appear on company letterhead.', 'other'),
])
TA = B + 'Step-1---GC-Terms-of-Agreement-2027.pdf'
Q += doc_rows(S, C, 'terms of agreement (fee agreement)', TA, D27, 'text/forms/aiesec/Step-1---GC-Terms-of-Agreement-2027.txt', [
    ('______, the company or J-1 candidate paying Global Current’s sponsorship fee (“Company/Candidate”) ... for a qualified candidate who will participate in the Training/Internship at ______ (“Host Company”).', 'self_funded_or_pay'),
    ('The Company/Candidate will pay GC the Site Visit Fee if GC is required to perform a site visit for the Host Company that is working with GC for the first time and does not have more than 25 employees and more than $3 million in annual revenue. Site Visit Fee (if applicable): $', 'site_visit'),
    ('Accepted and Agreed: Company Representative/J-1 Candidate (signature) / (Print Name) / Date', 'other'),
])
EV = 'https://www.tfaforms.com/116085'
Q += doc_rows(S, C, 'mid-program evaluation (supervisor section, FormAssembly)', EV, R, 'text/forms/aiesec/tfaforms-116085.txt', [
    ('Name of Supervisor', 'supervisor'),
    ('How would you rate your satisfaction with your trainee or intern so far? [Very satisfied / Satisfied / Dissatisfied / Very dissatisfied]', 'supervisor'),
    ('What concerns do you have about the trainee or intern that should be addressed before he/she finishes the program?', 'supervisor'),
    ('The electronic signatures below indicate that the trainee or intern and a supervisor or host company representative have completed this evaluation together. Supervisor\'s Name / Date', 'supervisor'),
])

D = [
    [S, 'Step 2 - GC Application Host Company 2027 (host application + host agreement + checklist)', APP, D27, 'raw/forms/aiesec/Step-2---GC-Application-Host-Company-2027.pdf', '10-page fillable host application with embedded Host Company Agreement.'],
    [S, 'Step 1 - GC Terms of Agreement 2027 (fee agreement)', TA, D27, 'raw/forms/aiesec/Step-1---GC-Terms-of-Agreement-2027.pdf', 'Signed by company or J-1 candidate paying the fee.'],
    [S, 'AIESEC US Host Firm Guidance and FAQs 2027 (host handbook)', B + 'AIESEC-US-Host-Firm-Guidance-and-FAQs-2027.pdf', D27, 'raw/forms/aiesec/AIESEC-US-Host-Firm-Guidance-and-FAQs-2027.pdf', 'Eligibility rules (24 months, 25 employees or $3M else site visit, workers comp must cover).'],
    [S, 'GC Sample Application Documents 2027 (offer letter, sample DS-7002, program overview)', B + 'GC-Sample-Application-Documents-2027.pdf', D27, 'raw/forms/aiesec/GC-Sample-Application-Documents-2027.pdf', 'Templates; offer letter must state stipend in USD. Not tabulated line by line.'],
    [S, 'AIESEC US Handbook', B + 'AIESEC-US-Handbook.pdf', R, 'raw/forms/aiesec/AIESEC-US-Handbook.pdf', 'Participant handbook; not tabulated.'],
    [S, 'Initial / Mid-Program / Final Evaluation (FormAssembly 116063 / 116085 / 116088)', 'https://www.tfaforms.com/116085', R, 'raw/forms/aiesec/tfaforms-116063.html; raw/forms/aiesec/tfaforms-116085.html; raw/forms/aiesec/tfaforms-116088.html', 'Joint participant/supervisor evaluations; supervisor questions from mid-program form tabulated.'],
    [S, 'Pre-arrival acknowledgment / Program Validation / Travel validation (FormAssembly 126563 / 240799 / 5059957)', 'https://www.tfaforms.com/240799', R, 'raw/forms/aiesec/tfaforms-126563.html; raw/forms/aiesec/tfaforms-240799.html; raw/forms/aiesec/tfaforms-5059957.html', 'Participant forms; not tabulated.'],
    [S, 'Host orientation documents page', 'https://www.aiesecus.org/host/orientation-documents', R, 'raw/forms/aiesec/orientation-documents.html', 'Index of host documents.'],
    [S, 'Site visit checklist', '', '', '', 'NOT FOUND (site visit described in application and FAQ only).'],
]
RULES = """
# AIESEC United States (Global Current) — rules from host application, terms and host FAQ (intern; trainee)

- **New organisation / staff / revenue / site visit:** "Companies that wish to host J-1 Trainees or Interns must meet certain standards to be considered: • Have already been in operation for a minimum of 24 months • Have a minimum of 25 employees or earn $3 million annually (companies that do not meet this requirement must pre-qualify through a site visit) • Must offer and cover the Intern/Trainee with Worker’s Compensation insurance." — AIESEC US, Host Firm Guidance and FAQs 2027, https://www.aiesecus.org/documents/AIESEC-US-Host-Firm-Guidance-and-FAQs-2027.pdf
- **Site visit rule in application:** "Site visits are required for host companies working with Global Current/AIESEC U.S. for the first time that have less than 25 employees AND annual revenues under $3 million. Global Current performs site visits through in-person observation of the participant’s site of activity for the purpose of evaluating the facilities, conditions and resources available at that location." — Host Company Application 2027, https://www.aiesecus.org/documents/Step-2---GC-Application-Host-Company-2027.pdf
- **Residential / home office excluded (commercial address):** "I confirm that the Host company training site of activity is located at a commercial address." — Host Company Application 2027 (attestation).
- **Onsite only:** "Provide the Training/Internship onsite at the site of activity as outlined in the Form DS-7002;" — Host Company Application 2027.
- **Supervisor:** "Trainees/interns must receive continuous onsite supervision and mentoring by experienced and knowledgeable staff throughout the duration of their programs, and these supervisors must sign and/or be listed on the participant’s Form DS-7002." — Host Firm Guidance and FAQs 2027.
- **Workers' comp certificate mandatory:** "*MUST include copy of current & unexpired certificate - REQUIRED" — Host Company Application 2027.
- **Pay / no contractors:** "should compensation be offered, third-party staffing/employment agencies are strictly prohibited from being contracted to pay J-1 program participants); 1099s: It is inappropriate to classify interns/trainees as independent contractors for the duration of their program" — Host Company Application 2027.
- **Who pays fees (self-funded possible):** "the company or J-1 candidate paying Global Current’s sponsorship fee (“Company/Candidate”)" — Terms of Agreement 2027, https://www.aiesecus.org/documents/Step-1---GC-Terms-of-Agreement-2027.pdf
- **Housing:** "Arrange for, advise on, or provide access to affordable housing and transportation;" — Host Company Application 2027.
- **Insurance:** "Enrollment of participants in Global Current’s group insurance plan is mandatory;" — Host Company Application 2027.
"""
write(V + '/parts', 'aiesec', Q, D, RULES)
