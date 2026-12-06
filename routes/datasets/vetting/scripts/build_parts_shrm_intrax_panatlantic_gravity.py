"""Write parts/<slug>.questions.csv and parts/<slug>.documents.csv for shrm, intrax, pan-atlantic, gravity.

usage: python3 -I build_parts_shrm_intrax_panatlantic_gravity.py <vetting-dir>
Question text is copied verbatim from text/forms/<slug>/*.txt (answer options in brackets).
"""
import csv, os, sys

V = sys.argv[1]
R = "retrieved 2026-12-06"
QH = ["sponsor", "category", "document_type", "question_verbatim", "trait", "source_url",
      "document_date_or_retrieved_date", "local_text_file"]
DH = ["sponsor", "document", "URL", "date", "local_file", "notes"]

WB = "https://web.archive.org/web/"
SHRM_DOCS = "https://www.shrm.org/ResourcesAndTools/business-solutions/Documents/"

# ---------------------------------------------------------------- SHRM
S = "SHRM"
shrm_q = []


def add(rows, sponsor, cat, dtype, url, date, txt, items):
    for q, trait in items:
        rows.append([sponsor, cat, dtype, q, trait, url, date, txt])


add(shrm_q, S, "intern; trainee", "host inquiry web form (host branch)",
    "https://shrm.formstack.com/forms/j1visa", R, "text/forms/shrm/formstack-j1visa-inquiry-form.txt", [
        ("Your role in potential program: [Potential exchange visitor | Host company/organization representative | Partner Agency/Recruiter | Law Firm]", "other"),
        ("Have you identified a candidate for a training or an internship with your company/organization? [Yes | No]", "other"),
        ("What is your relation to the host company/organization? [Company/organization employee | Immigration attorney representing host company/organization]", "other"),
        ("Law Firm", "other"),
        ("Host company/organization name", "other"),
        ("Host company/organization city", "other"),
        ("Host company/organization state", "other"),
        ("Number of full-time employees at the host company/organization", "staff_size"),
        ("Host company/organization annual revenue", "financials_revenue"),
        ("Desired program category: [Trainee (Must have a degree from a non-U.S. institution plus one year of experience outside the U.S. in the field of training OR five years of experience in the field of training) | Intern (Must be enrolled fulltime in a non-U.S. university program or have graduated from a non-U.S. university within 12 months of the beginning of the program)]", "other"),
        ("Field of training: [Arts and Culture | Health-related Occupations | Hospitality and Tourism | Management, Business, Commerce, and Finance | Media and Communications | Public Administration and Law | The Sciences, Engineering, Architecture, Mathematics, and Industrial Occupations]", "other"),
        ("Please describe the proposed program", "other"),
        ("Please describe the candidate’s education and work background", "other"),
    ])
add(shrm_q, S, "research scholar; specialist; intern; trainee", "host inquiry web form (exchange-visitor branch, asks about the host)",
    "https://shrm.formstack.com/forms/j1visa", R, "text/forms/shrm/formstack-j1visa-inquiry-form.txt", [
        ("Have you secured a placement with a host organization? [Yes | No]", "other"),
        ("Host company/organization name", "other"),
        ("Host company/organization email", "other"),
        ("Host company/organization city", "other"),
        ("Host company/organization state", "other"),
        ("Number of full-time employees at the host company/organization:", "staff_size"),
        ("Host company/organization annual revenue:", "financials_revenue"),
        ("Desired program category: [Trainee (Must have a degree from a non-U.S. institution plus one year of experience outside the U.S. in the field of training OR five years of experience in the field of training) | Intern (Must be enrolled fulltime in a non-U.S. university program OR have graduated from a non-U.S. university within 12 months of the beginning of internship) | Specialist | Research Scholar | More than one category | Unsure]", "other"),
        ("Please describe your proposed program", "other"),
    ])

INTAKE = SHRM_DOCS + "SHRM%20J-1%20Program%20Host%20Organization%20Questions%20-%20Attorney%20Intake%20Form.docx"
add(shrm_q, S, "intern; trainee", "host application form (intake copy of case-system Host Organization Questionnaire)",
    INTAKE, "Revised 09 April 2019", "text/forms/shrm/host-org-questions-attorney-intake-form.txt", [
        ("Name of US Host Organization", "other"),
        ("Name of Company Contact", "other"),
        ("Business Type/Activity", "other"),
        ("Annual Revenue", "financials_revenue"),
        ("Employer Identification Number (EIN)", "legal_status_ein"),
        ("Workman’s Compensation Carrier Name", "insurance_workers_comp"),
        ("Workman’s Compensation Policy Number", "insurance_workers_comp"),
        ("Website", "other"),
        ("An important aspect of the Exchange Visitor Program is reciprocal training. Does your organization provide training opportunities for American employees outside the United States? [Yes | No]", "other"),
        ("If yes, please provide additional information (type of opportunities, # of participants, etc.) if possible.", "other"),
        ("Is the J-1 visa candidate currently an overseas employee? [Yes | No]", "other"),
        ("If not, please describe company's relationship with candidate:", "other"),
        ("Has the US host organization screened and interviewed the candidate for J-1 program suitability? [Yes | No]", "other"),
        ("Has the US host organization ever been denied permission by USCIS or DOS to employ the candidate in the position for which the DS-2019 is being sought (e.g. H or L petition)? [Yes | No]", "other"),
        ("J-1 Program Category", "other"),
        ("J-1 Program Start Date", "other"),
        ("J-1 Program End Date", "other"),
        ("Hours of Training Per Week", "other"),
        ("If the candidate already possesses significant background in the proposed training field (10+ years of experience), please explain the need for additional training, including how the trainee will benefit from the training, and the additional skills to be imparted to the trainee beyond the current skill level.", "other"),
        ("Percentage of program that will be classroom training", "other"),
        ("Percentage of program that will be on-the-job training", "other"),
        ("Why is it beneficial for training/internship to take place in the United States rather than abroad? *", "other"),
        ("Does the training or internship program include more than 20% clerical or administrative activities? [Yes | No]", "other"),
        ("The Department of State expects that host organizations will provide an orientation to the host city or community as well as to the organization. Please describe the process for orientating the trainee/intern to their host city/community. If orientation is detailed in a document uploaded separately this question can be left blank.", "other"),
        ("Primary Site of Training Address — Please list the full address (street address, city, state, and ZIP code) for the primary site of activity connected with this Exchange Visitor program.  Also list the number of full-time employees at site.", "staff_size"),
        ("Secondary Site of Training Address — Please list the full address (street address, city, state, and ZIP code) for any secondary sites of activity connected with this Exchange Visitor program.  Also list the number of full-time employees at site.", "staff_size"),
        ("If there are additional sites of training, please list them below (including address and number of full-time employees at site).", "staff_size"),
        ("Name of the person who will supervise the trainee on site [Title | Telephone | E-mail]", "supervisor"),
        ("Is this individual a U.S. employee of the Host Company?  [Yes | No]", "supervisor"),
        ("Source of salary", "self_funded_or_pay"),
        ("If “Other” or \"Split,\" please explain below", "self_funded_or_pay"),
        ("Wages/Salary Offered", "self_funded_or_pay"),
        ("Will the trainee/intern be returning to their currently held position or resuming their academic studies outside the United States upon the conclusion of the J-1 program? [Yes | No]", "other"),
        ("If no, provide details on the trainee/intern's post-program plans.", "other"),
        ("Are all supervisors listed in the application employees of the U.S. Host Organization [Yes | No]", "supervisor"),
        ("Will any non-employees be involved with the delivery/implementation of the proposed training/internship program? [Yes | No] If yes, please elaborate", "supervisor"),
        ("To the best of your knowledge, will the trainee/intern entering the United States through the J-1 Visa and the Exchange Visitor Program receive training in the same job classification or duties as any U.S. workers who have been or will be laid off at any sites of training activity by either the U.S. Host Organization or a secondary employer? [Yes | No] If yes, please elaborate", "other"),
        ("Is it anticipated that any US workers specifically associated with the delivery of the proposed training/internship program will be laid off either by the US Host Organization, or a secondary/other employer participating in the proposed training program, either during the duration of, or following the completion of, the training/internship program? [Yes | No] If yes, please elaborate", "other"),
    ])

