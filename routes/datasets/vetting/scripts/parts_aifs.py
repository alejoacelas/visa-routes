"""Usage: python3 -I parts_aifs.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'AIFS'
R = 'retrieved 2026-12-06'
PP = 'https://www.aifsprofessionalpathways.com'
CA = 'https://www.campamerica.com/aifs-trainee-program/assets/pdf/'
Q = []

# Host portal registration page (public, read without registering)
Q += doc_rows(S, 'intern; trainee', 'host portal registration form', 'https://host.professionalpathways.com/Account/Register', R,
              'text/forms/aifs/host-portal-register.txt', [
    ('Please select: [I am an employee of the U.S. company hosting a foreign Intern/Trainee. / I am a legal professional, or other third party, representing a U.S. host company.]', 'other'),
    ('Registered Name of J-1 Host Company', 'legal_status_ein'),
    ('Company Website', 'other'),
    ('First Name', 'other'), ('Last Name', 'other'), ('E-mail Address', 'other'), ('Phone', 'other'),
    ('How did you hear about us? [AIFS Referral / Brochure/Flyer / Conference / Google / LinkedIn / Referred by a Colleague / Referred by a Friend / Referred by Incoming Intern/Trainee / Referred by Law Firm / Referred by my Host Company / Referred by my School / Referred by University / Webinar]', 'other'),
    ('Registered Name of Your Law Firm or Business (third party representative)', 'other'),
    ('Your Law Firm or Business website (third party representative)', 'other'),
    ('Your Title (third party representative)', 'other'),
])

Q += doc_rows(S, 'intern; trainee', 'host inquiry form (HubSpot)', PP + '/company-form/', R, 'text/forms/aifs/company-form.txt', [
    ('First Name*', 'other'), ('Last Name*', 'other'), ('Phone', 'other'), ('Email*', 'other'),
    ('What support do you need?* [J-1 Visa sponsorship – A foreign national has been/ will be selected for a position in the U.S. and needs a visa. / Talent Recruitment - Help is needed recruiting or selecting viable international candidates for open positions.]', 'other'),
    ('Host Company Name*', 'other'),
    ('Host Company Website* (Please use the following format: www.companyname.com)', 'other'),
    ('Tell us more, how can we help you?', 'other'),
    ('How did you hear about us?*', 'other'),
    ('Yes, please contact me at the e-mail address or phone number I have provided regarding additional information about AIFS Professional Pathways.', 'other'),
])
Q += doc_rows(S, 'intern; trainee', 'third-party/attorney inquiry form (HubSpot)', PP + '/attorney-form/', R, 'text/forms/aifs/attorney-form.txt', [
    ('Your company or firm name:*', 'other'), ('Company or firm website:*', 'other'),
    ('Name of U.S. Host Company you represent:', 'other'), ('U.S. Host Company Website:', 'other'),
    ('Tell us more, how can we help you?', 'other'), ('How did you hear about us?*', 'other'),
])
Q += doc_rows(S, 'intern; trainee', 'third-party inquiry form (HubSpot)', PP + '/third-party-form/', R, 'text/forms/aifs/third-party-form.txt', [
    ('Your company or firm name:*', 'other'), ('Company or firm website:*', 'other'),
    ('What best describes your primary need?* [Visa Sponsorship ONLY – We place candidates in U.S. positions who need J-1 visa sponsorship. / Placements & Visas - We have international candidates in need of U.S. positions OR business partners in need of candidate recruitment.]', 'other'),
    ('U.S. Host Company Name:', 'other'), ('U.S. Host Company Website:', 'other'),
    ('Tell us more, how can we help you?', 'other'), ('How did you hear about us?*', 'other'),
])

# Camp America (AIFS) trainee/intern host Letter of Agreement 2026-2027
LOA = CA + 'camp-intern-trainee-LOA-26-27.pdf'
Q += doc_rows(S, 'intern; trainee', 'host agreement (Letter of Agreement)', LOA, '2026-2027', 'text/forms/aifs/camp-intern-trainee-LOA-26-27.txt', [
    ('This Agreement between AIFS and ______ (referred to as the Host Employer)', 'legal_status_ein'),
    ('Recognize the Host Employer is participating in a cultural exchange program designated by The United States Department of State with the purpose of improving international relations;', 'other'),
    ('Cooperating with AIFS to ensure that there are sufficient opportunities for cultural exchange, visits to places of cultural interest, and engagement with American people both outside and within the Host Employer property and to document same;', 'residential_or_home_office'),
    ('Providing copies of current workers’ compensation declaration pages, Employee Identification Numbers, and current copy of state or local business license or permit (As applicable);', 'insurance_workers_comp'),
    ('Provide continuous on-site supervision and mentoring of trainees by experienced and knowledgeable staff;', 'supervisor'),
    ('Ensuring that all participants regularly work with and along side Americans;', 'staff_size'),
    ('Complying with all relevant State and local Department of Labor Regulations governing minimum wage and overtime.', 'self_funded_or_pay'),
    ('Have sufficient resources, plant, equipment, and trained personnel available to provide the specified training program', 'staff_size'),
    ('Ensure that trainees obtain skills, knowledge, and competencies through structured and guided activities such as classroom training, seminars, rotation through several departments, on-the-job training, attendance at conferences, and similar learning activities, as appropriate in specific circumstances;', 'other'),
    ('Conduct periodic evaluations of trainees. For programs exceeding six months in duration, at a minimum, official midpoint and concluding evaluations are required in a format provided to host employers by AIFS;', 'supervisor'),
    ('Do not displace full- or part-time or temporary or permanent American workers or serve to fill a labor need and ensure that the positions that trainees fill exist primarily to assist trainees in achieving the objectives of their participation in training programs;', 'staff_size'),
    ('Provide Host Employer orientation including information about Host Employer rules,work schedules, time-off policies, regulations and education regarding pertinent cultural differences and the definition of, and penalties for, sexual and physical abuse of children;', 'other'),
    ('Assign duties to each participant that are consistent with skills and, where possible, with expressed desires. To provide competent supervision of the participant and the performance of duties;', 'supervisor'),
    ('Provide and encourage interaction between participants and American staff;', 'staff_size'),
    ('Monitor the performance of the participants, to promptly notify AIFS of any problems, and to provide AIFS with written documentation regarding any serious incidents or terminations;', 'supervisor'),
    ('Ensure compliance with all relevant local State and Federal Department of Health and local State and Federal Department of Labor Regulations;', 'other'),
    ('Ensure Host Employer is following all applicable tax laws and issuing W2 forms in a timely manner;', 'self_funded_or_pay'),
    ('Ensure that the training programs are full-time (minimum of 32 hours a week). AIFS Limit work hours for applicants to a maximum of 55 hours per week. No more than 20% of all duties must be clerical in nature.', 'other'),
    ('Refrain from assigning positions that are prohibited. These include: Unskilled or casual labor positions, positions that require or involve childcare, elder care, clinical work, work that involves patient care or contact, ...', 'other'),
    ('Participants are not considered employees of AIFS they are considered employees of the Host Employer as a J-1 host employer. Therefore, the Host Employer is responsible for complying with all applicable employment laws.', 'self_funded_or_pay'),
    ('The Host Employer confirms possession of $2 million General Aggregate liability coverage and $1 million Each Occurrence (Bodily Injury and Property Damage), and agrees to give AIFS 30 days written notice upon policy cancellation.', 'insurance_workers_comp'),
    ('We strongly recommend that the Host Employer cover staff hired through AIFS under its workers compensation policy.', 'insurance_workers_comp'),
    ('The Host Employer agrees to indemnify and hold AIFS harmless from any claims, damages or expenses (including court costs and legal fees) resulting from any injury, loss or damage to any participant during their stay at the Host Employer.', 'insurance_workers_comp'),
    ('The Host Employer agrees to pay AIFS according to its specified payment schedule ...', 'financials_revenue'),
    ('I confirm that I have read the full agreement and I am authorized to sign on behalf of my company/ Host Employer: [Host Employer Name; signature of authorized official; date; printed name of authorized official; title of authorized official]', 'other'),
])

# Camp America (AIFS) Training Plan Guide (sponsor's own annotated DS-7002 guide)
TPG = CA + 'Training%20Plan%20Guide%201.pdf'
Q += doc_rows(S, 'trainee', 'training plan template guide (annotated DS-7002)', TPG, 'undated; Wayback 2023-01-31; live retrieved 2026-12-06', 'text/forms/aifs/Training-Plan-Guide-1.txt', [
    ('Section 2: Site of Activity Information ... Hours per week (minimum of 32 required)', 'other'),
    ('Annual revenue of organization', 'financials_revenue'),
    ('Workers’ compensation (insurance provider’s name and policy number)', 'insurance_workers_comp'),
    ('Total number of full-time staff', 'staff_size'),
    ('Employee ID number unique to intended trainee.', 'legal_status_ein'),
    ('Section 3: Certifications — You will be asked to e-sign, agreeing to AIFS terms and conditions. ... All phase supervisors designated in the training plan will be required to sign before the DS-7002 is generated for the applicant.', 'supervisor'),
    ('Description of Trainee’s role for this Program or Phase: Provide a general description of trainee’s role. You can speak to any specific project or daily/ weekly tasks.', 'other'),
    ('Specific Goals and Objectives for this Program or Phase: What do you hope the trainee learns/ achieves during this phase? How does this phase fit within the broader context of their overall experience?', 'other'),
    ('Please list the names and titles of those who will provide continuous (for example, daily) supervision of the Trainee, including the primary supervisor. What are these persons\' qualifications to teach the planned learning?: This should include a brief summary of individuals’ qualifications. It does not need to be in complete sentences.', 'supervisor'),
    ('What plans are in place for the Trainee to participate in cultural activities while in the United States?: Specific cultural exchange activities. These can be experiences local to your area and vary based on the season (Visits to museums, dinners, conferences, sporting events, festivals, concerts, etc.).', 'other'),
    ('What specific knowledge, skills, or techniques will be learned?: This response should offer further explanation on the above goals and objectives.', 'other'),
    ('How specifically will these knowledge, skills, or techniques be taught? Include specific tasks and activities and/ or methodology of training and chronology/syllabus (Trainees): How will the training be conducted? For example, will trainee shadow different employees? Are there presentations the trainee will attend? What type of independent work will the trainee be assigned?', 'supervisor'),
    ('How will the Trainee’s acquisition of new skills and competencies be measured?: What types of evaluations will the trainee receive? How often will these take place?', 'supervisor'),
    ('Additional phase remarks: Optional.', 'other'),
])

# AIFS-filled DS-7002 example (host-organisation section and supervisor certifications)
TP = CA + '18-Month-Training-Plan.pdf'
Q += doc_rows(S, 'trainee', 'training plan example (AIFS-filled DS-7002)', TP, 'DS-7002 12-2020 edition; retrieved 2026-12-06', 'text/forms/aifs/18-Month-Training-Plan.txt', [
    ('Organization Name', 'legal_status_ein'),
    ('Phase Site Address / Suite / City / State / ZIP Code / Website URL', 'residential_or_home_office'),
    ('Employer ID Number (EIN)', 'legal_status_ein'),
    ('Exchange Visitor Hours Per Week', 'other'),
    ('Compensation: Stipend [Yes / No] If yes, how much? ___ per ___', 'self_funded_or_pay'),
    ('Non-Monetary Compensation [Yes / No] If yes, value? ___ per ___', 'self_funded_or_pay'),
    ('Workers\' Compensation Policy [Yes / No] If yes, Name of Carrier', 'insurance_workers_comp'),
    ('Does your Workers\' Compensation policy cover exchange Visitors? [Yes / No, exempt / No, but equivalent coverage]', 'insurance_workers_comp'),
    ('Number of FT Employees Onsite at Location', 'staff_size'),
    ('Annual Revenue [$0 to $3 Million / $3 Million to $10 Million / $10 Million to $25 Million / $25 Million or More]', 'financials_revenue'),
    ('Main Program Supervisor/POC at Host Organization; Title; Supervisor Contact Information (Phone, Fax, Email)', 'supervisor'),
    ('Phase Site Name / Training/Internship Field / Phase Site Address / Phase Name / Start Date / End Date / Primary Phase Supervisor / Supervisor Title / E-mail / Phone Number', 'supervisor'),
    ('Please list the names and titles of those who will provide continuous (for example, daily) supervision of the Trainee/Intern, including the primary supervisor. What are these persons\' qualifications to teach the planned learning?', 'supervisor'),
    ('What plans are in place for the Trainee/Intern to participate in cultural activities while in the United States?', 'other'),
    ('How will the Trainee/Intern\'s acquisition of new skills and competencies be measured?', 'supervisor'),
    ('Phase Supervisor - I certify that: 2. I will contact the Sponsor at the earliest possible opportunity if I believe that the Trainee or Intern is not receiving the type of training delineated on this T/IPP;', 'supervisor'),
    ('Phase Supervisor - I certify that: 4. The Trainee or Intern named in this T/IPP will not displace full-or part-time, seasonal or permanent American workers, or serve to fill a labor need;', 'staff_size'),
    ('Phase Supervisor - I certify that: 5. I will conduct the required periodic evaluations of the Trainee or Intern named in this T/IPP;', 'supervisor'),
    ('Phase Supervisor - I certify that: 10. I certify that this training or internship meets all the requirements of the Fair Labor Standards Act, as amended (29 U.S.C. 201 et seq.), if applicable.', 'self_funded_or_pay'),
])

D = [
    [S, 'Host Company Portal registration page (AIFS Professional Pathways)', 'https://host.professionalpathways.com/Account/Register', R, 'raw/forms/aifs/host-portal-register.html', 'Public registration fields read from HTML; nothing submitted. The position application (company staffing, location, wages, workers comp, revenue) sits behind portal login: https://host.professionalpathways.com/Account/Login. Not accessed.'],
    [S, 'Host position application form (in portal)', 'https://host.professionalpathways.com/Account/Login', '', '', 'BEHIND LOGIN. Blog says it asks "basic information about your company including staffing, location, wages, contact information, and more". Searched Exa, Wayback (host.professionalpathways.com no captures), wp-json media library on both AIFS PP domains: no copy or screenshots found.'],
    [S, 'Company Form (host inquiry, HubSpot v4 form 70834047-…)', PP + '/company-form/', R, 'raw/forms/aifs/company-form.frames.json; raw/forms/aifs/company-form.render-definition.json', 'Lead form rendered headless; fields read, not submitted.'],
    [S, 'Attorney Form (HubSpot v4 form abfa6321-…)', PP + '/attorney-form/', R, 'raw/forms/aifs/attorney-form.frames.json', 'Lead form for legal representatives; not submitted.'],
    [S, 'Third Party Form (HubSpot v4 form 2527495a-…)', PP + '/third-party-form/', R, 'raw/forms/aifs/third-party-form.frames.json', 'Lead form for third-party placers; not submitted.'],
    [S, 'Camp America Intern/Trainee Letter of Agreement 2026-2027 (host agreement)', LOA, '2026-2027', 'raw/forms/aifs/camp-intern-trainee-LOA-26-27.pdf', 'Host Employer agreement for Camp America (AIFS) trainee/intern program.'],
    [S, 'Trainee Letter of Agreement 2025-2026', 'https://web.archive.org/web/20250916165908id_/' + CA + 'Trainee-Letter-of-Agreement-2025-2026.pdf', '2025-2026', 'raw/forms/aifs/Trainee-Letter-of-Agreement-2025-2026.pdf', 'Identical to 2026-27 apart from year in title; not tabulated separately. Earlier versions (2023, 2024, "Updated") exist in Wayback, not downloaded.'],
    [S, 'Getting Started on Your Applicant’s Training Plan (DS-7002) guide', TPG, 'undated (Wayback 2023-01-31)', 'raw/forms/aifs/Training-Plan-Guide-1.pdf', 'Sponsor’s own annotated DS-7002 guide for host employers (Camp America trainee).'],
    [S, '18-Month Training Plan example (AIFS-filled DS-7002)', TP, 'DS-7002 12-2020', 'raw/forms/aifs/18-Month-Training-Plan.pdf', 'Example DS-7002 with AIFS host fields (FT employees onsite, annual revenue bands, workers comp).'],
    [S, '12-Month Hospitality and Tourism Example (AIFS-filled DS-7002)', CA + '12-Month-hospitality-and-Tourism-Example.pdf', 'DS-7002 12-2020', 'raw/forms/aifs/12-Month-hospitality-and-Tourism-Example.pdf', 'Same host fields as 18-month example; not tabulated twice.'],
    [S, 'Camp America Trainee Program 2026 flyer (employer requirements and pricing)', CA + 'aifs-trainee-2026.pdf', '2026', 'raw/forms/aifs/aifs-trainee-2026.pdf', 'Rules only (employer requirements incl. "Provide housing for trainee").'],
    [S, 'Camp America Trainee and Intern Terms & Conditions 2024', CA + 'CA-Trainee-and-Intern-terms-and-conditions-2024_v1.pdf', '2024', 'raw/forms/aifs/CA-Trainee-and-Intern-terms-and-conditions-2024_v1.pdf', 'Participant-facing terms; no host questions.'],
    [S, 'Trainee Participant Pre-Arrival Info', CA + 'Pre-Arrival-Info-Trainee.pdf', R, 'raw/forms/aifs/Pre-Arrival-Info-Trainee.pdf', 'Participant-facing; contains rules on housing and employer responsibilities.'],
    [S, 'Participant Orientation Handbook (Camp America trainee)', CA + 'Participant-Orientation-Handbook.pdf', R, 'raw/forms/aifs/Participant-Orientation-Handbook.pdf', 'Participant-facing; no host questions.'],
    [S, 'AIFS Trainee Application Fees', CA + 'AIFS-Trainee-Application-Fees.pdf', R, 'raw/forms/aifs/AIFS-Trainee-Application-Fees.pdf', 'Fees only.'],
    [S, 'Intern & Trainee J-1 Program Orientation & Resource Guide (AIFS Professional Pathways)', PP + '/wp-content/uploads/2024/05/orientation-guide.pdf', '2024-05 (upload date)', 'raw/forms/aifs/orientation-guide.pdf', 'Participant-facing; found via wp-json media listing. No host questions.'],
    [S, 'J-1 Application Materials (participant document checklist)', PP + '/wp-content/uploads/2026/05/J1-Application-Materials.pdf', '2026-05 (upload date)', 'raw/forms/aifs/J1-Application-Materials.pdf', 'Participant-only. Older 2025-02 version at blog.aifsprofessionalpathways.com/wp-content/uploads/sites/4/2025/02/AIFS-Professional-Pathways-J1-Application-Materials.pdf also saved.'],
    [S, 'Host Schools Application Guide (J-1 Teacher)', PP + '/wp-content/uploads/2026/05/Host-Schools-Application-Guide.pdf', '2026-05 (upload date)', 'raw/forms/aifs/Host-Schools-Application-Guide.pdf', 'Teacher category (out of scope); shows AIFS host-application style (asks about housing, community, insurance). Not tabulated.'],
    [S, 'Research Scholar / Short-Term Scholar / Specialist host application', 'https://blog.aifsprofessionalpathways.com/j1-research-scholar-short-term-scholar-specialist/', R, '', 'NOT FOUND. AIFS PP home page says RS/STS/Specialist sponsorship starts January 2027; no host form or agreement published yet (checked wp-json media on both domains, Exa).'],
    [S, 'Site visit checklist', '', '', '', 'NOT FOUND. Blog says new hosts get an onboarding call and small companies (<25 FT employees and <$3M revenue) get a mandatory site visit; no checklist published (Exa, Wayback, wp-json media).'],
]

RULES = """
# AIFS (AIFS Professional Pathways; Camp America Trainee/Intern) — rules from host documents

