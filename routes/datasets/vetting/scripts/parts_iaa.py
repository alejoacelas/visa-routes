"""Usage: python3 -I parts_iaa.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'International Arts & Artists (IA&A)'
R = 'retrieved 2026-12-06'
BASE = 'https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/'
G = 'https://web.archive.org/web/20230604id_/https://www.artsandartists.org/wp-content/uploads/2019/01/Guide-to-Completing-the-DS-7002.pdf'
GT = 'text/forms/iaa/Guide-to-Completing-the-DS-7002.txt'
Q = []

Q += doc_rows(S, 'intern; trainee', 'training plan guide (IA&A annotated DS-7002 online form)', G, '2018-08-09 (PDF creation date); Wayback 2023-06-04', GT, [
    ('Training/Internship Start Date', 'other'),
    ('Training/Internship End Date', 'other'),
    ('Host Organization Name: The official name of your organization.', 'legal_status_ein'),
    ('Host Organization Address: The full address of the physical site of activity at which the exchange visitor will be participating in their training/internship program. If there will be multiple sites the exchange visitor will regularly visit, please contact IA&A directly.', 'residential_or_home_office'),
    ('Employer ID Number (EIN): ... This information must be provided, as IA&A cannot approve a host organization that does not provide its valid EIN.', 'legal_status_ein'),
    ('Number of full-time employees onsite at location: Please provide the exact number of full-time employees on site at the address provided in the above “Host Organization Address” field.', 'staff_size'),
    ('Staff List: If you have fewer than 25 employees, please share a list of your full-time staff members, including names and titles.', 'staff_size'),
    ('Annual Revenue: Please select the option that most accurately describes your organization’s annual revenue.', 'financials_revenue'),
    ('Website URL: Please provide the URL to your organization’s official website.', 'other'),
    ("Does the host organization have a Worker's Compensation policy? Please answer yes or no.", 'insurance_workers_comp'),
    ('If "Yes," provide the name of the insurance carrier', 'insurance_workers_comp'),
    ("Does the Worker's Compensation policy cover the trainee/intern? ... Please note that J-1 requirements do not require your organization’s WCI policy to cover the exchange visitor.", 'insurance_workers_comp'),
    ('Trainee/Intern hours per week: ... Exchange visitors must participate for a minimum of 32 weekly hours and may not participate in their programs for more than 40 weekly hours.', 'other'),
    ('Will the trainee/intern be receiving a stipend or other compensation? This question pertains only to monetary compensation (a salary, stipend, or other direct compensation). Please answer yes or no.', 'self_funded_or_pay'),
    ('If "Yes," what is the total amount of compensation to be received? Please provide both the amount and frequency.', 'self_funded_or_pay'),
    ('Will your trainee/intern be receiving any non-monetary compensation? Any non-monetary compensation (including room and board, meals, public transit, etc.) or funds paid to the exchange visitor for the specific and sole purpose of reimbursing the exchange visitor for these expenses.', 'residential_or_home_office'),
    ('If "Yes," what is the total value of all non-monetary compensation to be received?', 'self_funded_or_pay'),
    ('Program Supervisor First Name / Last Name / Title / Email / Phone: The primary supervisor should be the full-time staff member who will be primarily responsible for providing supervision (being on-site and accessible) to the exchange visitor during all training hours.', 'supervisor'),
    ('Secondary Supervisor First Name / Last Name / Title / Email / Phone: The secondary supervisor should be a staff member who may provide supervision (being on-site and accessible) to the exchange visitor alongside or in the absence of the primary program supervisor.', 'supervisor'),
    ('HR Contact First Name / Last Name / Title / Email / Phone: ... If this is either the primary or secondary supervisor, please provide a third supervisor as a contact.', 'staff_size'),
    ('Phase Name', 'other'),
    ('Training/Internship Field', 'other'),
    ('Primary Phase Supervisor / Title / Email / Phone Number: The main supervisor should be the full-time staff member who will be primarily responsible for providing supervision (being on-site and accessible) to the exchange visitor during all training hours.', 'supervisor'),
    ("Description of Trainee/Intern's role for this phase.", 'other'),
    ('Specific goals and objectives for this phase.', 'other'),
    ("Please list the names and titles of those who will provide continuous (for example, daily) supervision of the Trainee/Intern, including the primary supervisor. What are these persons' qualifications to teach the planned learning? Please provide the names and brief qualifications of the full-time staff members who will act as your exchange visitor’s supervisors.", 'supervisor'),
    ('What plans are in place for the Trainee/Intern to participate in cultural activities in the United States?', 'other'),
    ('What specific knowledge, skills, or techniques will be learned?', 'other'),
    ('How specifically will these knowledge, skills, or techniques be taught? Include specific tasks and activities (Interns) and/or methodology of training and chronology/syllabus (Trainees).', 'other'),
    ("How will the Trainee/Intern's acquisition of new skills and competencies be measured?", 'supervisor'),
    ('Additional Phase Remarks', 'other'),
])

# Host documents requested in the current application checklist
Q += doc_rows(S, 'intern; trainee; short-term scholar; research scholar', 'application checklist (host documents)', BASE + 'application-process/', R, 'text/forms/iaa/application-process.txt', [
    ('Certificate of Workman’s Compensation Insurance (WCI) or Certificate of Liability Insurance (COI) from your host organization ( sample certificate ). Please request that your supervisor send this document directly to IA&A ... If your host organization does not have a policy, they should send us their exemption documents.', 'insurance_workers_comp'),
    ('Short-term and research scholars are required to submit the IA&A Scholar Agreement and IA&A Host Agreement. We will send you these forms to complete once your application has been approved. The DS-7002 does not apply to scholars.', 'other'),
    ('IA&A Intern/Trainee Agreement (for Interns and Trainees only)', 'other'),
    ('Step 6: Site Visit and New Host Orientation (SVO) ... IA&A will reach out to your host organization directly to arrange the SVO.', 'site_visit'),
])
Q += doc_rows(S, 'intern; trainee; short-term scholar; research scholar', 'host requirements page (documents host must provide)', BASE + 'become-a-host-organization/', R, 'text/forms/iaa/become-a-host-organization.txt', [
    ('Provide a copy of Workman’s Compensation Insurance (WCI) or Certificate of Liability Insurance (COI) or proof of exemption status.', 'insurance_workers_comp'),
    ('Be a well-established business or organization that has an Employer Identification Number (EIN) and have been operating in the United States for at least two years.', 'new_organisation'),
    ('Have a well-developed website with clear and comprehensive information about the organization and its work.', 'other'),
    ('IA&A will send you and your exchange visitor mid-program and final program evaluations to complete. These must be completed, signed, and returned to IA&A prior to the Program End Date', 'supervisor'),
])

# Archived 2013 host sign-up web form (historical)
HS = 'https://web.archive.org/web/20131009/http://artsandartists.org/cep-j1-hostsapply.php'
Q += doc_rows(S, 'intern', 'host application form (archived web form, 2013)', HS, 'Wayback 2013-10-09', 'text/forms/iaa/wb-cep-j1-hostsapply-2013.txt', [
    ('Organization name:', 'legal_status_ein'),
    ('Address: / City, State and Zip Code: / Province:', 'residential_or_home_office'),
    ('Dun & Bradstreet identification number:', 'legal_status_ein'),
    ('Does your organization make $3 million in annual revenue? [Yes / No]', 'financials_revenue'),
    ('Does your organization have 25 or more employees? [Yes / No]', 'staff_size'),
    ('Description of the organization:', 'other'),
    ('Web site address:', 'other'),
    ('Contact Person (1): Title / First Name / Last Name / Position / Department / Employee identification number / Telephone / Fax / Email Address', 'supervisor'),
    ('What is your preferred mode of correspondence? [email / fax / mail]', 'other'),
    ('Contact Person (2): Title / First Name / Last Name / Position / Department / Telephone / Fax / Email Address', 'supervisor'),
    ('Which program(s) are you interested in? [Arts Management / Curatorial / Registrarial / Graphic Design / Web Design / Industrial Design / Education / Communications / Public Relations / Marketing / Business / Accounting / Theater / Music / Dance / Radio / TV]', 'other'),
    ('What would be the required/desired length of stay for an intern in your organization? [3 months / 6 months / 9 months / 12 months / Other]', 'other'),
    ('Commitment per week: [Full time / Part time]', 'other'),
    ('Please indicate the period(s) and possible area and department you would need an intern to participate in your activities. [Time Period / Departments / App. Due / Start Date]', 'other'),
    ('Compensation: [Yes / No]', 'self_funded_or_pay'),
    ('Placement Description: Please describe in detail each available placement including financial compensation (if applicable) for each position', 'self_funded_or_pay'),
    ('Other Compensation: (i.e. housing, food/transport allowance)', 'residential_or_home_office'),
    ('Academic requirements:', 'other'),
    ("Permission to use host's name for marketing/research purposes: [Yes / No]", 'other'),
])
Q += doc_rows(S, 'intern', 'host sign-up page (archived, 2010)', 'https://web.archive.org/web/20100426/http://www.artsandartists.org/cep/hosts_signup.html', 'Wayback 2010-04-26', 'text/forms/iaa/wb-cep-hosts-signup-2010.txt', [
    ('You will need to provide your: Dun & Bradstreet identification number', 'legal_status_ein'),
    ('You will need to provide your: Employer identification number', 'legal_status_ein'),
    ("You will need to provide your: Workman's Compensation policy number", 'insurance_workers_comp'),
])
Q += doc_rows(S, 'intern; trainee', 'host requirements page (archived, 2016)', 'https://web.archive.org/web/20160301/http://www.artsandartists.org/cultural-exchange-programs/host-about/', 'Wayback 2016-03-01', 'text/forms/iaa/wb-host-about-2016.txt', [
    ('DS-7002 Training/Internship Placement Plan , completed by the participant’s primary supervisor.', 'supervisor'),
    ('Staff list if your company has less than 25 full-time employees.', 'staff_size'),
    ('Contact information for a secondary supervisor and for a Human Resources (HR) contact at the host organization. Include full name, title, email, and direct phone number for each person.', 'supervisor'),
    ('Certificate of Workman’s Compensation Insurance . It is not required that the policy cover the exchange program participant.', 'insurance_workers_comp'),
])
Q += doc_rows(S, 'short-term scholar', 'scholar application checklist (archived, 2016)', 'https://web.archive.org/web/20160229/http://www.artsandartists.org/cultural-exchange-programs/j-1-scholar-program/application-process/', 'Wayback 2016-02-29', 'text/forms/iaa/wb-scholar-application-2016.txt', [
    ('Staff list if host has less than 25 full-time employees.', 'staff_size'),
    ('Contact details for the human resources contact/payroll manager and for the secondary supervisor at the host organization. Include full name, title, email, and direct phone number. There are three contacts required in total.', 'supervisor'),
    ('Certificate of workman’s compensation insurance (WCI) from host organization (see a sample certificate ). It is not required that the policy cover the exchange program participant.', 'insurance_workers_comp'),
])

D = [
    [S, 'Become a Host Organization page', BASE + 'become-a-host-organization/', R, 'raw/forms/iaa/become-a-host-organization.html', 'Current host requirements (2-year/EIN rule, on-site supervision, WCI/COI, site visit $250).'],
    [S, 'Application Process page', BASE + 'application-process/', R, 'raw/forms/iaa/application-process.html', 'Lists host documents, guarantor rule, SVO step, IA&A agreements.'],
    [S, 'Guide to Completing the DS-7002 (IA&A annotated)', G, '2018-08-09 (PDF metadata)', 'raw/forms/iaa/Guide-to-Completing-the-DS-7002.pdf', 'Removed from live site (still linked from become-a-host page; live URL returns 404). Retrieved from Wayback 2023-06-04. Describes IA&A online DS-7002 form completed by host.'],
    [S, 'IA&A Scholar Agreement guide (Google Drive file 1M7xN8DVr9AolM4cMf9QUp6nWtZ4P5SE1)', 'https://drive.google.com/file/d/1M7xN8DVr9AolM4cMf9QUp6nWtZ4P5SE1/view', '', '', 'BEHIND LOGIN: linked from become-a-host page as "guide to completing the Scholar Agreement"; Drive returns Google sign-in page. Not in Wayback/Exa.'],
    [S, 'IA&A Scholar Agreement and IA&A Host Agreement (research/short-term scholar)', BASE + 'application-process/', '', '', 'NOT PUBLIC: sent by email after application approval. Searched Exa, Wayback (artsandartists.org prefix), wp-json media library (1,707 items): no copy.'],
    [S, 'IA&A Intern/Trainee Agreement', BASE + 'application-process/', '', '', 'NOT PUBLIC: sent for signature in Step 8. No copy found.'],
    [S, 'Host Organization Program Manual', BASE + 'application-process/', '', '', 'NOT PUBLIC: emailed to host after DS-2019 issued. Exa search found nothing.'],
    [S, 'Site visit / New Host Orientation (SVO) checklist', BASE + 'application-process/', '', '', 'NOT FOUND. Pages describe SVO ($250; required for first-time hosts; "depending on J-1 program category and/or size and revenue of host organization") but no checklist published.'],
    [S, 'Exchange visitor online application (monday.com form 3d4a033c…)', 'https://forms.monday.com/forms/3d4a033c4349f1ee0dda79bb20429117?r=use1', R, 'raw/forms/iaa/monday-application.html; raw/forms/iaa/monday-application.frames.json', 'Participant form (read, not submitted). Only host items: "Proposed Host Organization"; categories offered: Intern, Trainee, Short Term Scholar, Research Scholar. Not tabulated as host questions.'],
    [S, 'Older exchange visitor application (FormAssembly tfaforms 4600902)', 'https://www.tfaforms.com/4600902', R, 'raw/forms/iaa/tfaforms-4600902.html', 'Participant form; not tabulated.'],
    [S, 'IA&A Health Insurance Form', 'https://www.artsandartists.org/wp-content/uploads/2025/11/IAA-Health-Insurance-Form.pdf', R, 'raw/forms/iaa/IAA-Health-Insurance-Form.pdf', 'Participant insurance form; no host questions.'],
    [S, 'Sample Guarantor’s Statement / Sample Translation Certification', 'https://artsandartists.org/wp-content/uploads/2018/07/Sample-Guarantors-Statement-of-Financial-Support.pdf', '', '', 'Participant samples; live links return 404; not pursued (participant-only).'],
    [S, 'Host sign-up web form (archived 2013)', HS, 'Wayback 2013-10-09', 'raw/forms/iaa/wb-cep-j1-hostsapply-2013.html', 'Old public host application form (also at /am/hostform.php). Asked $3M revenue and 25+ employees yes/no.'],
    [S, 'Host sign-up page (archived 2010)', 'https://web.archive.org/web/20100426/http://www.artsandartists.org/cep/hosts_signup.html', 'Wayback 2010-04-26', 'raw/forms/iaa/wb-cep-hosts-signup-2010.html', ''],
    [S, 'Host requirements page (archived 2016)', 'https://web.archive.org/web/20160301/http://www.artsandartists.org/cultural-exchange-programs/host-about/', 'Wayback 2016-03-01', 'raw/forms/iaa/wb-host-about-2016.html', ''],
    [S, 'Become a Host Organization page (archived 2019)', 'https://web.archive.org/web/20190113/http://www.artsandartists.org/cultural-exchange-programs/j-1-visa/become-a-host-organization/', 'Wayback 2019-01-13', 'raw/forms/iaa/wb-become-host-2019.html', 'Then required "at least one year" of operation; current page says two years.'],
    [S, 'J-1 Scholar application process (archived 2016)', 'https://web.archive.org/web/20160229/http://www.artsandartists.org/cultural-exchange-programs/j-1-scholar-program/application-process/', 'Wayback 2016-02-29', 'raw/forms/iaa/wb-scholar-application-2016.html', ''],
    [S, 'DS-7002 blank form hosted by IA&A (2011)', 'https://web.archive.org/web/20110409152234/http://www.artsandartists.org/cep/forms/DS7002NEW.pdf', 'OMB exp. 08-31-2012', 'raw/forms/iaa/wb-DS7002NEW-2011.pdf', 'Blank federal form, not annotated; not tabulated.'],
]

RULES = """
# International Arts & Artists (IA&A) — rules from host-facing pages and forms