CAI = SHRM_DOCS + "Compensation%20and%20Insurance%20Form.pdf"
add(shrm_q, S, "intern; trainee", "compensation and insurance form (host completes)",
    CAI, "form code 18-1296CAI (2018); Wayback capture 2019-09-15", "text/forms/shrm/compensation-and-insurance-form.txt", [
        ("Host Organization:", "other"),
        ("Program Dates:", "other"),
        ("1. Source: [US Host Organization | Foreign Employer | Split | Other]", "self_funded_or_pay"),
        ("i. If ‘Split’ or ‘Other’, please provide organization names and explain:", "self_funded_or_pay"),
        ("i. Total Salary/Stipend Amount for Entire Program $", "self_funded_or_pay"),
        ("a. Type: [Salary | Stipend | Other]", "self_funded_or_pay"),
        ("b. Payment Schedule: [Weekly | Biweekly | Monthly | Other] If “Other,” please explain:", "self_funded_or_pay"),
        ("ii. Per Diem Amount", "self_funded_or_pay"),
        ("iii. Housing Allowance Amount", "self_funded_or_pay"),
        ("iv. Travel and Transportation Allowance Amount", "self_funded_or_pay"),
        ("v. Other Monetary Compensation", "self_funded_or_pay"),
        ("i. Value of Housing Assistance provided by the U.S. Host Organizations (e.g. corporate housing, extended stay suite, pre-arranged apartment)", "residential_or_home_office"),
        ("ii. Travel and Transportation Assistance", "self_funded_or_pay"),
        ("iii. Other Non-Monetary Compensation (ex. benefits, etc.)", "self_funded_or_pay"),
        ("1. Is the U.S. Host Organization providing housing for the J-1 Candidate? [Yes | No]", "residential_or_home_office"),
        ("i. If yes, please select type: Type: [Corporate housing | Extended Stay Suite | Pre-arranged apartment | Other] If “Other,” please explain:", "residential_or_home_office"),
        ("ii. If no pre-arranged housing provided, will the U.S. Host Organization support J-1 Candidate in securing suitable and acceptable accommodations? [Yes | No] Please explain:", "residential_or_home_office"),
        ("1. Estimated Cost of Transportation (US Dollars) for the entire duration of the program:", "self_funded_or_pay"),
        ("2. Estimated Cost of Food (US Dollars) for the entire duration of the program:", "self_funded_or_pay"),
        ("3. Estimated Cost of Housing (US Dollars) for the entire duration of the program:", "self_funded_or_pay"),
        ("1. To whom are deductions, expenses, and/or fees being paid: [U.S. Host Organization | Foreign Employer | SHRM | Other] If “Other,” please explain:", "self_funded_or_pay"),
        ("2. Visa-related deductions, expenses, and/or fees (US Dollars):", "self_funded_or_pay"),
        ("3. Travel and transportation-related deductions, expenses, and/or fees (US Dollars):", "self_funded_or_pay"),
        ("4. Total housing deductions, expenses, and/or fees (US Dollars):", "residential_or_home_office"),
        ("5. Total health care and insurance-related deductions, expenses, and/or fees (US Dollars):", "insurance_workers_comp"),
        ("6. Total other deductions, expenses, and/or fees (US Dollars): If other deductions, expenses, and fees, please describe and itemize:", "self_funded_or_pay"),
        ("2. Does the J-1 candidate have any accompanying dependents? [Yes | No] If so, are they covered under the J-1 candidate’s insurance? [Yes | No]", "insurance_workers_comp"),
        ("3. Insurance Coverage Start Date [MM/DD/YYYY]", "insurance_workers_comp"),
        ("4. Insurance Coverage End Date [MM/DD/YYYY]", "insurance_workers_comp"),
        ("5. Insurance Underwriter/Provider/Policy Name:", "insurance_workers_comp"),
        ("6. Insurance Policy Number:", "insurance_workers_comp"),
        ("7. Does the insurance coverage meet all of the minimum requirements listed on page 3? [Yes | No]", "insurance_workers_comp"),
        ("8. Source of insurance coverage: [U.S. Host Organization Plan | Foreign Employer Plan; | Trainee/Intern-Purchased Plan | Other] If Other, please elaborate:", "insurance_workers_comp"),
        ("9. Has the J-1 candidate been offered the opportunity to make his/her own arrangements for obtaining the necessary insurance coverage as required by 22 CFR 62.14(b) [Yes | No]", "insurance_workers_comp"),
        ("10. Will any part of insurance coverage be paid for by the J-1 candidate via payroll deductions? [Yes | No]", "insurance_workers_comp"),
        ("Host Organization Attestation: I affirm that the information listed above is accurate for the aforementioned J-1 candidate’s proposed J-1 Exchange Visitor Program and that this information has been reviewed with the J-1 candidate. I understand that a copy of this form will be provided to the J-1 candidate if approved for J-1 sponsorship by SHRM.", "other"),
    ])

