# Builds parts/{aic,ciee,iie,irex}.questions.csv and .documents.csv for the four-sponsor vetting pass.
# usage (from vetting/): python3 -I scripts/s4_build_parts.py <vetting_dir>
import csv, os, sys

base = sys.argv[1]
R = "retrieved 2026-12-06"
QH = ["sponsor", "category", "document_type", "question_verbatim", "trait", "source_url", "document_date_or_retrieved_date", "local_text_file"]
DH = ["sponsor", "document", "URL", "date", "local_file", "notes"]


def write(slug, qrows, drows):
    with open(os.path.join(base, "parts", f"{slug}.questions.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(QH); w.writerows(qrows)
    with open(os.path.join(base, "parts", f"{slug}.documents.csv"), "w", newline="") as f:
        w = csv.writer(f); w.writerow(DH); w.writerows(drows)
    print(slug, len(qrows), "questions", len(drows), "documents")


def block(sponsor, cat, dtype, url, date, txt, items):
    return [[sponsor, cat, dtype, q, t, url, date, txt] for q, t in items]

# ---------------------------------------------------------------- AIC
AIC = "American Immigration Council"
WB_HOSTINFO = "https://web.archive.org/web/20210814102915id_/https://www.americanimmigrationcouncil.org/sites/default/files/cultural_exchange/Whats%20in%20the%20Host%20Organization%20Information%20file.pdf"
WB_HANDBOOK = "https://web.archive.org/web/20250124003746id_/https://www.americanimmigrationcouncil.org/sites/default/files/handbook_host.pdf"
WB_BUDGET = "https://web.archive.org/web/20230529092929id_/https://www.americanimmigrationcouncil.org/sites/default/files/financial_budget_form_2023.pdf"
WB_USMX = "https://web.archive.org/web/20210425175012id_/https://exchange.americanimmigrationcouncil.org/sites/default/files/exchange_usmx_draft_internship_placement_plan.pdf"
CHECK = "https://www.americanimmigrationcouncil.org/application-checklist/"
HANOVER = "https://immcouncil.hanovercrm.com/registrations/new?employer_type_id=1&type=e"
RUSA = "https://www.researcherusa.com/wp-content/uploads/2024/08/HostCompanyEligibilityRequirements.pdf"
CV = "Cultural Vistas GTDP (published on ResearcherUSA.com, joint site of Cultural Vistas, AIC, CIEE, IIE)"

aq = []
aq += block(AIC, "intern; trainee", "portal help (screenshots of host organization information form, FluidReview)", WB_HOSTINFO,
            "2015-04-28 (PDF creation date)", "text/forms/aic/Whats_in_the_Host_Organization_Information_file.txt", [
    ("Name of Organization", "other"),
    ("Department [annotation: Department where the J-1 will be assigned.]", "other"),
    ("Host Site Address [This is the address where the J-1 trainee or intern will complete the training with the on-site supervisor.]", "residential_or_home_office"),
    ("Host Site Phone Number", "other"),
    ("Exact number of full-time, permanent U.S. resident employees at site of activity. (Must be able to document at least six)", "staff_size"),
    ("Supervisor primarily responsible for the J-1 trainee/intern's program at the host site [First Name; Last Name; Job Title; Telephone; Email]", "supervisor"),
    ("Host organization employee responsible for overseeing I-9 employment and payment issues for the J-1 trainee/intern's program [First Name; Last Name; Job Title; Telephone; Email]", "self_funded_or_pay"),
    ("Website", "other"),
    ("What type of entity is your host organization? [Business; Non-profit; Government; Academic Institution; Other]", "legal_status_ein"),
    ("Host organization's principal business activities", "other"),
    ("Was your organization incorporated before 1934? [Yes; No]", "new_organisation"),
    ("Gross Annual Revenues", "financials_revenue"),
    ("Total number of current active J-1 trainee/interns [The total number of J-1 participants cannot exceed 10% of the total number of full time employees.]", "staff_size"),
    ("Is the host organization's headquarters or principal business address different from the site of activity listed above? [Yes; No]", "residential_or_home_office"),
    ("Requested Program Start Date:", "other"),
    ("Requested Program End Date:", "other"),
    ("1. Career Field of the Training: [Public Administration and Law; Information Media and Communication; Management, Business, Commerce and Finance; Sciences, Engineering, Architecture, Mathematics and Industrial Occupations; Social Sciences, Library Science, Non-clinical Counseling and Social Services; Arts and Culture; Tourism]", "other"),
    ("2. Please provide background information on the host company. Include an explanation of its organizational history.", "new_organisation"),
    ("3. Please state the overall objectives of this Training Plan.", "other"),
    ("4. Why is this company offering this training opportunity?", "other"),
    ("5. How do the assignments, rotations, focus, and emphasis of this Training Plan differ from the regular assignments and work roles given to regular your permanent staff?", "other"),
    ("6. Please explain your understanding of the exchange visitor's career goals and how this Training Plan will advance those goals.", "other"),
    ("7. How does the Training Plan build on training the participant has previously mastered?", "other"),
    ("8. How will your exchange visitor be able to share their home culture during the program?", "other"),
    ("How did your organization hear about the American Immigration Council's J-1 visa program?", "other"),
    ("The company agrees to provide the training described in the American Immigration Council approved Training Plan for the full period specified. The company will provide the activities and assignments, appropriate facilities and equipment and guidance of qualified personnel to facilitate the achievement of the training objectives by the trainee/intern.", "supervisor"),
    ("The company agrees to provide financial support as specified on the Trainee/intern Financial Support and Budget page.", "self_funded_or_pay"),
    ("The company agrees to notify the American Immigration Council within 3 business days if deviating from the approved Training Plan.", "other"),
    ("The company has a Workers' Compensation Insurance policy, and will enroll the trainee or intern in such policy when possible.", "insurance_workers_comp"),
    ("The company agrees to the general purpose and goals of the J-1 visa program: to bring to the United States qualified international trainees or interns for a period not to exceed 18 months to provide appropriate training in American business practices and methods and to promote the general interest of international exchange. The company agrees that representatives of the company may not in any way assist the trainee/intern to continue the stay in the United States after the expiration of the J-1 visa status without first leaving the country.", "other"),
    ("The company understands that the trainee/intern is not an ordinary employee. Should the company be unable or unwilling to complete the training program, or should the Training Plan be completed before the time period specified, the situation will be discussed with the American Immigration Council staff before any action is taken to terminate the trainee/intern's position at the company. The company understands that the American Immigration Council, not the company, is responsible for the trainee/intern's J-1 visa status in the United States.", "other"),
    ("The company attests to the accuracy of the information in this application. It is understood that the American Immigration Council reserves the right to deny or terminate sponsorship of the trainee/intern's J-1 visa status should information be found to be inaccurate or incomplete at any future point.", "other"),
    ("Does the host organization agree to allow the American Immigration Council to use your name for promotional purposes? Such purposes may include mention in the publication of the Exchange Visitor of the Month or Alumni of the Month interviews.", "other"),
    ("Name and contact information of the Officer or Director authorized by the host organization to sign this application to host a J-1 exchange visitor: [First Name; Last Name; Job Title; Telephone; Email]", "other"),
    ("By signing below, you attest that you are the authorized person of the host organization whose contact details are listed above, that you are applying to host a J-1 exchange visitor, and that you have reviewed and agree to follow the agreement made by completing this form.", "other"),
])
aq += block(AIC, "intern; trainee", "application checklist (web page listing host form fields)", CHECK, R, "text/forms/aic/web-application-checklist.txt", [
    ("IRS Employer Identification Number", "legal_status_ein"),
    ("Date of Incorporation (host must be in business more than 24 months)", "new_organisation"),
    ("Number of employees (minimum number of six full time permanent U.S. residents staff on site)", "staff_size"),
    ("Annual revenue", "financials_revenue"),
    ("Workers' Compensation Policy Carrier and Number", "insurance_workers_comp"),
    ("Signature of a representative agreeing to the terms of the exchange visitor program.", "other"),
    ("Information on financial support provided by all sources", "self_funded_or_pay"),
    ("A separate DS-7002 signature page is required for each site of activity and for each Direct Supervisor", "supervisor"),
    ("Host organization background information", "other"),
    ("Description of direct supervisor's qualifications", "supervisor"),
    ("On-going Exchange Declaration — Signature of the host organization representative and the J-1 intern/trainee", "other"),
])
aq += block(AIC, "intern; trainee", "financial support and budget form", WB_BUDGET, "2023 (file name; PDF created 2017-02-28)", "text/forms/aic/financial_budget_form_2023.txt", [
    ("Approximate total Gross Income provided by U.S. Company [***Total gross income for entire stay. 18 month training = calculate 78 weeks]", "self_funded_or_pay"),
    ("Financial support provided by U.S. government (if any) [Name of U.S. Government Agency]", "self_funded_or_pay"),
    ("Financial support provided by trainee/intern's government (if any)", "self_funded_or_pay"),
    ("All other financial support [Name of individual/organization providing support]", "self_funded_or_pay"),
    ("Exchange visitor's personal funds", "self_funded_or_pay"),
    ("Temporary housing upon arrival in U.S. (if any) [$ / Provided by U.S. host]", "residential_or_home_office"),
    ("Housing rent: monthly ___ x number of months ___ [$ / Provided by U.S. host]", "residential_or_home_office"),
    ("Utilities (gas, sewer, electric, wifi, etc.): monthly ___ x number of months ___ [$ / Provided by U.S. host]", "residential_or_home_office"),
    ("Food (minimum $75-$100 per week): monthly ___ x number of months ___ [$ / Provided by U.S. host]", "self_funded_or_pay"),
    ("Sickness & Accident Insurance: monthly ___ x number of months ___ [$ / Provided by U.S. host]", "insurance_workers_comp"),
    ("Remaining money [***Subtract total expected expenses from total net & personal financial support]", "self_funded_or_pay"),
])
aq += block(AIC, "intern", "draft placement plan template (U.S.-Mexico Internship Program)", WB_USMX, "2017 (earliest capture 2017-05-05)", "text/forms/aic/exchange_usmx_draft_internship_placement_plan.txt", [
    ("Site of Activity — Organization Name: / Address:", "residential_or_home_office"),
    ("Intern Hours per Week (must be a minimum of 32 hours):", "other"),
    ("Supervisor Details — Name: / Title: / Email: / Phone:", "supervisor"),
    ("Please describe the intern's role for this program:", "other"),
    ("Please list specific goals and objectives of this phase of the internship:", "other"),
    ("Who will provide daily supervision of the intern? This may be more than one person. Please include the name, title and qualifications of all professionals responsible for supervision.", "supervisor"),
    ("What plans are in place for the intern to participate in cultural activities in the United States?", "other"),
    ("What specific knowledge, skills or techniques will be learned?", "other"),
    ("How specifically will these knowledge, skills or techniques be taught? Include specific tasks and activities (e.g. classes, individual instruction, shadowing, journaling, preparing a presentation, etc.):", "other"),
    ("Explain how the intern's acquisition of new skills and competencies will be measured (please avoid \"performance reviews\"):", "other"),
])
aq += block(AIC, "all", "portal registration (Hanover CRM host company sign-up)", HANOVER, R, "text/forms/aic/hanover-registration-employer.txt", [
    ("Host Company name", "other"),
    ("EIN", "legal_status_ein"),
])
aq += block(CV, "intern; trainee", "host eligibility requirements sheet", RUSA, "2023-09-22 (PDF creation date)", "text/forms/aic/HostCompanyEligibilityRequirements.txt", [
    ("At the time of their program, what will the EV's educational level be?", "other"),
    ("Is the EV is coming to the US to gain exposure to US culture and receive hands-on training in US business practices in their chosen occupations field?", "other"),
    ("Is the EV coming to the US as an expert in their field and will be using their expertise at your organization?", "other"),
])

ad = [
    [AIC, "Host organization information form (FluidReview portal) — screenshot guide 'What's in the Host Organization Information file?'", WB_HOSTINFO, "2015-04-28", "raw/forms/aic/Whats_in_the_Host_Organization_Information_file.pdf", "Image-only PDF of the actual host form and Host Organization Agreement (16 checkbox attestations; about 7 legible). Text via tesseract OCR plus manual transcription of key fields. Old portal (aic-j1program.fluidreview.com); intern/trainee only. Current form is behind Hanover CRM login."],
    [AIC, "Exchange Visitor Host Site Handbook", WB_HANDBOOK, "2022-08-26 (PDF creation)", "raw/forms/aic/handbook_host.pdf", "Live copy at americanimmigrationcouncil.org/wp-content/uploads/2025/02/handbook_host.pdf returned 403 (Cloudflare). Rules, not questions. Covers intern/trainee and research scholar."],
    [AIC, "Host Site Handbook (older edition)", "https://web.archive.org/web/20210814102822id_/https://www.americanimmigrationcouncil.org/sites/default/files/cultural_exchange/Host_Site_Handbook.pdf", "2016-03-18 (PDF creation)", "raw/forms/aic/Host_Site_Handbook-2015.pdf", "Earlier version; same workers' comp rule; no extra host-eligibility rules."],
    [AIC, "Application Checklist (web page listing host organization information fields)", CHECK, R, "text/forms/aic/web-application-checklist.txt", "Already collected as marketing scan (raw/american-immigration-council-inc/07); copied to text/forms because it enumerates the host form fields."],
    [AIC, "Host Organization web page (host requirements, application steps, site visit, compensation)", "https://www.americanimmigrationcouncil.org/host-organization/", R, "text/forms/aic/web-host-organization.txt", "Already collected; copied for rules extraction."],
    [AIC, "Am I Eligible? web page (host organization requirements)", "https://www.americanimmigrationcouncil.org/am-i-eligible/", R, "text/forms/aic/web-am-i-eligible.txt", "Already collected; copied for rules extraction."],
    [AIC, "Financial Support and Budget Form", WB_BUDGET, "2023 (file name); PDF created 2017-02-28", "raw/forms/aic/financial_budget_form_2023.pdf", "Filled by host with visitor. Live URL 403. Older variant financial_support_and_budget_form_fluidreview.pdf (Wayback 2019) not downloaded."],
    [AIC, "U.S.-Mexico Internship Program Draft Placement Plan", WB_USMX, "2017-2021 captures", "raw/forms/aic/exchange_usmx_draft_internship_placement_plan.pdf", "AIC's own placement-plan template (intern)."],
    [AIC, "Writing a Dynamic Training Plan (guidance)", "https://web.archive.org/web/20210814102843id_/https://www.americanimmigrationcouncil.org/sites/default/files/cultural_exchange/dynamictrain_plan.pdf", "2013-02-20 (PDF creation)", "raw/forms/aic/dynamictrain_plan.pdf", "Guidance only; no host questions extracted."],
    [AIC, "DS-7002 sample (2015 file name; form edition 02-2018)", "https://web.archive.org/web/20210814102833id_/https://www.americanimmigrationcouncil.org/sites/default/files/cultural_exchange/DS7002%20sample%202015.pdf", "2018-02-01 (PDF creation)", "raw/forms/aic/DS7002_sample_2015.pdf", "Blank State Department DS-7002, not AIC-annotated; not extracted."],
    [AIC, "Introduction to the Online Application System (FluidReview slide deck)", "https://web.archive.org/web/20210421100507id_/https://exchange.americanimmigrationcouncil.org/sites/default/files/cultural_exchange/Introduction_to_the_Online_Application_System.pdf", "2014-01-18 (PDF creation)", "raw/forms/aic/Introduction_to_the_Online_Application_System.pdf", "Portal help; screenshots OCR'd. Shows task list (Host Organization Information must be signed by host representative). First Wayback capture was truncated; 2021 capture complete."],
    [AIC, "Hanover CRM host company registration page (current portal)", HANOVER, R, "raw/forms/aic/hanover-registration-employer.html", "Public sign-up asks only company name, EIN, contact. The actual host application is behind account creation; not registered (per instructions)."],
    [AIC, "SurveyMonkey Apply portal aic-j1program.smapply.io", "https://aic-j1program.smapply.io/acc/sr/", R, "", "404 on root, /acc/sr/, /prog/ and /prog/lst/. Portal retired; replaced by Hanover CRM."],
    [AIC, "Microsoft Forms form linked from AIC pages", "https://forms.office.com/Pages/ResponsePage.aspx?id=lbjcoVpHXU62nFvaI6ytJX1DclzVSMhBlwaiU_D2VlJUQ1RYU1lZUFYySE9YS1VBNERJVTNNSVpYOCQlQCN0PWcu", R, "raw/forms/aic/msforms.json", "Read via public runtimeForms JSON: it is a Refund Request Form (payor, visitor, reason). Not a vetting form; no rows."],
    [AIC, "S3 client-docs (exchange-program.s3.us-east-2.amazonaws.com/client-docs/)", "https://exchange-program.s3.us-east-2.amazonaws.com/client-docs/travel-validation-form.pdf", R, "", "Bucket returns NoSuchBucket; listing impossible. Wayback CDX for the bucket returned nothing."],
    [AIC, "Research scholar host application / appointment letter template", "", R, "", "Not found publicly. Handbook says research scholars use an appointment letter; host 'must submit comprehensive documentation detailing the proposed research program' via portal (login)."],
    [AIC, "Site visit checklist", "", R, "", "Not found. Host page describes a 30-minute visit with DS-7002 copy and facility tour; no checklist published."],
    [AIC, "Exchange Visitor Program Handbook 2015 (participant handbook)", "https://web.archive.org/web/20210814102713id_/https://www.americanimmigrationcouncil.org/sites/default/files/cultural_exchange/ExchangeVisitorProgramHandbook2015.pdf", "2016-08-10 (PDF creation)", "raw/forms/aic/ExchangeVisitorProgramHandbook2015.pdf", "Participant-facing; not extracted."],
    [AIC, "Envisage insurance 'Know Before You Go' sheet", "https://web.archive.org/web/20200920004309id_/https://exchange.americanimmigrationcouncil.org/sites/default/files/cultural-exchange_envisage_fluidreview.pdf", "June 2019", "raw/forms/aic/cultural-exchange_envisage_fluidreview.pdf", "Participant insurance info; not a vetting document."],
    [CV, "Eligibility Requirements for Host Companies (ResearcherUSA upload)", RUSA, "2023-09-22", "raw/forms/aic/HostCompanyEligibilityRequirements.pdf", "Cultural Vistas document, not AIC. Hosted on researcherusa.com (site run jointly by Cultural Vistas, AIC, CIEE, IIE). Also held by the cultural-vistas part (text/forms/cultural-vistas/host-company-eligibility-requirements.txt)."],
    ["ResearcherUSA.com (joint site)", "Other wp-content/uploads PDFs (2022-01188-1, BridgeUSA STEM factsheet, Early-Career-STEM-Research-Initiative, Exchange-Visitor-Program-Category-Requirements, STEM-FAQs-08, STEM-Host-Organization-Information, STEM-Letters-of-Intent, GTDP Research Scholar profiles)", "https://www.researcherusa.com/wp-content/uploads/2024/08/", R, "raw/forms/aic/", "Found via Wayback CDX prefix search. State Department/Federal Register material and a Cultural Vistas profile deck; no sponsor host questions. STEM-FAQs-08.pdf has no text layer (0 pages per file)."],
]
write("aic", aq, ad)

# ---------------------------------------------------------------- CIEE
C = "CIEE"
TC = "https://www.ciee.org/partner/employers/host-interns-and-trainees/j1-professional-exchange-terms-conditions"
INSTR = "https://www.ciee.org/sites/default/files/documents/2023-04/ciee-instructional-ds-7002.pdf"
GUIDE = "https://www.ciee.org/sites/default/files/documents/2025-01/ciee-training-plan-host-user-guide-aug-2024.pdf"
HOWTO = "https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/how-complete-training-plan-form-ds-7002"
cq = []
cq += block(C, "intern; trainee", "host agreement (terms & conditions host signs with training plan)", TC, R, "text/forms/ciee/web-j1-professional-exchange-terms-conditions.txt", [
    ("I have reviewed, understand, and will follow this Training/Internship Placement Plan (T/IPP).", "other"),
    ("I will contact the Sponsor at the earliest possible opportunity if I believe that the Trainee or Intern is not receiving the type of training delineated on this T/IPP.", "other"),
    ("I will actively support the Sponsor by adhering to all applicable regulatory provisions that govern this program (see 22 CFR Part 62).", "other"),
    ("The Trainee or Intern named in this T/IPP will not displace full-or part-time, seasonal or permanent American workers, or serve to fill a labor need.", "staff_size"),
    ("I will conduct the required periodic evaluations of the Trainee or Intern named in this T/IPP.", "supervisor"),
    ("I will notify the designated Sponsor contact at the earliest available opportunity regarding any concerns about, changes in, or deviations from this T/IPP.", "other"),
    ("I will notify the Sponsor in the event of an emergency involving the Trainee or Intern named in this T/IPP, as well as any information that I receive about the Trainee or Intern that might have an effect on that exchange visitor's health, safety, or welfare.", "other"),
    ("I will notify the Sponsor if I receive information regarding a serious problem or controversy involving the Trainee or Intern named in this T/IPP that could be expected to bring the Department of State, the Exchange Visitor Program, or the Sponsor's exchange visitor program into notoriety or disrepute.", "other"),
    ("I am participating in this Exchange Visitor Program in order to provide the Trainee or Intern named in this T/IPP with training or an internship as delineated in this T/IPP.", "other"),
    ("I certify that this training or internship meets all the requirements of the Fair Labor Standards Act, as amended (29 U.S.C. 201 et seq.). I also certify that training or internships in the field of agriculture meet all requirements of the Migrant and Seasonal Worker Protection Act, as amended (29 U.S.C. 1801 et seq.).", "self_funded_or_pay"),
    ("I declare and affirm under penalty of perjury that the statements and information made herein are true and correct to the best of my knowledge, information and belief. The law provides severe penalties for knowingly and willfully falsifying or concealing a material fact, or using any false document in the submission of this form.", "other"),
    ("I certify the Supervisor(s) listed are capable of and committed to providing the supervision and training outlined in the DS7002 Training/Internship Placement Plan for the named individual.", "supervisor"),
    ("I am an authorized employee of the listed organization with the authority to commit this organization to providing the training outlined in the DS7002 Training/Internship Placement Plan.", "other"),
])
cq += block(C, "intern; trainee", "training plan template (CIEE instructional DS-7002, Section 2 host fields)", INSTR, "03-2015 (form edition; PDF created 2015-09-18)", "text/forms/ciee/ciee-instructional-ds-7002.txt", [
    ("Organization Name / Address / Suite / City / State / ZIP Code / Website URL", "residential_or_home_office"),
    ("Employer ID Number (EIN)", "legal_status_ein"),
    ("Exchange Visitor Hours Per Week", "other"),
    ("Compensation — Stipend [Yes; No] If Yes, how much?", "self_funded_or_pay"),
    ("Non-Monetary Compensation Value", "self_funded_or_pay"),
    ("Workers' Compensation Policy [Yes; No] If so, Name of Carrier", "insurance_workers_comp"),
    ("Does your Workers' Compensation policy cover exchange Visitors? [Yes; No, exempt; No, but equivalent coverage]", "insurance_workers_comp"),
    ("Number of FT Employees Onsite at Location", "staff_size"),
    ("Annual Revenue [$0 to $3 Million; $3 Million to $10 Million; $10 Million to $25 Million; $25 Million or More]", "financials_revenue"),
    ("Main Program Supervisor/POC at Host Organization / Supervisor Contact Information / Title", "supervisor"),
])
cq += block(C, "intern; trainee", "portal help (CIEE Beacon host training plan guide; screenshots OCR'd)", GUIDE, "August 2024", "text/forms/ciee/ciee-training-plan-host-user-guide-aug-2024.txt", [
    ("How many hours per week of training will this participant receive? Hours *", "other"),
    ("Compensation * [Yes; No] (Participants on this program are not permitted to be paid as independent contractors through a 1099. Any compensation received by the participant must be paid through payroll with proper taxes withheld.)", "self_funded_or_pay"),
    ("Pay Amount / Pay Frequency [Weekly; Monthly]", "self_funded_or_pay"),
    ("Non-Monetary Compensation Provided? * [Yes; No] If YES to non-monetary compensation provided: Housing [$]", "residential_or_home_office"),
    ("Phase Name * / Training Field * / Phase Start Date * / Phase End Date *", "other"),
    ("Phase Supervisor (This person will describe phase details and electronically sign their name on the participant's U.S. Department of State Paperwork.) First Name *", "supervisor"),
    ("Description of trainee/intern's role for this phase *", "other"),
    ("Specific goals and objectives for this phase *", "other"),
    ("Who will provide daily supervision of the trainee/intern? What are their qualifications to teach the planned learning? *", "supervisor"),
    ("What plans are in place for the trainee/intern to participant in American cultural activities? *", "other"),
    ("What specific knowledge skills or techniques will be learned? *", "other"),
    ("How specifically, will these knowledge, skills or techniques be taught? Include specific tasks or Methodology of training *", "other"),
    ("How will trainee/intern's acquisition of new skills and competencies be measured? *", "other"),
    ("Additional phase remarks", "other"),
])
cq += block(C, "intern; trainee", "training plan instructions (web page, DS-7002 Section 2)", HOWTO, R, "text/forms/ciee/how-complete-ds7002.txt", [
    ("Hours per week [Interns and trainees are required to train for at least 32 hours per week.]", "other"),
    ("Employer ID number [Your organization must have an Employer ID number before hosting.]", "legal_status_ein"),
    ("Workers' compensation [The insurance provider name and policy number must be provided.]", "insurance_workers_comp"),
    ("Number of full-time staff members [Indicate the number of company-wide staff in the U.S.]", "staff_size"),
    ("Annual revenue [Indicate the company's annual revenue.]", "financials_revenue"),
])
cd = [
    [C, "J1 Professional Exchange Terms & Conditions (host certifications)", TC, R, "text/forms/ciee/web-j1-professional-exchange-terms-conditions.txt", "Already collected as scan 10; host attestations, intern/trainee. Copied to text/forms."],
    [C, "Instructional DS-7002 (CIEE-annotated sample)", INSTR, "03-2015 form edition", "raw/forms/ciee/ciee-instructional-ds-7002.pdf", "CIEE's own annotated version; intern/trainee."],
    [C, "CIEE Beacon Host Training Plan (DS7002) Overview", GUIDE, "August 2024", "raw/forms/ciee/ciee-training-plan-host-user-guide-aug-2024.pdf", "Portal help with screenshots (OCR'd). Same content as beacon_training_plan_user_guide-082024.pdf."],
    [C, "Host Beacon Training Plan Guide 8.2024 (duplicate)", "https://www.ciee.org/sites/default/files/documents/2024-10/beacon_training_plan_user_guide-082024.pdf", "August 2024", "raw/forms/ciee/beacon_training_plan_user_guide-082024.pdf", "Same text as the 2025-01 upload."],
    [C, "Evaluations - Host Instructions", "https://www.ciee.org/sites/default/files/documents/2025-09/evaluations-host-instructions-2.pdf", "2025-09-25 (PDF creation)", "raw/forms/ciee/evaluations-host-instructions-2.pdf", "Monitoring after approval; not vetting. Not extracted."],
    [C, "How To Complete A Training Plan (Form DS-7002) web page", HOWTO, R, "text/forms/ciee/how-complete-ds7002.txt", "Field instructions for host section."],
    [C, "Industry-Specific Guidelines (Training Plan)", "https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/industry-specific-guidelines-training-plan", R, "text/forms/ciee/industry-specific-guidelines.txt", "Rules by industry; intern/trainee."],
    [C, "Introduction to Hosting letter", "https://www.ciee.org/sites/default/files/documents/2023-04/ho_facing_intro_to_hosting_letter.pdf", "2018-10-02 (PDF creation)", "raw/forms/ciee/ho_facing_intro_to_hosting_letter.pdf", "Rules (workers' comp, site visit step)."],
    [C, "Dear Prospective Host Organization letter (Internship USA / Professional Career Training USA)", "https://www.ciee.org/sites/default/files/documents/2023-07/dearprospectivehostorganization_internandtrainee.pdf", "2016-07-29 (PDF creation)", "raw/forms/ciee/dearprospectivehostorganization_internandtrainee.pdf", "Rules (workers' comp)."],
    [C, "Host Organization Requirements; Site Visits; Legal Responsibilities; Host FAQ web pages", "https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/host-organization-requirements", R, "text/forms/ciee/web-host-organization-requirements.txt", "Already collected (scans 04, 05, 06, 09); copied for rules extraction (also web-site-visits.txt, web-legal-responsibilities.txt, web-host-faq.txt)."],
    [C, "Legacy Internship USA host pages (2019)", "https://web.archive.org/web/20190825222008id_/https://legacy.ciee.org/internship-usa/for-hosts/host-requirements/become-host/", "2019-08-25 capture", "raw/forms/ciee/legacy-become-host-2019.html", "Same requirements and site-visit thresholds as the current pages."],
    [C, "Host Organization Application (Research Scholar / Short-Term Scholar / Professor / Specialist)", "https://www.ciee.org/in-the-usa/research-training/researchers-scholars-professors-specialists/resources/application-and-other-downloads", R, "", "NOT PUBLIC: page says 'Contact us for a copy of the application that the host organization must complete.' Wayback CDX of ciee.org (pdf/doc, 5,214 files incl. legacy.ciee.org) has no scholar host application; probes of ciee.org/documents/host-organization-application returned 404."],
    [C, "CIEE Beacon host profile (portal)", "https://beacon.ciee.org/", R, "", "Behind login. Host training-plan guide says the Host Profile must be approved by CIEE before training plans open; profile fields not documented publicly."],
    [C, "Site visit checklist", "https://www.ciee.org/partner/employers/host-interns-and-trainees/resources/site-visits", R, "", "No checklist published; page says representative takes pictures of site and workspace and collects a business card (5-15 minutes)."],
    [C, "Placement Agreement Form, Work & Explore USA (Summer Work Travel)", "https://www.kcet.kz/company/media/CIEE_-_placement_agreement_form.pdf", "Updated 11-09-20", "raw/forms/ciee/CIEE_-_placement_agreement_form.pdf", "Out of scope (Summer Work Travel, hosted on an agent's site); not extracted."],
    [C, "electronic DS-7002 instructions for hosts (2015)", "https://www.ciee.org/sites/default/files/documents/2023-04/ciee_electronic_ds-7002_instructions_for_hosts.pdf", R, "", "Linked from host resources page but returns 404 live; Wayback copies exist (2024-06 capture). Superseded by Beacon guide; not fetched."],
]
write("ciee", cq, cd)

# ---------------------------------------------------------------- IIE
I = "IIE"
PEP = "https://law.pepperdine.edu/straus/content/j1-app-process-9-24.pdf"
REQ12 = "https://web.archive.org/web/20120917032905id_/http://www.iie.org/Programs/Study-America-Cultural-and-Professional-Exchange-Programs/~/media/Files/Programs/Cultural-and-Professional-Exchanges/RequestforSpronsorshipApplicationShortTermScholarProfessorResearchScholarSpecialistnew.ashx"
iq = []
iq += block(I, "research scholar", "host application form (IIE sponsorship request as reproduced by Pepperdine Straus Institute, Section A)", PEP, "2024-09-03 (signed date on form)", "text/forms/iie/j1-app-process-9-24.txt", [
    ("Location of exchange (\"Primary Site of Activity\") — Name of Host Institution / Street address", "residential_or_home_office"),
    ("Supervisor / Email / Phone Number", "supervisor"),
    ("1. Please provide a brief description of scholar's planned program activities and research at Pepperdine:", "other"),
    ("2. Please list the cultural activities that Pepperdine has arranged for the scholar to experience during the program. Examples might include holiday gatherings, trips to sporting events, volunteering events, or the opportunity for the scholar to make a presentation about their home country's culture in the community.", "other"),
    ("I hereby certify that the information provided above is true and accurate to the best of my knowledge. [Printed Name of Supervisor; Signature; Date]", "supervisor"),
    ("Letter of financial support from the scholar's home institution or employer confirming (1) duration and (2) amount of funding to be provided during this program", "self_funded_or_pay"),
    ("Copy of bank statement or bank letter confirming sufficient personal funds, if applicable.", "self_funded_or_pay"),
    ("Letter of invitation from Pepperdine", "other"),
])
iq += block(I, "short-term scholar; specialist; research scholar", "host application form (IIE 'Request for DS-2019/J-1 Non-Immigrant Status Sponsorship', archived)", REQ12, "2009-10-20 (PDF creation; captured 2012)", "text/forms/iie/IIE-RequestforSponsorship-STS-Prof-RS-Specialist-2012.txt", [
    ("Please check the appropriate category: [Short-Term Scholar; Specialist; *Professor/Research Scholar]", "other"),
    ("1. Organization Name:", "other"),
    ("2. Street Address: / City / State / Zip / Telephone / Fax", "residential_or_home_office"),
    ("Website:", "other"),
    ("Employer Identification # (EIN):", "legal_status_ein"),
    ("3. Exchange Visitor's Supervisor: / Signature / E-Mail", "supervisor"),
    ("1. Detailed description of duties and in what field:", "other"),
    ("2. Duration of Appointment: To begin / To Terminate", "other"),
    ("Host organization fund U.S. $ ___ per ___ (Amount) (Period week/month/year)", "self_funded_or_pay"),
    ("The Exchange Visitor's Government U.S. $ ___ per ___", "self_funded_or_pay"),
    ("Personal Funding U.S. $ ___ per ___ (Any personal funds being used should be documented with a copy of a current bank statement in English)", "self_funded_or_pay"),
    ("Health Insurance will be provided by host organization: [Yes; No]", "insurance_workers_comp"),
    ("If health insurance is being provided by host organization will dependents receive coverage? [Yes; No]", "insurance_workers_comp"),
    ("Appointee will be self-insured: [Yes; No]", "insurance_workers_comp"),
    ("Please provide the name of the insurance carrier providing health insurance coverage / Please sign to confirm that this coverage is in compliance with health insurance requirements described above", "insurance_workers_comp"),
    ("English language proficiency ... EVALUATION AND REPORT PREPARED BY: NAME / TITLE / SIGNATURE / DATE", "other"),
    ("Please describe the process/methods used for selecting the prospective exchange visitor above. 1) How Exchange visitor was selected and interviewed (in person/by phone)?", "other"),
    ("2) How will this exchange program promote mutual enrichment and further linkages between your organization and those of similar purposes abroad?", "other"),
    ("3) How this exchange program will enable the exchange visitor to better understand American culture and society and enhance American knowledge of foreign cultures and skills?", "other"),
])
idd = [
    [I, "Pepperdine Straus Institute Application for IIE Exchange Visitor Sponsorship (J-1 Research Scholar)", PEP, "2024-09-03", "raw/forms/iie/j1-app-process-9-24.pdf", "University host's version of IIE's request; Section A completed by host supervisor. Gives IIE funding rule ($2500/month; at least 50% from home institution/employer). Identical file also at law.pepperdine.edu/straus/content/j1-application-9-24.pdf (deleted duplicate)."],
    [I, "Pepperdine 'Application Instructions for J-1 Exchange Visitor Sponsorship' (IIE process)", "https://law.pepperdine.edu/straus/content/j1-app-process.pdf", "2021-09-29 (PDF creation)", "raw/forms/iie/j1-app-process.pdf", "Steps: IIE Sponsorship Request Form, host letter, Letter of Agreement sent to host, Terms of Appointment. Process only; host letter of agreement text not public."],
    [I, "IIE Request for DS-2019/J-1 Sponsorship (Short-Term Scholar/Professor/Research Scholar/Specialist)", REQ12, "2009-10-20", "raw/forms/iie/IIE-RequestforSponsorship-STS-Prof-RS-Specialist-2012.pdf", "Old IIE host form (Study America / Cultural and Professional Exchanges unit), found via Wayback CDX of iie.org PDFs. Includes host selection form and insurance page. May not reflect current requirements."],
    [I, "IIE Request for sponsorship 'SND' (school-name variant)", "https://web.archive.org/web/20120917032907id_/http://www.iie.org/Programs/Study-America-Cultural-and-Professional-Exchange-Programs/~/media/Files/Programs/Cultural-and-Professional-Exchanges/Request%20for%20sponsorship%20SND.ashx", "2010-01-13", "raw/forms/iie/IIE-Request-for-sponsorship-SND-2012.pdf", "Group/school variant of the same form; not extracted separately."],
    [I, "IIE Exchange Visitor Application Form (participant, archived)", "https://web.archive.org/web/20120917032903id_/http://www.iie.org/Programs/Study-America-Cultural-and-Professional-Exchange-Programs/~/media/Files/Programs/Cultural-and-Professional-Exchanges/ExchangeVisitorApplicationFormnew.ashx", "2009-06-10", "raw/forms/iie/IIE-ExchangeVisitorApplicationFormnew-2012.pdf", "Participant form; no host questions."],
    [I, "IIE Scholar Program Fact Sheet and Fees (Jan 25) + 2020, Jan-21, 2024 editions", "https://www.iie.org/wp-content/uploads/2024/12/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf", "2024-12-06", "raw/forms/iie/IIE-Scholar-Program-Fact-Sheet-Fees-Jan-25.pdf", "Host-facing; rules (no self-funding, $2500/month). Same funding text in 2020, Jan-21 and 2024 editions (Wayback)."],
    [I, "IIE Specialist Program Fact Sheet and Fees (Jan 25)", "https://www.iie.org/wp-content/uploads/2024/12/IIE-Specialist-Program-Fact-Sheet-Fees-Jan-25.pdf", "2024-12-06", "raw/forms/iie/IIE-Specialist-Program-Fact-Sheet-Fees-Jan-25.pdf", "Rules (no self-funding)."],
    [I, "IIE Trainee Program Fact Sheet and Fees 2024 (and 2022)", "https://www.iie.org/wp-content/uploads/2024/02/IIE-Trainee-Program-Fact-Sheet-and-Fees-2024.pdf", "2024-01-24", "raw/forms/iie/IIE-Trainee-Program-Fact-Sheet-and-Fees-2024.pdf", "Rules (5 FT staff guideline, site-visit threshold, $500 site-visit fee)."],
    [I, "IIE Student Intern Program Fact Sheet (Jan 25)", "https://www.iie.org/wp-content/uploads/2024/12/IIE-Student-Intern-Program-Fact-Sheet-Fees-Jan-25.pdf", "2024-12-06", "raw/forms/iie/IIE-Student-Intern-Program-Fact-Sheet-Fees-Jan-25.pdf", "College & university student intern category; outside the four target categories. Not extracted."],
    [I, "Exchange Visitor Handbook 2020 (and 2019 EVP Handbook)", "https://www.iie.org/wp-content/uploads/2023/01/Exchange-Visitor-Handbook-2020.pdf", "2019-04-11 (PDF creation)", "raw/forms/iie/Exchange-Visitor-Handbook-2020.pdf", "Participant handbook; no host questions or host-eligibility rules."],
    [I, "IIE online application portal (apply.iie.org)", "https://apply.iie.org/apply/", R, "raw/forms/iie/apply-iie-org.html", "Login/account required; host starts by emailing jvisasponsorship@iie.org. Not accessed."],
    [I, "Host Letter of Agreement; trainee DS-7002 guidance; site visit checklist", "", R, "", "Not found publicly (Exa searches on IIE request form / letter of agreement / site visit; Wayback CDX of iie.org PDFs, 8,803 entries)."],
]
write("iie", iq, idd)

# ---------------------------------------------------------------- IREX
X = "IREX"
APP = "https://www.irex.org/sites/default/files/pdf/irex-j1-exchange-visitor-application.pdf"
MSF = "https://forms.cloud.microsoft/r/P62icBAmiL"
xq = []
xq += block(X, "research scholar; short-term scholar", "host application form (J-1 Exchange Visitor Program Application, PDF)", APP, "2016-05-11 (PDF modification date)", "text/forms/irex/irex-j1-exchange-visitor-application.txt", [
    ("Host Organization Funding U.S.$ ___ per (month/year)", "self_funded_or_pay"),
    ("Exchange Visitor's Home Country Government U.S.$ ___ per (month/year)", "self_funded_or_pay"),
    ("Personal Funding U.S.$ ___ per (month/year)", "self_funded_or_pay"),
    ("Host Organization / Department / Street Address / City / State / Zip", "residential_or_home_office"),
    ("Host Organization Supervisor / Title / Telephone / E-mail", "supervisor"),
    ("Proposed Field of Research / Title of Research / Research Objectives", "other"),
    ("Exchange Visitor's program will begin on ___ and end on ___", "other"),
    ("Exchange Visitor Category [Research Scholar; Short-Term Scholar]", "other"),
    ("Medical insurance will be provided by the [Host Organization; Exchange Visitor]", "insurance_workers_comp"),
    ("Name of insurance carrier(s) providing coverage", "insurance_workers_comp"),
    ("I confirm that the prospective exchange visitor will carry out research objectives stated on Page 1 under my supervision", "supervisor"),
    ("I agree that the prospective exchange visitor is eligible for the J-1 scholar category selected on Page 3", "other"),
    ("I agree that the prospective exchange visitor's aforementioned insurance will comply with the stated J-1 visa requirements.", "insurance_workers_comp"),
    ("Letter of Support from the Host Organization (Using the template provided by IREX)", "other"),
])
xq += block(X, "all", "sponsorship interest form (Microsoft Forms, host branch)", MSF, R, "text/forms/irex/msforms-request.txt", [
    ("Which statement best describes your inquiry? [I represent a U.S. organization interested in hosting an international participant.; I am an attorney or advisor representing a U.S. host, participant, or client.; I represent a U.S. university, research institution, fellowship, or exchange program.; I am a prospective participant and a specific U.S. organization has expressed interest in hosting me.; I am a prospective participant, but I do not yet have a U.S. host organization.; I am looking for a job, internship, university admission, scholarship, or host placement.]", "other"),
    ("Organization or Institution", "other"),
    ("Organization Type [Company; Law firm; University; Research institution; Museum, library, or cultural institution; Nonprofit; Government agency; Fellowship program funder or implementer]", "legal_status_ein"),
    ("Job Role/Title", "other"),
    ("Industry/Field [Arts/culture; Biotech/bioscience; Business management and finance; Computer science, AI, and other tech fields; Health related fields; Higher education; Hospitality/tourism; International relations; Marketing, communications, media; Museum, library, cultural institution; Public administration and law; Other STEM field not listed above]", "other"),
    ("What type of guidance are you seeking? [Exploratory consultation on using the J-1 program at your organization; Sponsorship for a specific international visitor at your organization; Sponsorship for hosting a cohort of international exchange visitors]", "other"),
    ("Is a participant/candidate already identified? [Yes; No; Not sure]", "other"),
    ("Which J-1 category do you believe may fit your needs? [Intern; Trainee; Research Scholar; Short-Term Scholar; Professor; Specialist; University Student; Not Sure]", "other"),
    ("Proposed U.S. activity [Internship; Professional training or observation; Research collaboration; Consulting on research or on a field of specialized knowledge; Demonstrating specialized skills or training U.S. counterparts on the exchange visitor's specialized skills; Teaching/lecturing at a university or similar institution; University study]", "other"),
    ("Tell us more about your proposed U.S. role/activities and desired start date.", "other"),
    ("Would you like to schedule a consultation with a member of our visa sponsorship team? [Yes; No; Not yet]", "other"),
    ("How did you hear about IREX's J-1 sponsorship? [Email from IREX; Referral; Attorney/advisor; Web search; Existing IREX relationship; Event/webinar]", "other"),
])
xq += block(X, "all", "portal registration (Hanover CRM host sign-up, 'Expanded Application, 2021-2026')", "https://irex.hanovercrm.com/registrations/new?employer_type_id=1&type=e", R, "text/forms/irex/hanover-registration-employer.txt", [
    ("Host Organization (Expanded Application, 2021-2026) name", "other"),
    ("EIN", "legal_status_ein"),
])
xd = [
    [X, "J-1 Exchange Visitor Program Application (PDF)", APP, "2016-05-11", "raw/forms/irex/irex-j1-exchange-visitor-application.pdf", "Research Scholar / Short-Term Scholar; host supervisor signs Section H. The '?' help remarks are form widgets; pdftotext and pdfminer dump did not expose their text. Current applications go through IREX's Hanover portal, so this PDF may be superseded."],
    [X, "IREX J-1 Visa Sponsorship Interest Form (Microsoft Forms)", MSF, R, "raw/forms/irex/msforms-request.json", "Read from public runtimeForms JSON without submitting. Branches: host/attorney questions, then participant questions (participant ones not tabulated)."],
    [X, "Hanover CRM host registration (irex.hanovercrm.com)", "https://irex.hanovercrm.com/registrations/new?employer_type_id=1&type=e", R, "raw/forms/irex/hanover-registration-employer.html", "Public sign-up asks name, EIN, contact. Full host application behind login; not registered. Participant sign-up lists programs: Intern, Research Scholar & Professor, Short-term Scholar, Specialist, Trainee."],
    [X, "Application Process for Visiting Scholar Visa Sponsorship (web page)", "https://www.irex.org/program/application-process-visiting-scholar-visa-sponsorship", R, "text/forms/irex/web-application-process.txt", "Already collected (scan 02). Says IREX does not sponsor intern/trainee; newer pages (j-1-intern-trainee-sponsorship, Hanover program list) say it does. Treat the older statement as outdated."],
    [X, "J-1 Intern & Trainee Sponsorship (web page)", "https://www.irex.org/j-1-intern-trainee-sponsorship", R, "text/forms/irex/j-1-intern-trainee-sponsorship.txt", "Rules: in-person at least 3 days/week; ineligible roles."],
    [X, "Letter of Support template (host organization)", "", R, "", "Not found. Application checklist says 'Using the template provided by IREX'; Exa searches returned only university templates."],
    [X, "Host agreement / program contract", "", R, "", "Not public. Application-process page: host and visitor 'sign program contracts within IREX's application portal' (login)."],
    [X, "Site visit checklist", "", R, "", "Not found. Research scholar page says 'Site visits may be required at the application stage and/or during the program.'"],
    [X, "J-Check English test page for IREX scholars", "https://www.jchecktest.com/irex/", R, "raw/forms/irex/jchecktest-irex.html", "Participant-facing; confirms IREX application runs in Hanover. Not extracted."],
]
write("irex", xq, xd)