## From host agreement and training-plan documents

- **Insurance / liability:** "The Host Employer confirms possession of $2 million General Aggregate liability coverage and $1 million Each Occurrence (Bodily Injury and Property Damage), and agrees to give AIFS 30 days written notice upon policy cancellation. We strongly recommend that the Host Employer cover staff hired through AIFS under its workers compensation policy." — AIFS, Camp America Letter of Agreement 2026-2027 (host agreement), 2026-2027, https://www.campamerica.com/aifs-trainee-program/assets/pdf/camp-intern-trainee-LOA-26-27.pdf
- **Workers' comp / EIN / licence documents:** "Providing copies of current workers’ compensation declaration pages, Employee Identification Numbers, and current copy of state or local business license or permit (As applicable);" — same LOA, 2026-2027.
- **Supervisor:** "Provide continuous on-site supervision and mentoring of trainees by experienced and knowledgeable staff;" — same LOA, 2026-2027.
- **Working with Americans (staff size):** "Ensuring that all participants regularly work with and along side Americans;" and "Provide and encourage interaction between participants and American staff;" — same LOA, 2026-2027.
- **Residential site (accepted for Camp America):** "Cooperating with AIFS to ensure that there are sufficient opportunities for cultural exchange, visits to places of cultural interest, and engagement with American people both outside and within the Host Employer property and to document same;" — same LOA, 2026-2027.
- **Employment status / pay:** "Participants are not considered employees of AIFS they are considered employees of the Host Employer as a J-1 host employer. Therefore, the Host Employer is responsible for complying with all applicable employment laws." and "Ensure Host Employer is following all applicable tax laws and issuing W2 forms in a timely manner;" — same LOA, 2026-2027.
- **Hours:** "Ensure that the training programs are full-time (minimum of 32 hours a week). AIFS Limit work hours for applicants to a maximum of 55 hours per week. No more than 20% of all duties must be clerical in nature." — same LOA, 2026-2027.
- **Evaluations:** "For programs exceeding six months in duration, at a minimum, official midpoint and concluding evaluations are required in a format provided to host employers by AIFS;" — same LOA, 2026-2027.
- **Housing provided by employer (residential sites normal for Camp America):** "EMPLOYER REQUIREMENTS: • Complete trainee training plan • Provide housing for trainee • Comply with local, state, and federal minimum wage laws • Provide trainee with cultural exchange opportunities" — AIFS, Camp America Trainee Program 2026 flyer, 2026, https://www.campamerica.com/aifs-trainee-program/assets/pdf/aifs-trainee-2026.pdf
- **Housing on site:** "Accommodation - a majority of AIFS participants will a have room included on site within their compensation. If room & board is not provided on site, host employers will be required to supplement each participant's income to assist with adequate housing nearby." — AIFS, Trainee Participant Pre-Arrival Info, retrieved 2026-12-06, https://www.campamerica.com/aifs-trainee-program/assets/pdf/Pre-Arrival-Info-Trainee.pdf
- **Hours / staff / revenue / workers' comp asked in training plan:** "Hours per week (minimum of 32 required) - Annual revenue of organization - Workers’ compensation (insurance provider’s name and policy number) - Total number of full-time staff" — AIFS, Training Plan Guide (DS-7002), undated (Wayback 2023-01-31), https://www.campamerica.com/aifs-trainee-program/assets/pdf/Training%20Plan%20Guide%201.pdf
- **Supervisor sign-off:** "All phase supervisors designated in the training plan will be required to sign before the DS-7002 is generated for the applicant." — same guide.