ELV = SHRM_DOCS + "English%20Language%20Verification.pdf"
add(shrm_q, S, "intern; trainee", "English language verification form (host interview assessment)",
    ELV, "form code 18-1296ELV (2018); Wayback capture 2019-09-15", "text/forms/shrm/english-language-verification.txt", [
        ("U.S. Host Organization:", "other"),
        ("J-1 Program Type: [Trainee | Intern]", "other"),
        ("Name of U.S. host organization representative conducting interview:", "supervisor"),
        ("Date conducted: (mm/dd/yyyy format)", "other"),
        ("Title of U.S. host organization representative:", "supervisor"),
        ("Email of U.S. host organization representative:", "supervisor"),
        ("How was interview conducted? [In-Person | Video-conference | Tele-conference]", "other"),
        ("Spoken English: [Beginner | Intermediate | Advanced | Native]", "other"),
        ("Written English: [Beginner | Intermediate | Advanced | Native]", "other"),
        ("Listening Comprehension: [Beginner | Intermediate | Advanced | Native]", "other"),
        ("Based on your assessment, do you believe that the J-1 candidate has sufficient English language skills to be able to fully participate in the proposed internship or training program at your organization? [Yes | No]", "other"),
        ("Signature of U.S. Host Organization Representative / Date", "other"),
    ])

DS = SHRM_DOCS + "New%207002%20-%20SHRM%20-%20Instructions%20and%20Sample.pdf"
add(shrm_q, S, "intern; trainee", "training plan template (SHRM-annotated DS-7002 instructions and sample)",
    DS, "Updated October 2018", "text/forms/shrm/ds-7002-shrm-instructions-and-sample.txt", [
        ("Organization Name: List name of U.S. host organization applying for J-1 sponsorship", "other"),
        ("Address: Enter address of the Site of Training", "residential_or_home_office"),
        ("Employer ID Number (EIN): List for U.S. host organization", "legal_status_ein"),
        ("Exchange Visitor Hours Per Week: Per Federal Regulations, the minimum hours permitted is 32 hours per week", "other"),
        ("Compensation: Divide the total compensation amount into: Stipend – any compensation that the Intern/Trainee will be given directly by the host organization, foreign employer, or another party. [...] Non-Monetary Compensation Value – any form of compensation that will benefit the intern/trainee but that will be paid for or provided directly by the host organization on their behalf, rather than directly to them. [Stipend Yes | No; Non-Monetary Compensation Yes | No]", "self_funded_or_pay"),
        ("Number of Full-Time Employees Onsite at Location: list number of employees at Site of Training/Internship (not the total number of employees at host organization)", "staff_size"),
        ("Workers' Compensation Policy [Yes | No] If yes, Name of Carrier", "insurance_workers_comp"),
        ("Does your Workers' Compensation policy cover exchange Visitors? [Yes | No, exempt | No, but equivalent coverage]", "insurance_workers_comp"),
        ("Annual Revenue: List revenue figure for U.S. host organization listed above [$0 to $3 Million | $3 Million to $10 Million | $10 Million to $25 Million | $25 Million or More]", "financials_revenue"),
        ("Main Program Supervisor/POC: Main POC for the entire program; can be same or different than Primary Phase Supervisor", "supervisor"),
        ("Primary Phase Supervisor: List person who is providing supervision on-site, can be different from the POC", "supervisor"),
        ("Please list the names and titles of those who will provide continuous supervision, including the primary supervisor", "supervisor"),
        ("Please provide a brief description of the qualifications of all Supervisors that will oversee this phase. This can include, but is not limited to, relevant degrees and professional experiences and years of employment with the U.S. host organization.", "supervisor"),
        ("What plans are in place for the Trainee/Intern to participate in cultural activities in the US?", "other"),
        ("What specific knowledge, skills, or techniques will be learned?", "other"),
        ("How specifically will these knowledge, skills, or techniques be taught?", "other"),
        ("How will the Trainee/Intern’s acquisition of new skills and competencies be measured?", "other"),
    ])

MSA = SHRM_DOCS + "SHRM%20Master%20Service%20Agreement.docx"
add(shrm_q, S, "intern; trainee", "host agreement (Master Service Agreement, Appendix A attestations)",
    MSA, "undated; Wayback capture 2022-04-19", "text/forms/shrm/master-service-agreement.txt", [
        ("Host Organization Size.  The Host Organization must have at least 25 employees at the time of sponsorship to be eligible for sponsorship of a Trainee/Intern program under SHRM’s Exchange Visitor program designations.", "staff_size"),
        ("Host Organization will provide SHRM access to the training site(s) upon request.  Site visits are an integral part of compliance with program regulations and failure to provide such access may result in program termination.", "site_visit"),
        ("The Host Organization must have sufficient resources, plant, equipment and trained personnel available to provide the structured and guided work-based experiences as described on Form DS-7002.", "staff_size"),
        ("The Host Organization will provide direct and continuous on-site supervision and mentoring of Trainees and Interns by experienced and knowledgeable staff of the U.S. Host Organization.  Supervision by the U.S. Host Organization shall be maintained throughout the duration of the J-1 program.", "supervisor"),
        ("The Training/Internship position shall be full-time (minimum 32 hours per week), shall not involve more than 20 percent clerical work, and shall not involve unskilled or casual labor.", "other"),
        ("Any Training or Internship conducted under the J-1 Exchange Visitor Program shall not be intended to be a substitute for ordinary work, nor can it be intended under any circumstances to displace American workers, fill a staff vacancy, or to be a conduit to permanent work and residency in the United States.", "other"),
        ("Before the Trainee/Intern arrives in the United States, the Host Organization shall provide the Trainee/Intern with appropriate and relevant information regarding: housing; cost of living expenses in the United States; insurance coverage; salary and other compensation; and the elements and objectives of his/her period of stay in the United States.", "residential_or_home_office"),
        ("Host Organization shall ensure that the Intern/Trainee (and all J-2 spouse/dependents) is covered by health and accident insurance, at minimum levels or higher, as required by the Federal Regulations concerning the J-1 Exchange Visitor Visa program, for the entire length of the program.", "insurance_workers_comp"),
        ("The Training/Internship must comply with all applicable federal, state, and local laws regarding wages, employment and occupational health and safety.", "self_funded_or_pay"),
        ("The Host Organization supervisor must submit to SHRM, in a timely manner, the mandatory evaluations at the mid-point and at the conclusion of the program. For placements less than six months in duration, only a final evaluation is required.", "supervisor"),
        ("The Host Organization has a responsibility to organize/schedule these activities for and with the Intern/Trainee, in addition to independent cultural activities that the participant may choose.", "other"),
    ])

