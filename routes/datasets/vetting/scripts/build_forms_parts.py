"""Write parts/<slug>.questions.csv and parts/<slug>.documents.csv for the sponsor host-vetting forms.

usage: python3 -I scripts/build_forms_parts.py <vetting_dir>
Questions are transcribed verbatim from the text files under text/forms/<slug>/.
"""
import csv
import os
import sys

ROOT = sys.argv[1]
R = "retrieved 2026-12-06"
QH = ["sponsor", "category", "document_type", "question_verbatim", "trait", "source_url",
      "document_date_or_retrieved_date", "local_text_file"]
DH = ["sponsor", "document", "URL", "date", "local_file", "notes"]


def write(slug, qrows, drows):
    os.makedirs(os.path.join(ROOT, "parts"), exist_ok=True)
    with open(os.path.join(ROOT, "parts", f"{slug}.questions.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(QH)
        w.writerows(qrows)
    with open(os.path.join(ROOT, "parts", f"{slug}.documents.csv"), "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(DH)
        w.writerows(drows)


def block(sponsor, category, doctype, url, date, txt, items):
    return [[sponsor, category, doctype, q, t, url, date, txt] for q, t in items]


# ---------------------------------------------------------------- Cenet
S = "Cenet"
CDN = "https://cdn.prod.website-files.com/67bb9632afdf11b71226e96d/"
U_HC = CDN + "68ac677bcee2c5bd094cca68_2025%20ITP%20HC%20forms%20v8.25.pdf"
U_TIPP = CDN + "67e53918c5698623b1633733_DS7002-TIPP-v.25.pdf"
U_HB = CDN + "699f0504bb109ac560063b61_Host%20Organization%20Handbook%202026.pdf"
T_HC = "text/forms/cenet/itp-hc-forms-v8-25.txt"
T_TIPP = "text/forms/cenet/ds7002-tipp-v25.txt"

hc_info = [
    ("Organization Name", "other"),
    ("Organization Address", "other"),
    ("Is this business operated out of a home? [Yes / No]", "residential_or_home_office"),
    ("Supervisor’s Name & Title", "supervisor"),
    ("Phone Number", "other"),
    ("Fax", "other"),
    ("Website", "other"),
    ("Email", "other"),
    ("Number of Years in Business", "new_organisation"),
    ("Number of FT Employees", "staff_size"),
    ("Are union dues required of employees? [Yes / No]", "other"),
    ("Federal Employer Identification Number (FEIN)", "legal_status_ein"),
    ("Worker’s Compensation Insurance Provider & Policy Number (include current certificate of insurance or binder letter with this form)", "insurance_workers_comp"),
    ("Annual Gross Revenue of Business [Less than $3 million / More than $3 million]", "financials_revenue"),
    ("Are you open for business 12 months of the year? [Yes / No]", "other"),
    ("Do you currently employ BridgeUSA (J-1 Visa) trainees/interns? [Yes / No] If yes, how many?", "other"),
    ("Have you employed BridgeUSA (J-1 Visa) Work and Travel students? [Yes / No] Currently? [Yes / No]", "other"),
    ("How many H visa holders do you currently employ?", "other"),
    ("Nature of company’s activities (e.g., services, products, wholesale)", "other"),
    ("Type of training (e.g., management, culinary, engineering)", "other"),
    ("Will your intern/trainee be allowed to train remotely? (Cannot train remotely more than 2 days per week) [Yes / No] If yes, approx. how many remote days do you anticipate?", "other"),
    ("Will your company provide housing? (If yes, please provide a copy of the lease.) [Yes / No] If yes, monthly cost?", "residential_or_home_office"),
    ("If housing is not provided, do you offer assistance in locating suitable accommodation? [Yes / No] If yes, please explain what kind of assistance is provided.", "other"),
]
hc_agree = [
    ("1. We certify that the TRAINING or INTERNSHIP PLACEMENT PLAN (DS7002) provided to Cenet fully and accurately reflects the details of the training experience being offered to TRAINEES or INTERNS by this organization.", "other"),
    ("2. We certify that the TRAINING or INTERNSHIP PLACEMENT PLAN (DS7002) provides for the safety and well-being of the TRAINEE or INTERN while the TRAINEE or INTERN is on duty and during the course of the program.", "other"),
    ("3. Any changes or modifications to the TRAINING or INTERNSHIP PLACEMENT PLAN (DS7002), or any changes or modifications to the TRAINEE’S or INTERN’S rights or responsibilities, must be submitted in advance to Cenet for approval. These include, but are not limited to, location and content of the training/internship.", "other"),
    ("4. We understand that TRAINEES and INTERNS are expected to train at only one site during their programs. If we wish to offer training at more than one location over the course of the participant’s program, we understand and agree that we must disclose this in advance and obtain approval from Cenet prior to providing the TRAINING or INTERNSHIP PLACEMENT PLAN (DS7002) to the participant.", "other"),
    ("5. We agree to schedule participants for at least 32 hours each week and only between the hours of 5:00 a.m. and11:00 p.m. rather than overnight.", "other"),
    ("6. Cenet’s obligation is to the BridgeUSA participant. It is understood that Cenet, therefore, recommends all BridgeUSA participants personally pay the Cenet program fees, including insurance.", "self_funded_or_pay"),
    ("7. We agree that on a periodic basis we will provide an evaluation to Cenet containing the following information: (1) a progress report of the TRAINEE or INTERN and an evaluation of the TRAINEE’S or INTERN’S skills; and (2) certification from the organization that the TRAINEE’S or INTERN’S responsibilities and duties are accurately reflected in the TRAINING or INTERNSHIP PLACEMENT PLAN (DS7002) and that no modifications have been made without prior approval of Cenet. This report will be a form that Cenet will send to the organization to complete/return.", "supervisor"),
    ("8. If the TRAINEE or INTERN leaves the program for any reason, we will contact Cenet within 24 hours.", "other"),
    ("9. If we are informed of any situation that affects the health, safety, or welfare of the TRAINEE or INTERN, or of any situation involving a serious problem or controversy that could be expected to bring the Department of State or the BridgeUSA Program into notoriety or disrepute, we will contact Cenet within 24 hours.", "other"),
    ("10. To the best of our knowledge, the TRAINEE or INTERN intends to enter the U.S. for the purpose of a practical training or internship program and intends to return home upon the conclusion of the program.", "other"),
    ("11. We certify that sufficient physical plant, equipment, and personnel will be provided by the organization to ensure the success of the TRAINING or INTERNSHIP PLAN, the completion of the program by the TRAINEE or INTERN, and to ensure the safety of the TRAINEE or INTERN throughout the course of the TRAINING or INTERN PROGRAM.", "staff_size"),
    ("12. We certify that all the TRAINEES and INTERNS sponsored by Cenet are covered under our Worker’s Compensation Insurance for the entire duration of their programs. If we are exempt from providing Worker’s Compensation Insurance, we agree to submit to Cenet proof of exemption.", "insurance_workers_comp"),
    ("13. We certify that we abide by all federal, state, and local occupational health and safety laws. Any violations of such laws will be immediately reported to Cenet.", "other"),
    ("14. We certify that the TRAINEE or INTERN will not displace any full- or part-time, temporary, or permanent American workers to fill a labor need.", "other"),
    ("15. This organization agrees to waive and release all claims against Cenet and its agents and agrees to indemnify Cenet and hold Cenet harmless with respect to all financial obligations, claims, or liabilities arising from any alleged loss, damage, or injury to persons or property occurring during the course of the TRAINING or INTERN PROGRAM, if and to the extent that such financial obligations, claims, or liabilities are based in whole or in part upon the alleged negligence or wrongful acts or omissions on the part of this organization.", "other"),
    ("16. We certify that we have carefully reviewed the Cenet Host Employer Handbook.", "other"),
    ("17. We certify that we are in compliance with Fair Labor Standards Act guidelines regarding compensation for internship programs, as described in Department of Labor Fact Sheet #71.", "self_funded_or_pay"),
    ("Signature / Printed Name / Title / Date", "other"),
]
tipp_host = [
    ("Organization Name", "other"),
    ("Phase Site Address", "other"),
    ("Suite", "other"),
    ("City", "other"),
    ("State", "other"),
    ("ZIP Code", "other"),
    ("Website URL", "other"),
    ("Employer ID Number (EIN)", "legal_status_ein"),
    ("Exchange Visitor Hours Per Week", "other"),
    ("Compensation Stipend [Yes / No] If yes, how much? per", "self_funded_or_pay"),
    ("Non-Monetary Compensation [Yes / No] If yes, value? per", "self_funded_or_pay"),
    ("Workers' Compensation Policy [Yes / No] If yes, Name of Carrier", "insurance_workers_comp"),
    ("Does your Workers' Compensation policy cover exchange Visitors? [Yes / No, exempt / No, but equivalent coverage]", "insurance_workers_comp"),
    ("Number of FT Employees Onsite at Location", "staff_size"),
    ("Annual Revenue [$0 to $3 Million / $3 Million to $10 Million / $10 Million to $25 Million / $25 Million or More]", "financials_revenue"),
    ("Main Program Supervisor/POC at Host Organization", "supervisor"),
    ("Title", "supervisor"),
    ("Supervisor Contact Information [Phone / Fax / Email]", "supervisor"),
    ("Phase Site Name", "other"),
    ("Training/Internship Field", "other"),
    ("Phase Name", "other"),
    ("Start Date (mm-dd-yyyy) of Phase", "other"),
    ("End Date (mm-dd-yyyy) of Phase", "other"),
    ("Primary Phase Supervisor", "supervisor"),
    ("Supervisor Title", "supervisor"),
    ("E-mail", "supervisor"),
    ("Phone Number", "supervisor"),
    ("Description of Trainee/Intern's role for this program or phase", "other"),
    ("Specific goals and objectives for this program or phase", "other"),
    ("Please list the names and titles of those who will provide continuous (for example, daily) supervision of the Trainee/Intern, including the primary supervisor. What are these persons' qualifications to teach the planned learning?", "supervisor"),
    ("What plans are in place for the Trainee/Intern to participate in cultural activities while in the United States?", "other"),
    ("What specific knowledge, skills, or techniques will be learned?", "other"),
    ("How specifically will these knowledge, skills, or techniques be taught? Include specific tasks and activities (Interns) and/ or methodology of training and chronology/syllabus (Trainees).", "other"),
    ("How will the Trainee/Intern's acquisition of new skills and competencies be measured?", "other"),
    ("Additional Phase Remarks (optional)", "other"),
    ("Phase Supervisor - I certify that: 1. I have reviewed, understand, and will follow this Training/Internship Placement Plan (T/IPP);", "supervisor"),
    ("2. I will contact the Sponsor at the earliest possible opportunity if I believe that the Trainee or Intern is not receiving the type of training delineated on this T/IPP;", "supervisor"),
    ("3. I will actively support the Sponsor by adhering to all applicable regulatory provisions that govern this program (see 22 CFR Part 62);", "supervisor"),
    ("4. The Trainee or Intern named in this T/IPP will not displace full-or part-time, seasonal or permanent American workers, or serve to fill a labor need;", "other"),
    ("5. I will conduct the required periodic evaluations of the Trainee or Intern named in this T/IPP;", "supervisor"),
    ("6. I will notify the designated Sponsor contact at the earliest available opportunity regarding any concerns about, changes in, or deviations from this T/IPP.", "supervisor"),
    ("7. I will notify the Sponsor in the event of an emergency involving the Trainee or Intern named in this T/IPP, as well as any information that I receive about the Trainee or Intern that might have an effect on that exchange visitor's health, safety, or welfare;", "supervisor"),
    ("8. I will notify the Sponsor if I receive information regarding a serious problem or controversy involving the Trainee or Intern named in this T/IPP that could be expected to bring the Department of State, the Exchange Visitor Program, or the Sponsor's exchange visitor program into notoriety or disrepute;", "supervisor"),
    ("9. I am participating in this Exchange Visitor Program in order to provide the Trainee or Intern named in this T/IPP with training or an internship as delineated in this T/IPP;", "supervisor"),
    ("10. I certify that this training or internship meets all the requirements of the Fair Labor Standards Act, as amended (29 U.S.C. 201 et seq.) I also certify that training or internships in the field of agriculture meet all requirements of the Migrant and Seasonal Worker Protection Act, as amended (29 U.S.C. 1801 et seq.).", "self_funded_or_pay"),
    ("11. I declare and affirm under penalty of perjury that the statements and information made herein are true and correct to the best of my knowledge, information and belief. The law provides severe penalties for knowingly and willfully falsifying or concealing a material fact, or using any false document in the submission of this form.", "supervisor"),
    ("Signature of Supervisor / Printed Name of Supervisor / Date (mm-dd-yyyy)", "supervisor"),
]
cq = []
cq += block(S, "intern; trainee", "host application form (Host Organization Information Form)", U_HC, "Rev. 04.25 (file name v8.25)", T_HC, hc_info)
cq += block(S, "intern; trainee", "host agreement (Trainee/Intern Agreement)", U_HC, "Rev. 04.25 (file name v8.25)", T_HC, hc_agree)
cq += block(S, "intern; trainee", "training plan template (Cenet-prefilled DS-7002 with cover sheet)", U_TIPP, "v.25 (DS-7002 pages dated 12-2020 / 02-2018)", T_TIPP, tipp_host)

cd = [
    [S, "2025 ITP HC forms v8.25: Host Organization Information Form + Trainee/Intern Agreement (intern/trainee)", U_HC, "Rev. 04.25 (PDF created 2025-04-15)", "raw/forms/cenet/itp-hc-forms-v8-25.pdf", "Host application + host agreement for Intern/Trainee. Linked from cenet.org/become-a-host and /resources/itp-host-organization-information-agreement-form. Asks home-based business, FT employees, years in business, revenue band, FEIN, workers' comp."],
    [S, "DS7002-TIPP-v.25 (Cenet-prefilled DS-7002 with 1-page host instructions cover)", U_TIPP, "v.25 (PDF created 2025-03-13)", "raw/forms/cenet/ds7002-tipp-v25.pdf", "Cenet's own version: cover sheet of host obligations, Section 2 host fields (EIN, stipend, workers' comp, FT employees onsite, revenue band) and repeated phase pages. Intern/Trainee only."],
    [S, "Host Organization Handbook 2026 (Rev. 2.26)", U_HB, "Rev. 2.26 (PDF created 2026-02-25)", "raw/forms/cenet/host-handbook-2026.pdf", "Host handbook covering SWT, Trainee/Intern and Camp only; no Research Scholar/Specialist section. Source of site-visit rule (<$3M and <25 FT)."],
    [S, "Application Process Researcher + Specialist 2025", CDN + "68011d839c90a9ae41f79bae_Application%20Process%20Researcher%20%2B%20Specialist%202025.pdf", "2025 (PDF created 2023-08-23)", "raw/forms/cenet/application-process-researcher-specialist-2025.pdf", "Participant-facing; says the employer fills out the online 'Host application' and Cenet vets the host. No host questions printed."],
    [S, "Application Process Intern + Trainee", CDN + "6ae36cb011dede6b046a38df_Application%20Process%20Intern%20%2B%20Trainee.pdf", "PDF created 2025-04-16", "raw/forms/cenet/application-process-intern-trainee.pdf", "Participant-facing; states site-visit trigger (<25 employees OR <$3M) and host documents required."],
    [S, "ITP Application Process (website version)", CDN + "67e52a1fe54e57db13a75752_ITP-Application-process_website.pdf", "PDF created 2023-08-23", "raw/forms/cenet/itp-application-process-website.pdf", "Older participant-facing version; site visit 'if there are fewer than 25 employees at the training site or if the company earns less than $3 million'."],
    [S, "Researcher Transfer Application Process v1.2", CDN + "68595ca58f925d68be4473e0_Researcher%20Transfer%20Application%20Process%20v1.2.pdf", "v1.2 (PDF created 2025-06-23)", "raw/forms/cenet/researcher-transfer-application-process-v1-2.pdf", "Participant-facing; new host completes 'their online application'; Cenet vets host."],
    [S, "2026 Researcher and Specialist guidebook 2.26", CDN + "69f8d322c83b9145a068e950_2026%20Researcher%20and%20Specialist%20guidebook%202.26.pdf", "2.26 (PDF created 2025-12-09)", "raw/forms/cenet/researcher-specialist-guidebook-2026.pdf", "Participant handbook for Research Scholar/Short-Term Scholar/Specialist; assumes a salary in the host offer letter; no host questions."],
    [S, "2026 ITP guidebook v2.26", CDN + "699f04ed8bc9067139b6e716_2026%20ITP%20guidebook%20v2.26.pdf", "v2.26 (PDF created 2026-02-25)", "raw/forms/cenet/itp-guidebook-2026.pdf", "Participant handbook (Intern/Trainee); no host questions extracted."],
    [S, "Trainee-Intern Orientation 2026", CDN + "6a0b187c89f0434c705859d3_Trainee-Intern%20Orientation%202026.pdf", "PDF created 2026-05-14", "raw/forms/cenet/trainee-intern-orientation-2026.pdf", "Participant orientation slides; no host questions extracted."],
    [S, "Job Offer 2026 (Summer Work Travel)", CDN + "69303fde3e49a90cbf0fc52b_Job%20Offer%202026.pdf", "PDF created 2025-09-23", "raw/forms/cenet/job-offer-2026.pdf", "SWT host job-offer form; out of scope categories, not tabulated."],
    [S, "CenetOne Research Scholar/Short-Term Scholar/Specialist host application (online)", "https://cenetone.org/ (host link sent by Cenet staff/agent; no public URL)", "", "raw/forms/cenet/js/", "BEHIND LOGIN / MAGIC LINK. CenetOne JS shows a host-application page with sectioned forms (one section named 'Proposed role and projects') that Cenet/agent sends to the host contact by email. Not viewable without a token. Tried: cenetone.org public pages, JS controllers (host_application_send/submit, tipp_host_site, tipp_host_supervisor), web search."],
    [S, "CenetOne Eligibility Inquiry (Research Scholar/Short-Term Scholar/Specialist)", "https://cenetone.org/public/application_inquiries/user_type", R, "raw/forms/cenet/cenetone.org_public_application_inquiries_user_type.html", "Participant-side gate (user type only 'Prospective applicant'; program; 'Do you already have a host employer?'). Further steps require submitting; not submitted. No host questions."],
    [S, "CenetOne Intern/Trainee Eligibility Inquiry", "https://cenetone.org/public/itp_inquiries", R, "raw/forms/cenet/cenetone.org_public_itp_inquiries.html", "Participant fills host contact/name/address; not asked of host, not tabulated. Gate: no host = cannot proceed."],
    [S, "Cenet Agent Inquiry Form (Google Form)", "https://docs.google.com/forms/d/1pEWuqnW1DLy35oO9WEk2sRkyEmmG-Uo11CNnW5UG_nk/viewform", R, "raw/forms/cenet/gform-1pEWuqn.html", "Asked of overseas recruiting agents, not hosts; not tabulated. Contains hospitality 4-5 star rule (see rules)."],
    [S, "Cenet/IST Plus Trainee & Intern fee disclosure (Jotform ISTPlus)", "https://form.jotform.com/ISTPlus/2026-cenet-ist-plus-trainee", R, "raw/forms/cenet/jotform-istplus.html", "Participant fee disclosure; no host questions."],
    [S, "Typeforms b286qitamkk FQiWpRIu / OF6i0YlY / Z2eOaWRs / yUafu3L2", "https://api.typeform.com/forms/FQiWpRIu", R, "raw/forms/cenet/typeform-*.json", "NOT CENET: belong to the Southeast Missourian newspaper site (titles 'Speakout', 'letter to editor', 'AI Policy & Feedback', 'Error Report'). Irrelevant."],
    [S, "Researcher/Specialist host agreement or MOU", "", "", "", "NOT FOUND publicly. Only the ITP agreement is published. Searched cenet.org, webflow CDN links in scans, Exa (host agreement/researcher), CenetOne."],
    [S, "Site visit checklist / questionnaire", "", "", "", "NOT FOUND. Handbook and process PDFs state when site visits happen but publish no checklist."],
    [S, "Research scholar/specialist plan template (Cenet's own)", "", "", "", "NOT FOUND publicly; researcher plan appears to be collected inside the CenetOne host application ('Proposed role and projects')."],
]

# ---------------------------------------------------------------- Cultural Vistas
S = "Cultural Vistas"
U_JF = "https://culturalvistas.jotform.com/233024896718060"
T_JF = "text/forms/cultural-vistas/host-organization-portal-access-request-jotform.txt"
U_EL = "https://culturalvistas-public.s3.amazonaws.com/gtdp/business-development/Host+Company+Eligibility+Requirements.pdf"
U_RSQ = "https://culturalvistas-public.s3.amazonaws.com/gtdp/business-development/Research+Scholar+Qualification+Guide+(CV).pdf"
T_RSQ = "text/forms/cultural-vistas/research-scholar-qualification-guide.txt"
U_HCA = "https://silo.tips/download/train-usa-host-company-application"
T_HCA = "text/forms/cultural-vistas/train-usa-host-company-application-silo-2016.txt"
U_TN = "https://talentnavigator.app/assessments/evaluate/"
T_TN = "text/forms/cultural-vistas/talent-navigator-evaluate-form.txt"
ALL = "intern; trainee; research scholar; short-term scholar; specialist; professor"

jf = [
    ("Organization Name *", "other"),
    ("Name * [First Name / Last Name]", "other"),
    ("Email *", "other"),
    ("Title *", "other"),
    ("Has your organization hosted a participant with Cultural Vistas in the past 3 year? * [Yes / No / Unsure]", "other"),
    ("How can we assist you at this time? ie are you trying to start a new application, have you lost you login information, do you have questions about other J-1 categories, etc. *", "other"),
    ("Has your organization been in operation for at least one year? * [Yes / No]", "new_organisation"),
    ("Year Incorporated *", "new_organisation"),
    ("Do you have at least 5 full-time staff regularly working at the worksite? * [Yes / No]", "staff_size"),
    ("Will you offer at least 32 hours of work per week? * [Yes / No]", "other"),
    ("Cultural Vistas will not provide sponsorship for the following positions: [Positions with more than 20% clerical activity (making copies, phone operator, data entry, filing, etc.) / Positions involving unskilled labor / Flight training / Performing arts, including dance instructors / Positions involving clinical or medical patient care or contact including dentistry, veterinary medicine, nursing, psychological therapy, cosmetology, sports or physical therapy, speech therapy, and social work / Programs in child care, elder care and sports coaching, this includes positions at pre-schools, daycare centers, nursing homes, and after-school programs / Programs in the field of carpentry, home electricians, or construction trades / Programs at camps or residential facilities, economy hotels, bakeries, retail sites, auto body shops, home-based construction businesses, or home offices / Programs involving the use of staffing agencies or unauthorized recruiters] Does your program fall into any of these ineligible categories? * [Yes / No]", "residential_or_home_office"),
    ("Do you intend to host an intern/trainee or a scholar/professor/specialist? (Check out our eligibility requirements--linked on page one--or Talent Navigator at talentnavgator.app if you are not sure!) * [Intern/Trainee / Scholar/Professor/Specialist / Both / Unsure]", "other"),
    ("Annual Revenue * [$0-3 Million / $3-10 Million / $10-25 Million / >$25 Million]", "financials_revenue"),
    ("Number of Full-Time Employees *", "staff_size"),
    ("Organization URL *", "other"),
    ("Organization EIN *", "legal_status_ein"),
    ("Work Location Address * [Street Address / Street Address Line 2 / City / State / Province / Postal / Zip Code]", "other"),
    ("Number of Employees Working Regularly at the Worksite *", "staff_size"),
    ("Do you have a valid Worker's Compensation insurance policy? * [Yes / No / Yes, Self-Insured]", "insurance_workers_comp"),
    ("Policy Carrier *", "insurance_workers_comp"),
    ("Policy Number *", "insurance_workers_comp"),
    ("Start Date *", "insurance_workers_comp"),
    ("End Date *", "insurance_workers_comp"),
    ("Participant Full Name *", "other"),
    ("Participant Email *", "other"),
    ("If you hosting additional participants, please include their name(s) & email address(es) here.", "other"),
    ("How did you hear about Cultural Vistas? * [Referral / Website/Search Engine (Google, Bing, etc.) / LinkedIn / Other]", "other"),
    ("Referral Type * [Company/Colleague / Law Firm/Immigration Attorney / J-1 Candidate]", "other"),
    ("Please provide their name and organization so that we can thank them!", "other"),
    ("Referral Code", "other"),
    ("So that we route your application to the correct contact, confirm which member of the Business Development Team have you been in contact with? *", "other"),
    ("Additional questions or comments.", "other"),
]
rsq = [
    ("1. Does your company offer applicants a bonafide research position that is in line with the participant’s educational and professional experiences?", "other"),
    ("2. Does your company offer opportunities for collaboration and cultural exchange with American colleagues?", "other"),
    ("3. Does the applicants role exclude all of the following activities: business development, routine product testing, quality assurance, technical services, efficiency surveys or management studies, routine data collection & dissemination, routine monitoring & testing, strategic planning, program planning & evaluation, marketing of products & services, or market research?", "other"),
]
hca = [
    ("Standard application review requested / Expedited application review requested (additional fee)", "other"),
    ("Please indicate the party responsible for payment of the following fees associated with the processing of this application: [Host Company / Participant / Other] Administrative Fee SEVIS Fee Health Insurance Fee Pre & Post Program Health Insurance Fees (if applicable) J-2 Dependent (if applicable) Expedited Processing Fee (if applicable)", "self_funded_or_pay"),
    ("If the Host Company, or “Other”, is responsible for fees listed above, please provide the following for invoicing purposes. Bill to: Name: Title: Company Affiliation: E-Mail:", "other"),
    ("Participant Information First Name Last Name E-mail Address", "other"),
    ("Company Name", "other"),
    ("Parent Company", "other"),
    ("Website", "other"),
    ("Year Founded", "new_organisation"),
    ("Number of Full-time U.S. Employees", "staff_size"),
    ("If fewer than 25: Number of Part-time", "staff_size"),
    ("Number of Contractors", "staff_size"),
    ("EIN", "legal_status_ein"),
    ("Annual Revenue (USD) [0-3 million / 3-10m / 10 - 25m / 25+m]", "financials_revenue"),
    ("Do you have a valid workers’ compensation insurance policy? [Yes / No] Policy No. Start Date End Date Carrier", "insurance_workers_comp"),
    ("Will your workers’ compensation policy cover the participant? [Yes / No] If exempt, documentation of State Law Exemption must be provided.", "insurance_workers_comp"),
    ("Training/Internship Supervisor Salutation First Name Last Name Department Title Email Work Phone Fax Mobile Work Address 1 Work Address 2 City State Postal Code", "supervisor"),
    ("Host Company Representative Salutation First Name Last Name Department Title Email Work Phone Fax Mobile Work Address 1 Work Address 2 City State Postal Code", "other"),
    ("Is an attorney representing the Host Company in this application? [Yes / No] Attorney Name Firm Name Email Phone Fax Address 1 Address 2 City State Postal Code", "other"),
    ("Training/Internship Location Address 1 Address 2 City State Postal Code", "other"),
    ("No. of FT Employees at Program Site", "staff_size"),
    ("No. of Employees in Participant’s Department", "staff_size"),
    ("No. of J-1 Participants on site during this program", "staff_size"),
    ("Nearest Airport", "other"),
    ("Training/Internship Position Details Title Start Date MM-DD-YYYY End Date MM-DD-YYYY", "other"),
    ("Host Company conducted an interview with the participant and documented it? [Yes / No]", "other"),
    ("Interview was conducted by Name Date MM-DD-YYYY Method of interview [In person / Videoconference / Telephone]", "other"),
    ("Summary of interview conducted evaluating the participant’s ability to undergo training in the United States.", "other"),
    ("Motivation for participating in the J-1 Exchange Visitor Program and supporting cross-cultural exchanges.", "other"),
    ("How was the participant recruited?", "other"),
    ("Referred to Cultural Vistas by [Host Company / Attorney / Partner / Other:]", "other"),
    ("Compensation and Benefits Party Responsible", "self_funded_or_pay"),
    ("Est. Hours/week (Min. 32)", "other"),
    ("Compensation Amount per Hour", "self_funded_or_pay"),
    ("Compensation Type [Wage / Stipend / Other:]", "self_funded_or_pay"),
    ("Payment Schedule", "self_funded_or_pay"),
    ("Other Compensation", "self_funded_or_pay"),
    ("Est. Overtime Hrs/Wk; Hourly Overtime Wage", "self_funded_or_pay"),
    ("Payroll Deductions for housing, visa fees, etc. Explanation", "self_funded_or_pay"),
    ("Company Contribution to Participant’s Travel Expenses Portion of Expenses Provided", "self_funded_or_pay"),
    ("Description of benefits provided by the company at no cost to the participant and monthly value of each.", "self_funded_or_pay"),
    ("Do you advise purchasing an automobile? [Yes / No]", "other"),
    ("Transportation available [company provided / walk / public / other]", "other"),
    ("Cost of Living These estimated expenses will be provided to the participant so that they can financially prepare for living in the area surrounding their internship location. Est. monthly cost of [Rent / Transportation / Food]", "other"),
    ("Housing Assistance Provided [No / Yes] If yes, please provide a description below.", "residential_or_home_office"),
    ("Phase _ of _ Name of Phase Start Date MM-DD-YYYY End Date MM-DD-YYYY", "other"),
    ("Describe the role of the intern or trainee within the host company for this phase.", "other"),
    ("Describe the goals and objectives for the participant during this phase. What is expected the participant will achieve upon completion?", "other"),
    ("New knowledge, skills, or techniques the participant will acquire during this phase.", "other"),
    ("Detailed list of activities and tasks the participant will partake in during this phase. Include daily responsibilities, how they will be trained (job shadowing, classroom –style, lecture, tutorials, etc.) and by whom, and a time line outlining which business areas they will be exposed to.", "other"),
    ("Who provides continuous on-site supervision and mentoring? Why was this person chosen? Describe their qualifications – including years of experience in the field and with the host company – for supervising the intern during this phase.", "supervisor"),
    ("How will the participant’s acquisition of skills be evaluated during this phase? How often?", "supervisor"),
    ("How will you expose the intern or trainee to American culture? Please include activities such as office events, cultural outings, community engagement, holiday celebrations, and any other activities you will inform them of, or invite them to.", "other"),
    ("I affirm that this application and Training/Internship Placement Plan truly reflect the content of the internship or training offer made to the exchange visitor participant.", "other"),
    ("I understand that Cultural Vistas, not the company I represent, is the legal sponsor of the program and of this exchange visitor.", "other"),
    ("I certify that sufficient physical plant, equipment and trained personnel will be dedicated to providing the specified program.", "staff_size"),
    ("I certify the program is not designed to recruit and train aliens for employment in the United States.", "other"),
    ("I certify the exchange visitor will not displace full-time, part-time, temporary or permanent American workers or serve to fill a labor need. The position my company offers exists solely to assist the participant in achieving the objectives in the training plan.", "other"),
    ("I understand the host company I represent is responsible for abiding by all applicable federal, state, and local labor and wage laws including requirements for Workers Compensation Insurance. Failure to do so may result in cancellation of this program by Cultural Vistas.", "insurance_workers_comp"),
    ("I agree to notify Cultural Vistas of any change in the information provided herein including location, content, length, wages, or supervisor. Changes must be submitted for approval in advance. Any case of dismissal or resignation by a participant must be reported immediately and will result in cancellation of the program requiring exit from the United States within 10 days.", "supervisor"),
    ("The organization I represent will not encourage or assist the exchange visitor participant to stay in the United States beyond the period permitted by the DS-2019 nor will we assist the participant with changing his or her visa status while under Cultural Vistas sponsorship.", "other"),
    ("I agree to respond to any requests by Cultural Vistas concerning my organization’s participants in a timely manner and to complete any paperwork, including mid-term and final evaluations. Further, I agree to ensure my participants submit all required information and forms to Cultural Vistas including notice of arrival and address updates.", "supervisor"),
    ("I understand that Cultural Vistas has the right to withdraw sponsorship from any exchange visitor participant whose host company does not comply with any and all program rules and regulations or any participant who violates program rules and regulations.", "other"),
    ("I understand the U.S. consulate or embassy will make the final determination whether to issue the J-1 Exchange Visitor visa.", "other"),
    ("I understand that Cultural Vistas and partners undertake a variety of activities to adequately prepare participants for their program abroad, ... Cultural Vistas and its partner organizations cannot: [Guarantee the safety of participants ... / Prevent participants from engaging in illegal, dangerous or unwise activities / ... / Bear liability for any financial obligation that the participant may incur due to lack of adequate insurance coverage outside of any program-provided insurance / ...]", "other"),
    ("The Parties [person or entity named in this application] agree that arbitration is the required and exclusive forum for the resolution of any and all disputes between them.", "other"),
    ("I hereby attest that I have read and understood the Conditions of Participation and Liability Information listed above, and I accept them as binding for the duration of the program. I acknowledge and accept the limitations to the liability of the administering organization as listed above. I hereby release Cultural Vistas, Inc., its officers, directors, agents, partners, representatives, successors, and assignees from any claims and causes of action, heretofore or hereafter arising, known or unknown, by reason of violence or natural disasters affecting me or my property while participating in this program.", "other"),
    ("I attest that I have read and understand the information given above and certify that all statements made by me in this application are true and correct. First Name Signature Last Name Date", "other"),
]
tn = [
    ("Do you have a candidate in mind? [Yes, evaluate them / Not yet, check the position]", "other"),
    ("About the position: Describe what this person will actually do.", "other"),
    ("Duties summary", "other"),
    ("Position title", "other"),
    ("Primary purpose [Conduct research / Share specialized expertise / Receive hands-on training]", "other"),
    ("Program length * [0-6 months / 6-12 months / 12-18 months / 18+ months]", "other"),
    ("Permanent or senior leadership/management role (e.g., managing director) [checkbox]", "other"),
    ("Involves patient care or contact [checkbox]", "other"),
    ("I understand the J-1 is a temporary cultural-exchange visa and the participant intends to return home at the end of the program. [checkbox]", "other"),
    ("Hours per week", "other"),
    ("Percent on-site (At least 60% on-site is expected.)", "residential_or_home_office"),
    ("About the candidate: Paste the candidate's resume text, or upload a PDF", "other"),
    ("Full name", "other"),
    ("Country of citizenship *", "other"),
    ("Currently in the US? [Yes, on an F-1 / Yes, on a J-1 / Yes, on another visa type (H-1B, O-1, TN, L-1, and so on)]; US citizen or permanent resident [checkbox]", "other"),
    ("Highest degree * [Associate's / Bachelor's / Master's / Doctorate / PhD]; Where was that degree earned?; Field of study; Graduation date; Still enrolled in that degree at an institution outside the US [checkbox]; Plans to pursue a US degree during the J-1 program [checkbox]", "other"),
    ("Experience in the field [years / months]; Of that, time spent working in the US or remotely for a US-based company [years / months]", "other"),
    ("Has prior J-1 history [checkbox]; Which J-1 category was it?; When did that program end?; It ran longer than six months [checkbox]", "other"),
]
vq = []
vq += block(S, ALL, "host application form (Host Organization Portal Access Request, preliminary application)", U_JF, R, T_JF, jf)
vq += block(S, "research scholar", "host qualification checklist (Research Scholar Qualification Guide)", U_RSQ, "PDF created 2024-06-26", T_RSQ, rsq)
vq += block(S, "intern; trainee", "host application form (Train USA Host Company Application, incl. training plan and host attestations)", U_HCA, "2016-03-20 (silo.tips upload date of the PDF)", T_HCA, hca)
vq += block(S, "research scholar; short-term scholar; specialist; intern; trainee", "eligibility screening tool for employers (Talent Navigator, Cultural Vistas partner)", U_TN, R, T_TN, tn)

vd = [
    [S, "Host Organization Portal Access Request (Jotform preliminary host application)", U_JF, R, "raw/forms/cultural-vistas/jotform-233024896718060.html", "Current gateway to CV's host application portal. Form logic: returning hosts (hosted in past 3 years = Yes) skip to participant info; the page with 'Annual Revenue' and 'Number of Full-Time Employees' is hidden when 'Intern/Trainee' or 'Unsure' is chosen (shown for Scholar/Professor/Specialist or Both). Eligibility page (1 year in operation, 5 FT staff at worksite, ineligible list incl. residential facilities/home offices) is shown to all new hosts regardless of category. Not submitted."],
    [S, "Host Company Eligibility Requirements (current)", U_EL, "PDF created 2026-10-30", "raw/forms/cultural-vistas/host-company-eligibility-requirements.pdf", "Linked from the Jotform. Intern/Trainee: 1 year in operation, min 5 FT staff, ratio caps, residential facilities/home offices ineligible, site visit if <25 employees and <$3M. Scholar/Specialist: no staff/age/site-type minimums listed."],
    [S, "Host Company Eligibility Requirements (2023 version, Wayback 2024-08-12)", "https://web.archive.org/web/20240812111005/https://culturalvistas-public.s3.amazonaws.com/gtdp/business-development/Host+Company+Eligibility+Requirements.pdf", "PDF created 2023-09-22", "raw/forms/cultural-vistas/host-company-eligibility-requirements-wb20240812.pdf", "Earlier version; differs from 2026 mainly in that Scholar/Specialist hosts had to 'identify supervisor of participant that is located at the participant’s site of activity' (dropped in 2026)."],
    [S, "J-1 Research Scholar Qualification Guide (CV)", U_RSQ, "PDF created 2024-06-26", "raw/forms/cultural-vistas/research-scholar-qualification-guide.pdf", "Three yes/no host questions; requires US physical location and 60% in-person work."],
    [S, "Train USA - Host Company Application (2016, third-party mirror)", U_HCA, "2016-03-20 (mirror upload date)", "raw/forms/cultural-vistas/silo-train-usa-hca.html", "Old CV Intern/Trainee host application (8 pages incl. training plan and host obligations). Text taken from silo.tips page text layer; original PDF not downloaded (silo.tips download requires a POST queue) and no culturalvistas.org original found (Wayback CDX for culturalvistas.org timed out repeatedly). Likely superseded by the online portal."],
    [S, "HCA Request (Formsite, old)", "https://fs2.formsite.com/AIPT10400/form110/index.html", R, "raw/forms/cultural-vistas/formsite-hca-request.html", "Retired: says 'This form has been moved' and links to the Jotform above. Only question: 'Has your company hosted a participant with us in the past 3 years?'"],
    [S, "Talent Navigator employer evaluation form", U_TN, R, "raw/forms/cultural-vistas/tn-assessments_evaluate_.html", "Cultural Vistas partner tool; employer-side position/candidate fields. Results page and 'send packet to sponsor' step need an account (not created). Tool notes 'not for hospitality programs'. Survey questions on the page not tabulated."],
    [S, "Talent Navigator FAQ", "https://talentnavigator.app/faq/", R, "raw/forms/cultural-vistas/tn-faq_.html", "Says companies of any size incl. start-ups and nonprofits can host depending on category."],
    [S, "Intern + Trainee Application Checklist (participant)", "https://culturalvistas-public.s3.amazonaws.com/gtdp/visa-operations/Cultural+Vistas+Intern+%2B+Trainee+Application+Checklist+SF.pdf", "PDF created 2023-05-31, modified 2024-10-03", "raw/forms/cultural-vistas/intern-trainee-application-checklist-sf.pdf", "Participant documents only; no host questions."],
    [S, "Full host company application (online portal, CARL extranet / application system)", "https://carl.culturalvistas.org/CARL/extranet/login.php", "", "", "BEHIND LOGIN. Access granted only after submitting the Jotform. Not accessed. carl.culturalvistas.org timed out from here."],
    [S, "hostcompanies.culturalvistas.org lead form", "https://hostcompanies.culturalvistas.org/", R, "raw/forms/cultural-vistas/hostcompanies.html", "Unbounce lead form: First Name, Last Name, Organization, Email only. Not tabulated (marketing contact form)."],
    [S, "Host agreement / MOU (current)", "", "", "", "NOT FOUND publicly; current host obligations presumably signed inside the portal. 2016 HCA attestations are the closest public text."],
    [S, "Site visit checklist", "", "", "", "NOT FOUND. Eligibility PDF states site-visit trigger only."],
    [S, "Research scholar/specialist plan template (CV's own)", "", "", "", "NOT FOUND publicly. Searched Exa (research plan, professional exchange plan, host form), CV S3 bucket listing via Wayback CDX, culturalvistas.org pages."],
    [S, "Host handbook", "", "", "", "NOT FOUND (only participant handbook CV-Participant-Handbook_fin.pdf exists publicly; already in marketing scans)."],
    [S, "CV J-1 Specialist deck (Global Talent Development Programs)", "https://culturalvistas.org/wp-content/uploads/2024/02/CV-J-1-Specialist.pdf", "PDF created 2024-02-27", "raw/forms/cultural-vistas/cv-j-1-specialist.pdf", "Marketing deck; found via Wayback CDX of culturalvistas.org/wp-content/uploads. Page 12 lists host eligibility (physical US location, resources). Rules only."],
    [S, "Fact Sheet - J-1 Visa Intern + Trainee Exchange Programs", "https://culturalvistas.org/wp-content/uploads/imported-files/Fact-Sheet-J-1-Visa-Intern-Trainee-Exchange-Programs.pdf", "PDF created 2017-09-25", "raw/forms/cultural-vistas/fact-sheet-j1-intern-trainee.pdf", "Policy fact sheet; no host questions."],
    [S, "Host-Organization-Handout.pdf (Muskie Fellowship)", "https://culturalvistas.org/wp-content/uploads/2023/11/Host-Organization-Handout.pdf", "PDF created 2021-09-13", "raw/forms/cultural-vistas/host-organization-handout.pdf", "Not a CV J-1 sponsorship document: Muskie fellows are sponsored by IIE; CV places them (paid or unpaid). Not tabulated."],
    [S, "researcherusa.com HostCompanyEligibilityRequirements.pdf", "https://www.researcherusa.com/wp-content/uploads/2024/08/HostCompanyEligibilityRequirements.pdf", "", "", "Skipped per instructions (American Immigration Council, handled by another agent). Same title as CV's PDF; worth checking whether it is a copy."],
]

# ---------------------------------------------------------------- Stage-Global
S = "Stage-Global"
U_SE = "https://www.stage-global.com/partner/employers/applications/"
T_SE = "text/forms/stage-global/employers-applications-page.txt"
sg_form = [
    ("Organization Name *", "other"),
    ("Organization Website *", "other"),
    ("Address", "other"),
    ("City", "other"),
    ("Zip code", "other"),
    ("State", "other"),
    ("Country", "other"),
    ("Name contact person *", "other"),
    ("Email contact person *", "other"),
    ("Phone Number", "other"),
    ("Program of interest [J-1 Intern / J-1 Trainee / J-1 Research Scholar / J-1 Specialist / J-1 Short Term Scholar / International Intern Programs]", "other"),
]
sg_docs_it = [
    ("Worker’s Compensation certificate (or proof of exemption if state regulations apply)", "insurance_workers_comp"),
    ("Host Organization agreement (provided by Stage-Global)", "other"),
    ("Trainingplan DS-7002 form (provided by Stage-Global)", "other"),
]
sg_docs_rs = [
    ("Offer support letter (template provided by Stage-Global): must describe position title, duties with research component, workspace/facilities, start/end dates, salary or funding, and supervision.", "self_funded_or_pay"),
    ("Host organization agreement (provided by Stage-Global)", "other"),
    ("Additional documents as requested per case: prior visa/status documentation (if applicable), transcripts or diplomas (if requested), proof of funds and any host organization support letters.", "self_funded_or_pay"),
]
sg_docs_sp = [
    ("Offer support letter (template provided by Stage-Global): must describe position title, specialist activities, program duration, salary or funding, and supervision.", "self_funded_or_pay"),
    ("Host organization agreement (provided by Stage-Global)", "other"),
]
sg_docs_sts = [
    ("Offer support letter (template provided by Stage-Global): must describe role, planned activities, program duration, salary or funding, and supervision arrangements.", "self_funded_or_pay"),
    ("Host organization agreement.", "other"),
]
sq = []
sq += block(S, "intern; trainee; research scholar; specialist; short-term scholar", "host inquiry form", U_SE, R, T_SE, sg_form)
sq += block(S, "intern; trainee", "host document requirements (employer page)", U_SE, R, T_SE, sg_docs_it)
sq += block(S, "research scholar", "host document requirements (employer page)", U_SE, R, T_SE, sg_docs_rs)
sq += block(S, "specialist", "host document requirements (employer page)", U_SE, R, T_SE, sg_docs_sp)
sq += block(S, "short-term scholar", "host document requirements (employer page)", U_SE, R, T_SE, sg_docs_sts)

sd = [
    [S, "Host inquiry form + 'Host Organization Qualifications' (employers page)", U_SE, R, "raw/forms/stage-global/employers-applications.html", "Same content at /partner/employers/ (already in marketing scan 08-employers.md). Inquiry form asks contact details and program only; the qualification lists are the only published host rules. Not submitted."],
    [S, "Old Stage-USA host page 'Companies' (Exa cached copy)", "https://www.stage-usa.com/become-a-j-1-host-organization", R, "raw/forms/stage-global/exa-contents-stage-usa-old.json", "Live URL now redirects to stage-global.com/partner/employers/. Cached text has older 'Host Company Requirements' incl. stipend guidance ($500-$1000/month for interns up to 6 months)."],
    [S, "Host organization agreement", "", "", "", "NOT PUBLIC: 'provided by Stage-Global' after the intake call. Searched Exa (agreement, terms, pdf on stage-global.com/stage-usa.com), stage-usa.com/userfiles, Wayback CDX (repeated 504/timeouts)."],
    [S, "Offer support letter template (Research Scholar / Specialist / Short-Term Scholar)", "", "", "", "NOT PUBLIC: 'template provided by Stage-Global'. Contents required are listed on the employers page (tabulated as host document requirements)."],
    [S, "DS-7002 (Stage-Global version)", "", "", "", "NOT PUBLIC: 'provided by Stage-Global'."],
    [S, "Site visit checklist", "", "", "", "NOT FOUND. Only the trigger (<25 FT employees on site or <$3M revenue) is published."],
    [S, "Host portal / handbook", "", "", "", "NOT FOUND. Participant application pages (/program/*/applications/) ask the participant for host name/address/website only; participant terms (stage-global.com/program/usa-traineeship/terms/) contain no host obligations."],
]

write("cenet", cq, cd)
write("cultural-vistas", vq, vd)
write("stage-global", sq, sd)
print(len(cq), len(vq), len(sq))