## From AIFS Professional Pathways host-company guides (blog pages already in visa-options/sponsors/raw; quoted here because they state the vetting rules the portal application enforces)

- **Staff size / new organisation / on-site:** "To be eligible host companies must have: Proof of a U.S. business registration and demonstrated business activity for at least one year. At least four full-time employees located at the training site. A 10:1 full-time employee to J-1 ratio (small companies may be exempt). The ability to provide full-time, on-the-job training, primarily on-site, for an international participant. Qualified staff who can provide supervision and training." — AIFS Professional Pathways, blog "J-1 visa eligibility (intern/trainee)", retrieved 2026-12-05, https://blog.aifsprofessionalpathways.com/j-1-visa-eligibility-intern-trainee/
- **Site visit for small hosts / revenue:** "For all new hosts, this will include an educational on-boarding call, while small companies with fewer than 25 full-time employees and less than $3 million in annual revenue, will also be required to participate in a sponsor site visit." — AIFS PP, blog "J-1 visa eligibility host companies", https://blog.aifsprofessionalpathways.com/j-1-visa-eligibility-host-companies/ ; same rule: "Small companies with less than 25 employees and an annual revenue of less than $3 million per year will have a mandatory site visit conducted by the sponsor." — https://blog.aifsprofessionalpathways.com/j-1-visa-sponsorship-application-process-host-companies/
- **Residential (housing at training site or supervisor's home):** "A J-1 holder should not be provided room and board in the home of their supervisor or at the training site." — AIFS PP, blog "J-1 visa program administration host companies", https://blog.aifsprofessionalpathways.com/j-1-visa-program-administration-host-companies/
- **Remote work:** "J-1 holders must engage in business activities for at least 32 hours per week to meet the full-time position requirement, with at least 60% of that time spent on-site." — AIFS PP blog (intern/trainee compliance), https://blog.aifsprofessionalpathways.com/j-1-intern-trainee-program-compliance/
- **Unpaid:** "While Trainees must be paid, unpaid internships may be acceptable. ... low or unpaid internships are possible as long as the primary beneficiary test outlined in the Department of Labor’s Factsheet 71 can be passed." — AIFS PP blog compensation guide, https://blog.aifsprofessionalpathways.com/j-1-intern-trainee-compensation-guide/
- **Workers' comp:** "Although all host companies must have a valid Workers’ Compensation policy at the time of the program (and will be required to provide this information), coverage is not required for your J-1 exchange visitor." — AIFS PP blog eligibility guide for host companies, https://blog.aifsprofessionalpathways.com/j-1-visa-eligibility-host-companies/
- **Research Scholar / Short-Term Scholar / Specialist:** "We are pleased to offer Research Scholar, Short-Term Scholar, and Specialist sponsorship starting in January 2027." — AIFS PP home page, https://www.aifsprofessionalpathways.com/ ; non-university hosts: "institutions and corporations across sectors may also be eligible to host these J-1 categories, so long as they are actively conducting research activities." — https://blog.aifsprofessionalpathways.com/j1-research-scholar-short-term-scholar-specialist/
"""

write(V + '/parts', 'aifs', Q, D, RULES)