shrm_d = [
    [S, "J-1 inquiry web form (Formstack 'CONNECT WITH US TODAY'; host and exchange-visitor branches)", "https://shrm.formstack.com/forms/j1visa", R, "raw/forms/shrm/formstack-j1visa.html", "Live; fields read from the public form JSON, nothing submitted. Only SHRM intake form that covers Research Scholar/Specialist. Text: text/forms/shrm/formstack-j1visa-inquiry-form.txt"],
    [S, "Intake Form - New J-1 Sponsorship, Part II: Host Organization Questionnaire (attorney intake copy)", INTAKE, "Revised 09 April 2019", "raw/forms/shrm/host-org-questions-attorney-intake-form.docx", "Removed from shrm.org; Wayback id_ capture 2022-04-19. States it mirrors the Host Organization Questionnaire in SHRM's case management system (behind login). Intern/Trainee era, before Research Scholar/Specialist designation."],
    [S, "Intake Form - New J-1 Sponsorship, Part I: Participant Questionnaire (attorney intake copy)", SHRM_DOCS + "SHRM%20J-1%20Program%20Participant%20Questions%20-%20Attorney%20Intake%20Form.docx", "undated; Wayback 2022-04-19", "raw/forms/shrm/participant-questions-attorney-intake-form.docx", "Participant-side; not tabulated."],
    [S, "Exchange Visitor Program Master Service Agreement (host agreement) with Appendix A host obligations", MSA, "undated; Wayback 2022-04-19", "raw/forms/shrm/master-service-agreement.docx", "Removed from shrm.org; Wayback id_ capture. Intern/Trainee only."],
    [S, "Compensation and Insurance Form", CAI, "18-1296CAI; Wayback 2019-09-15", "raw/forms/shrm/compensation-and-insurance-form.pdf", "Wayback id_ capture."],
    [S, "English Language Verification - Host Organization Interview Assessment", ELV, "18-1296ELV; Wayback 2019-09-15", "raw/forms/shrm/english-language-verification.pdf", "Wayback id_ capture."],
    [S, "Instructions for Completing the Form DS-7002 + annotated sample (SHRM)", DS, "Updated October 2018", "raw/forms/shrm/ds-7002-shrm-instructions-and-sample.pdf", "Wayback id_ capture. SHRM's own annotated DS-7002 (Intern/Trainee)."],
    [S, "DS-7002 pre-filled for SHRM (blank)", SHRM_DOCS + "DS-7002-SHRM.pdf", "Wayback 2019-09-15", "raw/forms/shrm/ds-7002-shrm.pdf", "Plain DS-7002 with sponsor name; not tabulated (annotated version above)."],
    [S, "Participant Attestations", SHRM_DOCS + "Participant%20Attestations.pdf", "Wayback 2019-09-15", "raw/forms/shrm/participant-attestations.pdf", "Participant-side; not tabulated."],
    [S, "New Exchange Visitor Sponsorship Payment Form", SHRM_DOCS + "New%20Sponsorship%20Payment%20Form.pdf", "Wayback 2019-09-15", "raw/forms/shrm/sponsorship-payment-form.pdf", "Fees only (New Sponsorship Fee $2,110 + SEVIS $220); not tabulated."],
    [S, "SHRM J-1 Visa Sponsorship flyer", "https://www.shrm.org/content/dam/en/shrm/business-solutions/j-1-visa-sponsorship/shrm-j-1-visa-sponsorship.pdf", R, "raw/forms/shrm/shrm-j-1-visa-sponsorship.pdf", "Marketing; already in visa-options scans. Lists Non-profit Organizations among client types."],
    [S, "J-1 Exchange Visitor Orientation Handbook", "https://www.shrm.org/content/dam/en/shrm/business-solutions/shrm-j-1-orientation-handbook.pdf", R, "raw/forms/shrm/shrm-j-1-orientation-handbook.pdf", "Participant handbook; no host questions. One host-relevant line: residential address should be within 50 miles of host."],
    [S, "Host application / Host Organization Questionnaire in SHRM case management system (current)", "", "", "", "BEHIND LOGIN: application is initiated by the host in SHRM's case system with a per-application passcode (MSA Appendix B). Current version for Research Scholar/Short-Term Scholar/Specialist not public. Tried: shrm.org live J-1 pages (links), Wayback prefix shrm.org/content/dam/en/shrm/business-solutions/ and /ResourcesAndTools/business-solutions/Documents/, exa searches."],
    [S, "Research Scholar / Short-Term Scholar / Specialist plan form, agreement or checklist", "", "", "", "NOT FOUND: designation announced 2025; no public scholar/specialist host documents in shrm.org dam folder (live or Wayback) or search. Program-forms-and-documents PDFs in the dam folder are participant-side (cultural flyer, DOS brochure, orientation how-to, letter of financial support, pre-departure handbook, Wilberforce)."],
    [S, "Site visit checklist", "", "", "", "NOT FOUND. Only the site-visit trigger rule (form footer) and fee page."],
    [S, "Older CFGI-era (pre-2019) forms pages cfgi.org/j-1-sponsorship/applying-for-j-1-sponsorship/forms and .../host-organization-requirements-responsibilities", "https://www.cfgi.org/j-1-sponsorship/applying-for-j-1-sponsorship/forms", "", "", "NOT ARCHIVED: Wayback returns 404 for the subpages; parent page captured 2017."],
]