- **New organisation / EIN:** "Be a well-established business or organization that has an Employer Identification Number (EIN) and have been operating in the United States for at least two years." — IA&A, Become a Host Organization, retrieved 2026-12-06, https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/become-a-host-organization/ (2019 version said "at least one year": https://web.archive.org/web/20190113/http://www.artsandartists.org/cultural-exchange-programs/j-1-visa/become-a-host-organization/)
- **Website:** "Have a well-developed website with clear and comprehensive information about the organization and its work." — same page, retrieved 2026-12-06.
- **Supervisor:** "Provide qualified on-site supervision for the exchange visitor at all times during the program hours." — same page.
- **Supervisor must be full-time staff:** "The primary supervisor should be the full-time staff member who will be primarily responsible for providing supervision (being on-site and accessible) to the exchange visitor during all training hours." and HR contact: "If this is either the primary or secondary supervisor, please provide a third supervisor as a contact." — IA&A, Guide to Completing the DS-7002, 2018, https://web.archive.org/web/20230604id_/https://www.artsandartists.org/wp-content/uploads/2019/01/Guide-to-Completing-the-DS-7002.pdf
- **Staff size:** "Staff List: If you have fewer than 25 employees, please share a list of your full-time staff members, including names and titles." — same guide, 2018.
- **EIN mandatory:** "This information must be provided, as IA&A cannot approve a host organization that does not provide its valid EIN." — same guide, 2018.
- **Insurance / workers' comp (exemption accepted):** "Provide a copy of Workman’s Compensation Insurance (WCI) or Certificate of Liability Insurance (COI) or proof of exemption status." — Become a Host Organization, retrieved 2026-12-06; "If your host organization does not have a policy, they should send us their exemption documents." — Application Process, retrieved 2026-12-06, https://artsandartists.org/cultural-exchange-programs/about-the-j-1-visa/application-process/
- **Site visit:** "If IA&A has not sponsored an exchange visitor at a specific host organization in the past or if a previous host organization has relocated to a different site of activity, a site visit is required. If required, the Form DS-2019 cannot be issued until the visit has been completed. The site visit is a one time cost of $250." — Become a Host Organization, retrieved 2026-12-06. Purpose: "This is to verify that the host organization has the necessary facilities and staff required to provide the proposed exchange program." — same page.
- **Site visit depends on size/revenue:** "Site visits might be required if this is the first time IA&A will be sponsoring an exchange visitor at this host organization, depending on J-1 program category and/or size and revenue of host organization. The SVO fee is $ 250." and "If a previous host organization has relocated to a different site of activity, there has been a change in staff, or the host organization has not worked with IA&A in several years, an updated SVO will be required." — Application Process, retrieved 2026-12-06.
- **Self-funded / unpaid visitors (guarantor):** "IA&A requires that every exchange visitor have a guarantor. Your guarantor must be a family member or friend who resides outside of the United States. You cannot be your own guarantor. This requirement is for all exchange visitors, regardless of whether the program is paid or unpaid." and "Guarantor’s bank statement showing a current balance of at least $1000 USD per month of program plus the additional 3 day grace period. Note: if your program is unpaid or has a stipend that is less than the cost of living requires, the required amount will be $3000 USD per month." — Application Process, retrieved 2026-12-06.
- **Scholars:** "Short-term and research scholars are required to submit the IA&A Scholar Agreement and IA&A Host Agreement. We will send you these forms to complete once your application has been approved. The DS-7002 does not apply to scholars." — Application Process, retrieved 2026-12-06.
- **Hours / admin share:** "Provide a program that offers a minimum of 32 hours per week and a maximum of 40 hours per week." and "Provide a program that is no more than 20% administrative" — Become a Host Organization, retrieved 2026-12-06.
- **Non-monetary compensation incl. room and board must be declared:** "Will your trainee/intern be receiving any non-monetary compensation? Any non-monetary compensation (including room and board, meals, public transit, etc.)" — Guide to Completing the DS-7002, 2018.
- **Host must be arranged first:** "Note: you must have a program already confirmed in order to be accepted for J-1 sponsorship." — IA&A exchange visitor application (monday.com form), retrieved 2026-12-06, https://forms.monday.com/forms/3d4a033c4349f1ee0dda79bb20429117?r=use1
- **Historical (2013 host form) thresholds:** the host sign-up form asked "Does your organization make $3 million in annual revenue?" and "Does your organization have 25 or more employees?" — Wayback 2013-10-09, https://web.archive.org/web/20131009/http://artsandartists.org/cep-j1-hostsapply.php
"""
write(V + '/parts', 'iaa', Q, D, RULES)
