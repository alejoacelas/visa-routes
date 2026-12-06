"""Usage: python3 -I parts_interexchange.py <vetting_dir>"""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
S = 'InterExchange (Career Training USA)'
R = 'retrieved 2026-12-06'
C = 'intern; trainee'
SM = 'https://www.surveymonkey.com/r/X77BC6W'
WC = 'https://iex-website2012.s3.amazonaws.com/files/career-training-usa/pdfs/ct-workers-comp.pdf'
HELP = 'https://www.interexchange.org/programs/career-training/host/resources/applying-j1-visa-sponsorship/'
HELPTXT = '../../../visa-options/sponsors/raw/interexchange-inc/09-applying-j1-visa-sponsorship.md'
Q = []
Q += doc_rows(S, C, 'host information request form (SurveyMonkey)', SM, R, 'text/forms/interexchange/application-form.txt', [
    ('* First Name', 'other'), ('* Last Name', 'other'), ('* Email', 'other'),
    ('* Company', 'other'), ('* Website', 'other'),
    ('* In which fields are you offering internships/training programs?', 'other'),
    ('* How did you hear about us? [Another InterExchange Program / Google Search / ChatGPT/AI Search / Another Host Organization / Embassy/State Department / Another Employee at Your Organization / Friend/Family/Past Participant / Overseas University / Lawyer / InterExchange Overseas Partner Office/Cooperator / YouTube / LinkedIn / Instagram / Facebook / TikTok / Another Website / Other]', 'other'),
    ('* Please provide more details about how you found InterExchange, such as the name of the website, contact name, keywords used, etc.', 'other'),
    ('* Please select one [I already have an international intern/trainee and only need to make J-1 Visa arrangements. / I do not have an intern/trainee. Please add me to your mailing list.]', 'other'),
])
Q += doc_rows(S, C, 'host portal help (Applying for J-1 visa sponsorship)', HELP, 'retrieved 2026-12-05 (marketing scan)', HELPTXT, [
    ('Company Basics: ... Do not revise this section unless there has been a change in address, phone number, DUNS #, FEIN #, or Annual Revenue for this specific location.', 'financials_revenue'),
    ('Company Basics: Please verify that your company information is accurate. The address provided must reflect the exact location where your participant will train.', 'residential_or_home_office'),
    ('Workers’ Compensation Insurance : Upload either a copy of your current Workers Compensation policy certificate, proof of exemption, or proof of equivalent coverage, if applicable. The policy must demonstrate coverage for the site of activity where the participant will be training.', 'insurance_workers_comp'),
    ('Business License: If you did not provide a Dun & Bradstreet (DUNS) Number in the Company Basics section, upload a copy of your business license or registration.', 'legal_status_ein'),
    ('Program Information: Select a Main Program Supervisor for the participant.', 'supervisor'),
    ('Host Agreement: This agreement must be signed before the Training Plan can be sent to the participant. ... it must be signed by an employee logged into their own individual InterExchange account.', 'other'),
    ('Select Phase Supervisor: Choose the individual providing day-to-day, on-site training for this specific phase. ... The phase supervisor must sign this phase from their own InterExchange account', 'supervisor'),
    ('Supervisor Qualifications: List the names and titles of everyone providing continuous (e.g., daily) supervision, including the primary phase supervisor and main program supervisor. Provide a brief description of their qualifying professional background', 'supervisor'),
    ('Cultural Activities: As a cultural exchange program, you are required to facilitate activities outside the training environment.', 'other'),
    ('Methodology of Training: Explain precisely how the participant will learn these skills. Provide specific tasks, activities, or timelines that demonstrate a plan for guided training rather than standalone work assignments.', 'other'),
    ('Phase Signatures: Each phase must be digitally signed by its designated phase supervisor via the “Sign Phase” button. Remember that the phase supervisor must be on-site at the training location and provide day-to-day training and supervision.', 'supervisor'),
])
Q += doc_rows(S, C, 'workers’ compensation guide (document requirements)', WC, R, 'text/forms/interexchange/ct-workers-comp.txt', [
    ('Certificates should include: Workers’ Compensation Policy Number; Policy Coverage Dates (Valid at the program start date); Company Name & Address (The exact training location MUST appear on the certificate or extension of information page - not in the certificate holder section)', 'insurance_workers_comp'),
    ('Self-Insured: Self-insured hosts must provide proof that their policy covers on-the-job injuries and the location and dates of the participant’s program.', 'insurance_workers_comp'),
    ('Exemption: If exempt from covering J-1 Interns/Trainees, a letter including a link to the state’s exemption rules will be accepted.', 'insurance_workers_comp'),
])
D = [
    [S, 'Career Training USA employer information request (SurveyMonkey X77BC6W, embedded on application-form page)', 'https://www.interexchange.org/programs/career-training/host/application-form/', R, 'raw/forms/interexchange/application-form.frames.json', 'First page read headless; later pages not reached without entering data. Not submitted.'],
    [S, 'Host portal (app.interexchange.org): Company Basics, Program Information, Host Agreement, DS-7002 phases', 'http://app.interexchange.org', '', '', 'BEHIND LOGIN. Host Agreement text not public. Portal steps documented in help page (already collected as marketing scan 09-applying-j1-visa-sponsorship.md).'],
    [S, 'Applying for J-1 visa sponsorship (host portal help)', HELP, 'retrieved 2026-12-05', HELPTXT, 'Portal help doc; tabulated.'],
    [S, 'Workers’ Compensation Guide', WC, R, 'raw/forms/interexchange/ct-workers-comp.pdf', 'Host-facing document requirements with sample certificates.'],
    [S, 'Housing Checklist', 'https://iex-website2012.s3.amazonaws.com/files/career-training-usa/pdfs/ct-housing-checklist.pdf', R, 'raw/forms/interexchange/ct-housing-checklist.pdf', 'Participant-facing; not tabulated.'],
    [S, 'Employment verification template', 'https://iex-website2012.s3.amazonaws.com/files/career-training-usa/pdfs/ct-employment-verification.pdf', R, 'raw/forms/interexchange/ct-employment-verification.pdf', 'Participant prior-employer letter; not tabulated.'],
    [S, 'Site visit checklist', '', '', '', 'NOT FOUND (site visit described on how-it-works page only). InterExchange sponsors Intern/Trainee only; no RS/STS/Specialist.'],
]
RULES = """
# InterExchange (Career Training USA) — host rules (intern; trainee)

Source for bullets unless noted: InterExchange, Host How It Works / host requirements pages (already collected marketing scans 03-how-it-works.md and 14-host-reqs.md), https://www.interexchange.org/programs/career-training/host/how-it-works/ and https://www.interexchange.org/programs/career-training/intern-trainee/resources/eligibility/host-reqs/, retrieved 2026-12-05.

- **Staff size:** "To host a J-1 intern or trainee, a company must have at least three full-time, onsite employees. Companies seeking to host more than one J-1 intern or trainee at the same time must maintain a minimum 5:1 ratio of full-time employees to J-1 participants"
- **Home-based businesses excluded:** "Provide a professional training program in an office-type setting, with no more than 20% clerical or basic work. Home-based businesses are not permitted"
- **Site visit:** "InterExchange is required by the State Department to perform a site visit of all host companies with fewer than 25 employees and less than $3 million in revenue." and "Consent to a site visit by InterExchange (for a one-time $250 fee) prior to program approval, if required"
- **Supervisor:** "Each Phase Supervisor listed on the Training Plan must be onsite for the duration of their assigned phase."; portal help: "the phase supervisor must be on-site at the training location and provide day-to-day training and supervision." (https://www.interexchange.org/programs/career-training/host/resources/applying-j1-visa-sponsorship/)
- **Unpaid / pay:** "Internship programs exceeding 6 months must be paid at least the state and local minimum wage. Shorter internship programs may be unpaid, but they must meet the U.S. Department of Labor’s Criteria for Unpaid Internships ... Trainee programs must be paid at least the state and local minimum wage regardless of program length." and "Paid participants should be paid on the same schedule as your full-time employees and paid via a W-2."
- **Remote:** "Training provided to interns and trainees must also be primarily in-person. Intern/Trainees may participate remotely no more than 40% of their program"
- **Workers' comp:** "J-1 Intern and Trainee Visa regulations require that ALL host organizations have a valid workers’ compensation policy or provide proof of exemption in accordance with the laws in the host organization’s U.S. state. NOTE: Many states require that unpaid interns must be covered by Workers’ Compensation Insurance." — Workers’ Compensation Guide, retrieved 2026-12-06, https://iex-website2012.s3.amazonaws.com/files/career-training-usa/pdfs/ct-workers-comp.pdf
- **Location on certificate:** "The exact training location MUST appear on the certificate or extension of information page - not in the certificate holder section" — same guide.
"""
write(V + '/parts', 'interexchange', Q, D, RULES)