# ---------------------------------------------------------------- Intrax
I = "Intrax"
intrax_q = []
HOA = "https://www.intraxkorea.kr/upload_files/DOWNLOAD/Intrax%20Host%20Organization%20Agreement.pdf"
add(intrax_q, I, "intern; trainee", "host agreement (information and signature page)",
    HOA, "Version 060120", "text/forms/intrax/intrax-host-organization-agreement-intraxkorea.txt", [
        ("Host Organization:", "other"),
        ("Parent Company (if applicable)", "other"),
        ("Address Intern/Trainee will be assigned:", "residential_or_home_office"),
        ("Website:", "other"),
        ("Email Address:", "other"),
        ("Telephone:", "other"),
        ("Fax:", "other"),
        ("Name of Workers’ Compensation Insurance Provider", "insurance_workers_comp"),
        ("Workers’ Compensation Insurance Policy #", "insurance_workers_comp"),
        ("Does your Workers’ Compensation policy cover Exchange Visitors? [Yes | No, exempt | No, but equivalent coverage]", "insurance_workers_comp"),
        ("Number of full-time Employees in US:", "staff_size"),
        ("Number of full-time Employees at Training address", "staff_size"),
        ("Tax ID Number (Employer Identification Number):", "legal_status_ein"),
        ("Annual Revenue (Companywide): [$0 to $3 Million | $3 Million to $10 Million | $10 Million to $25 Million | $25 Million or More]", "financials_revenue"),
        ("Business Sector: [For-Profit/Private Sector | Government/Public Sector | Non-Profit Sector]", "legal_status_ein"),
        ("Name: / Title: / Signature: / Date:", "other"),
        ("To ensure that the position that Intern/Trainee fills also assists Intern/Trainee in achieving the objectives of his/her participation in the Program and to provide continuous supervision and mentoring of Intern/Trainee by experienced and knowledgeable staff.", "supervisor"),
        ("To provide the Intern/Trainee with a minimum of 32 hours per week of participation in the Program.", "other"),
        ("To possess a valid Workers’ Compensation Insurance Policy, or the applicable local US State equivalent or proof of exemption therefrom, at the time of signature and to maintain a valid Workers’ Compensation policy as long as an Intern/Trainee is part of their organization.", "insurance_workers_comp"),
        ("Not to involve Staffing/Employment agencies or Professional Employer Organizations (PEOs) in the J-1 internship or trainee program.", "other"),
        ("To provide sufficient physical training environment space, resources, equipment and trained personnel to ensure that the Intern/Trainee receives the training outlined in the Training Internship Placement Plan, which is tailored to the level of experience of the Intern/Trainee.", "staff_size"),
        ("To permit Intrax and its designated representative (or a designated representative of the DOS) to make on-site visits of Host Organization’s facilities to review implementation of the Training/Internship Program at a time convenient to Host Organization or the designated representative.", "site_visit"),
        ("To observe all applicable local, state and federal labor, occupational health and safety and other laws with respect to the training of Interns/Trainees, including but not limited to applicable requirements of the Fair Labor Standards Act, as amended 29 U.S.C. 201, et seq. (FLSA).", "self_funded_or_pay"),
    ])
HCA = "https://cdn.prod.website-files.com/5ebc26b1b62eec3c416a3701/6a3d64fb9b3d0a2f19b73a9c_HC-Agreement.docx"
add(intrax_q, I, "intern; trainee", "host agreement (Host Company Agreement, current download on globalinternships.com/resources)",
    HCA, R, "text/forms/intrax/gi-hc-agreement.txt", [
        ("Host Company:", "other"),
        ("Parent Company (if applicable)", "other"),
        ("Address Trainee/Intern will be assigned:", "residential_or_home_office"),
        ("Website:", "other"),
        ("Email Address:", "other"),
        ("Telephone:", "other"),
        ("Fax:", "other"),
        ("Workers’ Compensation Insurance Policy #", "insurance_workers_comp"),
        ("Name of Workers’  Compensation Insurance Provider", "insurance_workers_comp"),
        ("Number of full-time Employees in US:", "staff_size"),
        ("Number of full-time Employees at Training address", "staff_size"),
        ("Tax ID Number (Employer Identification Number):", "legal_status_ein"),
        ("Annual Revenue (Companywide): [$0 to $3 Million | $3 Million to $10 Million | $10 Million to $25 Million | $25 Million or More]", "financials_revenue"),
        ("Possesses a valid Workers’ Compensation Insurance Policy, or the local US State equivalent, or proof of exemption at the time of signature and will maintain a valid policy as long as a J-1 Intrax Trainee/Intern is part of their organization.", "insurance_workers_comp"),
        ("Will permit Intrax and its designated representative to make on-site visits of Host Company’s facilities to review implementation of the Training/Internship Program at a time convenient to Host Company.", "site_visit"),
        ("Will provide sufficient physical training environment space, equipment and trained personnel to ensure that the Trainee/Intern receives the training outlined in the Training Internship Placement Plan.", "staff_size"),
        ("Will not involve Staffing/Employment agencies or Professional Employer Organizations (PEOs) in the J-1 trainee or internship program.", "other"),
        ("Certifies that the intern/trainee program meets all the requirements of the Fair Labor Standards Act, as amended (29 U.S.C. 201 et seq.)", "self_funded_or_pay"),
    ])
IDD = "https://cdn.prod.website-files.com/5ebc26b1b62eec3c416a3701/6a3d64fb2127e33a1c25f496_IDD%20-%20Internship%20Description%20Doc%202017.doc"
add(intrax_q, I, "intern; trainee", "host application form (Internship Description Document)",
    IDD, "2017 (file name; saved 2016-08-15)", "text/forms/intrax/gi-idd-internship-description-doc-2017.txt", [
        ("Name", "other"),
        ("Industry", "other"),
        ("Website", "other"),
        ("Location", "residential_or_home_office"),
        ("About the company", "other"),
        ("Number of people at training site", "staff_size"),
        ("Work Hours", "other"),
        ("Dress Code", "other"),
        ("Internship Title", "other"),
        ("Functional Area", "other"),
        ("Supervisor", "supervisor"),
        ("Number of Open Positions", "other"),
        ("Preferred Start Date", "other"),
        ("Internship Duration", "other"),
        ("Main Internship Objective", "other"),
        ("Description", "other"),
        ("Required Skills", "other"),
        ("American Cultural Activities Planned* (*Ex: Holiday Parties, BBQ, Picnics, Conferences, Forums, etc.)", "other"),
        ("English Language Proficiency* (*Please rank on a scale of 1 to 5 (5 being Native Fluency) the minimum English Proficiency necessary for position(s))", "other"),
        ("Exact Hours/ Week* (*J-1 interns are required to intern between 32-40hrs per week. Please indicate the exact hours the intern will be required weekly)", "other"),
        ("Compensation* (*We recommend providing some sort of stipend for internship durations exceeding three months (equating $500/ month minimum))", "self_funded_or_pay"),
        ("Recommended Information (if any): Housing", "residential_or_home_office"),
        ("Recommended Information (if any): Transportation", "other"),
    ])
WC = "https://cdn.prod.website-files.com/5ebc26b1b62eec3c416a3701/6a3d64fb8239a8bdae2e8b73_HC-WC-Exemption-Letter.doc"
add(intrax_q, I, "intern; trainee", "workers' compensation exemption affidavit (host)",
    WC, "saved 2014-08-14; " + R, "text/forms/intrax/gi-hc-wc-exemption-letter.txt", [
        ("Name of Business", "other"),
        ("Employer ID", "legal_status_ein"),
        ("I am a sole proprietor, owner or partner of (business name) a business engaged in [...] that is not required to purchase workers’ compensation insurance coverage for the following reason: (Check One) [I am a sole proprietor and have no “employees” as defined under the law. | I am a partner in a partnership with no “employees” as defined under the law. | I have filed a Notice of Employer’s Exemption with the Workers’ Compensation Division to be withdrawn from coverage because there are no more than two owners of the corporation who are also the only employees of the corporation.]", "staff_size"),
        ("I am including my Business License which certifies that I do not employ workers.", "insurance_workers_comp"),
        ("I attest the information I have provided above is true and correct to the best of my knowledge.", "insurance_workers_comp"),
    ])
WCE = "https://cdn.prod.website-files.com/696f678b775333df9b1d70c2/69b41e093becfee42485ae94_workers_compensation_exemption.pdf"
add(intrax_q, I, "intern; trainee", "workers' compensation exemption affidavit (host; Intrax Europe version)",
    WCE, R, "text/forms/intrax/intraxeurope-workers-compensation-exemption.txt", [
        ("I am a sole proprietor, owner or partner of (business name) a business engaged in [...] that is not required to purchase workers’ compensation insurance coverage for the following reason: (Check One) [I am a sole proprietor and have no “employees” as defined under the law. | I am a partner in a partnership with no “employees” as defined under the law. | I have filed a Notice of Employer’s Exemption with the Workers’ Compensation Division to be withdrawn from coverage because there are no more than two owners of the corporation who are also the only employees of the corporation.]", "staff_size"),
        ("3. I am including a quote and/or link to an official reference from the state law which certifies the exemption:", "insurance_workers_comp"),
    ])
HS = "https://www.globalinternships.com/partners/request-info"
add(intrax_q, I, "all", "host inquiry web form (HubSpot)",
    HS, R, "text/forms/intrax/gi-request-info-hubspot-form.txt", [
        ("I am interested as [Hosting an intern as a Company | Partnering with Intrax | Working with Intrax as an Institution | Other]", "other"),
        ("Company/Organization name", "other"),
        ("Website URL", "other"),
        ("Country/Region", "other"),
        ("Tell us about your interest or what type of internship your company/organization can offer", "other"),
    ])
AT = "https://airtable.com/appZG9NGB4sTyO0Lt/pagXiSBDSsUnDW8SU/form"
add(intrax_q, I, "research scholar", "research scholar application (participant form; host-related fields only)",
    AT, R, "text/forms/intrax/airtable-research-scholar-application.txt", [
        ("Host Organization *", "other"),
        ("Host Address *", "residential_or_home_office"),
        ("Supervisor, Contact Information *", "supervisor"),
        ("Have you been presented with any outside/ additional agreements or contracts regarding employment, housing, other costs, or any other aspects of the program? *", "residential_or_home_office"),
        ("[OPTIONAL] Host Organizations Additional Agreements", "other"),
        ("Placement Requests: If you have not identified a host organization, please describe the type of host organization and research focus area you are seeking *", "other"),
        ("[OPTIONAL] Proposed Research Activities (Summary Form)", "other"),
        ("[OPTIONAL] Signed Offer Letter", "self_funded_or_pay"),
        ("Financial Support/Proof of funds *", "self_funded_or_pay"),
    ])

intrax_d = [
    [I, "J-1 Intern and Trainee Host Organization Agreement (Intrax Global Internships)", HOA, "Version 060120", "raw/forms/intrax/intrax-host-organization-agreement-intraxkorea.pdf", "Hosted by Intrax Korea office; live. Adds 'Business Sector' (incl. Non-Profit) to the info page."],
    [I, "Host Company Agreement (Word)", HCA, "undated; " + R, "raw/forms/intrax/gi-hc-agreement.docx", "Linked from globalinternships.com/resources as 'Required for all companies who will be hosting an Intrax Intern or Trainee.'"],
    [I, "Internship Description Document (IDD)", IDD, "2017", "raw/forms/intrax/gi-idd-internship-description-doc-2017.doc", "Resources page: 'For companies who are interested in hosting an intern or trainee.'"],
    [I, "Host company workers' compensation exemption letter/affidavit", WC, "2014 (doc metadata)", "raw/forms/intrax/gi-hc-wc-exemption-letter.doc", "Resources page: 'For companies who are exempt from workers' compensation requirements or who are self-insured.'"],
    [I, "Workers' compensation exemption affidavit (Intrax Europe)", WCE, R, "raw/forms/intrax/intraxeurope-workers-compensation-exemption.pdf", "Linked from intraxeurope.com/j1-visa-usa/host-companies."],
    [I, "Letter of financial guarantee", "https://cdn.prod.website-files.com/5ebc26b1b62eec3c416a3701/6a3d64fb9fa9b750119b30a5_Letter-of-Financial-Guarantee_0.doc", "2016 (doc metadata)", "raw/forms/intrax/gi-letter-of-financial-guarantee.doc", "Guarantor (family) form, not host; text/forms/intrax/gi-letter-of-financial-guarantee.txt. Shows top-up funding of low stipends is accepted (rules.md)."],
    [I, "Resources page listing host downloads", "https://www.globalinternships.com/resources", R, "raw/forms/intrax/gi-resources.html", "Page itself not tabulated; quoted in rules.md."],
    [I, "Request Info web form (HubSpot form 1a9c2c58-...)", HS, R, "raw/forms/intrax/hs-1a9c2c58-aff3-4914-9d3c-a7c26e4032b9.json", "Read from public HubSpot form JSON; not submitted."],
    [I, "J-1 Research Scholar Application (Airtable form)", AT, R, "raw/forms/intrax/airtable-rs-application-rendered.txt", "Linked as 'Apply now' from globalinternships.com/programs/research-scholar. Rendered in browser and read; not submitted. Participant-facing; only host-related fields tabulated."],
    [I, "Host company registration guide (Intrax Korea, Korean)", "https://www.intraxkorea.kr/intrax_internship/participant_guide/host_company_registration.php", R, "raw/forms/intrax/korea-host-company-registration.html", "Lists host registration conditions (rules.md); links HOA and a blank DS-7002 (eforms copy)."],
    [I, "DS-7002 Training Plan guide (globalinternships.com blog)", "https://www.globalinternships.com/post/ds-7002-guide", R, "raw/forms/intrax/gi-ds-7002-guide.html", "Sponsor-written DS-7002 guidance; already in visa-options scans. Supervisor rule quoted in rules.md."],
    [I, "Intrax Global Internships J-1 Visa Program Terms and Conditions (participant)", "https://www.intrax.de/sites/intrax_de/files/uploads/intrax-j1-internship-terms-conditions.pdf", "undated; " + R, "raw/forms/intrax/intrax-de-j1-internship-terms-conditions.pdf", "Participant-side; not tabulated."],
    [I, "Host/participant application portal (Salesforce AppEngine, uIn=IGIG)", "https://intrax.my.salesforce-sites.com/intraxappengine/AppEngine_SiteRegister?uIn=IGIG", R, "raw/forms/intrax/sf-siteregister-igig.html", "BEHIND LOGIN: public page is account creation only (name, email, password, date format, time zone). Not registered."],
    [I, "Research Scholar host agreement / research plan form / host application", "", "", "", "NOT FOUND: searched globalinternships.com, intraxinc.com, intrax.de/jp/kr, Wayback prefix intraxinc.com and globalinternships.com (PDFs only old 2013-2015 participant files). Airtable RS form mentions an optional 'Proposed Research Activities (Summary Form)' but no public copy found."],
    [I, "Site visit checklist", "", "", "", "NOT FOUND."],
]

# ---------------------------------------------------------------- Pan Atlantic
P = "Pan Atlantic"
pa_q = []
HB = "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/pan_atlantic_host_company_handbook_-_2026.pdf"
add(pa_q, P, "intern; trainee", "host handbook (training plan section prompts)",
    HB, "Version 2026 Edition", "text/forms/pan-atlantic/pan_atlantic_host_company_handbook_-_2026.txt", [
        ("Brief Description of the Intern’s or Trainee’s Role", "other"),
        ("Specific Goals and Objectives for This Phase", "other"),
        ("What specific knowledge, skills, or techniques will be learned?", "other"),
        ("Cultural Exchange Opportunities — Outline how the Intern or Trainee will participate in American cultural activities during this phase.", "other"),
        ("How will the skills, knowledge, or techniques be taught?", "other"),
        ("Methods of Supervision — Identify who will provide day-to-day supervision of the Intern or Trainee, including their name, job title, and relevant qualifications. Explain how supervision will take place (e.g., frequency of check-ins, meetings, communication methods) and how it supports the training objectives.", "supervisor"),
        ("Methods of Performance Evaluation — Explain how the Intern or Trainee’s progress and skill development will be measured during the phase.", "other"),
    ])
T7 = "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/pae_ds-7002_expanded_fields_template_1-29-2022.pdf"
add(pa_q, P, "intern; trainee", "training plan template (DS-7002 'PAE Expanded' fillable)",
    T7, "1-29-2022 (file name); form edition 12-2020", "text/forms/pan-atlantic/pae_ds-7002_expanded_fields_template_1-29-2022.txt", [
        ("Organization Name", "other"),
        ("Phase Site Address", "residential_or_home_office"),
        ("Website URL", "other"),
        ("Employer ID Number (EIN)", "legal_status_ein"),
        ("Stipend [Yes | No] If yes, how much? per", "self_funded_or_pay"),
        ("Non-Monetary Compensation [Yes | No] If yes, value? per", "self_funded_or_pay"),
        ("Workers' Compensation Policy [Yes | No] If yes, Name of Carrier", "insurance_workers_comp"),
        ("Does your Workers' Compensation policy cover exchange Visitors? [Yes | No, exempt | No, but equivalent coverage]", "insurance_workers_comp"),
        ("Number of FT Employees Onsite at Location", "staff_size"),
        ("Annual Revenue [$0 to $3 Million | $3 Million to $10 Million | $10 Million to $25 Million | $25 Million or More]", "financials_revenue"),
        ("Main Program Supervisor/POC at Host Organization", "supervisor"),
        ("Primary Phase Supervisor", "supervisor"),
        ("Please list the names and titles of those who will provide continuous (for example, daily) supervision of the Trainee/Intern, including the primary supervisor. What are these persons' qualifications to teach the planned learning?", "supervisor"),
        ("What plans are in place for the Trainee/Intern to participate in cultural activities while in the United States?", "other"),
    ])

pa_d = [
    [P, "Host Company Handbook (2026 Edition)", HB, "Version 2026 Edition", "raw/forms/pan-atlantic/pan_atlantic_host_company_handbook_-_2026.pdf", "Found via Wayback prefix search of /uploads/7/0/7/5/70759135/; file still live. Intern/Trainee only."],
    [P, "Host Company Handbook (earlier edition)", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/host_company_handbook.pdf", "undated; Wayback first capture 2022-08-14", "raw/forms/pan-atlantic/host_company_handbook.pdf", "Live. Older site-visit rule wording (no website criterion)."],
    [P, "DS-7002 'PAE Expanded' fillable template", T7, "1-29-2022", "raw/forms/pan-atlantic/pae_ds-7002_expanded_fields_template_1-29-2022.pdf", "Plain DS-7002 with sponsor prefilled; host section tabulated."],
    [P, "TIPP (DS-7002) template", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/pan_atlantic_tipp_template_jan_2019.pdf", "Jan 2019 (DS-7002 edition 03-2015)", "raw/forms/pan-atlantic/pan_atlantic_tipp_template_jan_2019.pdf", "Older plain DS-7002 template; duplicate fields, not tabulated."],
    [P, "Sample Research Scholar invitation letter", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/sample_rs_invitation_letter.pdf", "dated January 29, 2019 (sample)", "raw/forms/pan-atlantic/sample_rs_invitation_letter.pdf", "Only Research Scholar host-side document found. Sample host is a small DC policy institute; scholar self-funded by home ministry; supervisor is 'HIN Manager of Projects'. Quoted in rules.md."],
    [P, "Research & Short-Term Scholar application (Formsite, 12 screens)", "https://www.panatlanticexchanges.org/rsapplication.html", R, "raw/forms/pan-atlantic/formsite-rs-application-screen1.html", "PARTLY READ: only screen 1 is public (instructions + privacy consent signature). Screens 2-12 load only after signing the privacy consent and advancing, which posts data; not done. Screen 1 says applicants need 'a research proposal, an invitation letter and letters of reference'."],
    [P, "Intern/Trainee application (Formsite, 11 screens)", "https://www.panatlanticexchanges.org/application.html", R, "raw/forms/pan-atlantic/formsite-intern-trainee-application-screen1.html", "PARTLY READ: same as above; participant-side."],
    [P, "Step-by-step J-1 application guide", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/step-by-step_j-1_application_guide.pdf", R, "raw/forms/pan-atlantic/step-by-step_j-1_application_guide.pdf", "Participant-side; lists Offer Letter among required items."],
    [P, "English Language Proficiency Form", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/pa_language_proficiency_form_10-24-2023.pdf", "10-24-2023", "raw/forms/pan-atlantic/pa_language_proficiency_form_10-24-2023.pdf", "Completed by placement agency/assessor, not host; not tabulated."],
    [P, "Program fee form", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/pa_program_fee_form.pdf", "Wayback 2024-10-05", "raw/forms/pan-atlantic/pa_program_fee_form.pdf", "Participant fees; not tabulated."],
    [P, "Participant Handbook 2026", "https://www.panatlanticexchanges.org/uploads/7/0/7/5/70759135/pan_atlantic_participant_handbook_-_2026.pdf", "2026", "raw/forms/pan-atlantic/pan_atlantic_participant_handbook_-_2026.pdf", "Already in visa-options scans; participant-side."],
    [P, "Host company agreement / host application form", "", "", "", "NOT FOUND: not in /uploads/ Wayback prefix listing (261 captures), not linked from host-companies.html, not in search."],
    [P, "Research Scholar host agreement / research plan form / site visit checklist", "", "", "", "NOT FOUND. Portal (fs8.formsite.com/panatlantic/form1/form_login.html, 'Access My Portal') behind login."],
]

# ---------------------------------------------------------------- Gravity
G = "Gravity"
gr_q = []
add(gr_q, G, "specialist; intern; trainee", "host portal registration (account creation; application itself behind login)",
    "https://www.gravityintprog.com/register?host=", R, "text/forms/gravity/register-host.txt", [
        ("Register As a Host Organization [company | email | password | password_confirmation]", "other"),
        ("I agree to Terms of Service and Privacy Policy.", "other"),
    ])
gr_d = [
    [G, "Host Company Application page (eligibility requirements)", "https://www.gravityintprog.com/host-company-application", R, "raw/forms/gravity/host-company-application.html", "Requirements page, not the form; already in visa-options scans. Quoted in rules.md."],
    [G, "Host Company Application page, 2021 version", "https://gravityintprog.com/host-company-application", "Wayback 2021-06-25", "raw/forms/gravity/wb-2021-host-company-application.html", "Earlier wording; adds DUNS number or business registration. Quoted in rules.md."],
    [G, "Host Organization registration (account creation)", "https://www.gravityintprog.com/register?host=", R, "raw/forms/gravity/register-host.html", "BEHIND LOGIN: public page asks only company, email, password, terms checkbox. Not registered."],
    [G, "Host Organization Application Form", "", "", "", "BEHIND LOGIN: named on j-1-visa-application-process page as collected after placement; no public copy. Tried live site, Wayback prefix gravityintprog.com (944 captures; no PDF/DOC), exa searches."],
    [G, "Host Organization Agreement", "", "", "", "BEHIND LOGIN / NOT FOUND: named on j-1-visa-application-process page; no public copy found."],
    [G, "Training plan template, site visit checklist, host handbook", "", "", "", "NOT FOUND. Fee page lists 'New Host Company Site Visit Fee $500.00'."],
    [G, "Terms of Service / Privacy Policy", "https://www.gravityintprog.com/terms-of-service", R, "raw/forms/gravity/terms-of-service.html", "Website privacy terms only; no host obligations."],
]


def write(slug, q, d):
    os.makedirs(os.path.join(V, "parts"), exist_ok=True)
    with open(os.path.join(V, "parts", f"{slug}.questions.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(QH)
        w.writerows(q)
    with open(os.path.join(V, "parts", f"{slug}.documents.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(DH)
        w.writerows(d)
    print(slug, len(q), "questions", len(d), "documents")


write("shrm", shrm_q, shrm_d)
write("intrax", intrax_q, intrax_d)
write("pan-atlantic", pa_q, pa_d)
write("gravity", gr_q, gr_d)
