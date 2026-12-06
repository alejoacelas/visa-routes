"""Usage: python3 -I parts_misc.py <vetting_dir>
Writes parts for sponsors with little public host material: greenheart, spirit, cicd, alliance, others."""
import sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from partlib import doc_rows, write

V = sys.argv[1]
R = 'retrieved 2026-12-06'

# Greenheart
S = 'Greenheart Exchange'
GA = 'https://greenheartexchange.org/host/host-intern-trainee/apply'
Q = doc_rows(S, 'intern; trainee', 'host inquiry form (Gravity Forms)', GA, R, 'text/forms/greenheart/apply.txt', [
    ('Name [First / Last]', 'other'), ('Email*', 'other'), ('Business Name*', 'legal_status_ein'),
    ('Company Website:*', 'other'),
    ('Address [Street Address / Address Line 2 / City / State / Province / Region / ZIP / Postal Code / Country]', 'residential_or_home_office'),
    ('Telephone', 'other'),
    ('Have you identified a qualified participant you would like to hire? [Yes / No]', 'other'),
    ("What is the participant's country of origin?", 'other'),
    ('Do you work with an International Partner now? [Yes / No]', 'other'),
    ('Which organization?', 'other'),
])
D = [
    [S, 'Host an Intern or Trainee inquiry form', GA, R, 'raw/forms/greenheart/apply.html; raw/forms/greenheart/apply.frames.json', 'Lead form; read, not submitted.'],
    [S, 'Host application / host agreement / training plan / site-visit checklist', '', '', '', 'NOT FOUND publicly (wp-json media library of greenheartexchange.org lists no host forms; Exa found only Work and Travel host terms on docs.cci-exchange.com, out of scope).'],
]
RULES = """
# Greenheart Exchange — host rules (intern; trainee)

Source: Greenheart Exchange, Host an Intern or Trainee, https://greenheartexchange.org/host/host-intern-trainee/ (already collected in sources/sponsors/greenheart-host.md, retrieved 2026-12-05).

- **Staff size:** "Host organizations with fewer than 5 full-time permanent, onsite employees will not be considered as a placement"
- **Residential sites excluded:** "Training locations based in unsafe conditions, personal residences, warehouse environments, clinical settings, or requiring remote access will not be considered"
- **Supervisor:** "Must demonstrate sufficient qualified staff to provide constant supervision of the Intern or Trainee"
- **Payroll:** "For tax purposes, Interns and Trainees are required to be on regular payroll, must be paid as regular employees, and must complete Form W-4 at the start of their program."
"""
write(V + '/parts', 'greenheart', Q, D, RULES)

# Spirit
S = 'Spirit Cultural Exchange'
D = [
    [S, 'Host portal (application, agreement, DS-7002)', 'https://portal.spiritexchange.com/Login', '', '', 'BEHIND LOGIN; linked from https://www.spiritexchange.com/get-started-employers/get-started-host-intern-or-trainee/. No public host form; wp-json media lists no host documents.'],
    [S, 'J-1 Hospitality Terms and Conditions 2026-2027', 'https://img1.wsimg.com/blobby/go/408f3d62-4815-4f89-bce8-f6b9cac2f875/downloads/c04205c7-af90-4cb9-b354-cce9fd8396e9/J-1%20Hospitality%20Terms%20and%20Conditions%20-%20Spirit%20.pdf?ver=1786655790707', '2026-2027', '', 'Found via Exa; participant hospitality terms (out of scope); not downloaded.'],
]
RULES = """
# Spirit Cultural Exchange — host rules (intern; trainee)

Host application sits behind https://portal.spiritexchange.com/Login. Public statements (sources/sponsors/spirit-host.md, https://www.spiritexchange.com/hire-j1-visa/hire-j-1-visa-intern/, retrieved 2026-12-05):

- **Staff:** "Have sufficient resources, equipment and trained personnel available to provide continuous on-site supervision and mentoring by experienced and knowledgeable staff"
- **No fixed headcount:** "The number of candidates you hire should be based on your ability to offer a bona-fide training including regular supervision and support."
- **Unpaid:** "Interns and Trainees on a J-1 Visa are not by default exempt from minimum wage rules, including overtime. Unpaid internships outside of the hospitality sector may be permitted under certain circumstances"
"""
write(V + '/parts', 'spirit', [], D, RULES)

# CICD
S = 'CICD (Center for International Career Development; now Intrax)'
PI = 'https://ti.cicdgo.com/assets/pdf/J-1ProgramInformation.pdf'
Q = doc_rows(S, 'intern; trainee', 'program information (host documents list)', PI, '2017-06-08 (PDF creation)', 'text/forms/cicd/J-1ProgramInformation.txt', [
    ('CICD will work with your Host Organization supervisor to complete the following documents: DS 7002 Training/Internship Placement Plan', 'supervisor'),
    ('CICD will work with your Host Organization supervisor to complete the following documents: Host Organization Agreement', 'other'),
    ('CICD will work with your Host Organization supervisor to complete the following documents: Evidence of Workers Compensation or exemption.', 'insurance_workers_comp'),
])
D = [
    [S, 'J-1 Visa Sponsorship: Program Information', PI, '2017-06-08', 'raw/forms/cicd/J-1ProgramInformation.pdf', 'Participant-facing manual with host section and site visit rule.'],
    [S, 'CICD Program Handbook', 'https://ti.cicdgo.com/documents/forms/dsdocs/CICDProgramHandbook.pdf', '2013 (title metadata)', 'raw/forms/cicd/CICDProgramHandbook.pdf', 'Participant handbook; not tabulated.'],
    [S, 'Host Organization Agreement', '', '', '', 'NOT PUBLIC. cicdgo.com/host-an-intern now redirects to Intrax (excluded sponsor, covered by another agent). Wayback CDX for ti.cicdgo.com shows no host forms.'],
]
RULES = """
# CICD — host rules (intern; trainee)

- **Site visit tied to size/revenue; fee charged to host:** "A site visit is required if your Host Organization has less then 25 employees or less than $3 million in annual revenue, and has not previously hosted a J-1 trainee/intern. If required, a CICD representative will visit the site of activity to verify the location and that the Host Organization has the facilities and resources to host a trainee/ intern. The cost for this visit is $150 (usually charged to the Host Organization, unless otherwise agreed)." — CICD, J-1 Visa Sponsorship: Program Information, 2017, https://ti.cicdgo.com/assets/pdf/J-1ProgramInformation.pdf
- **Hours:** "The Host Organization must provide you with a full-time (minimum 32 hours per week) structured" training/internship — same document.
"""
write(V + '/parts', 'cicd', Q, D, RULES)

# Alliance Abroad
S = 'Alliance Abroad Group'
D = [
    [S, 'Employer resources page', 'https://allianceabroad.com/employer-resources/', R, 'raw/forms/alliance/employer-resources.html', 'No host application, agreement or checklist linked; wp-json media lists none.'],
    [S, 'Self-Arranged J-1 program host forms', 'https://allianceabroad.com/programs/self-arranged-j-1-visa-program/', '', '', 'NOT FOUND publicly. Exa surfaced a 2012 Work & Travel self-arranged host application on a third-party site (jobofer.ru) and a 2026 participant DPP agreement on studocu (login); both out of scope, not downloaded.'],
]
write(V + '/parts', 'alliance', [], D, '# Alliance Abroad Group\n\nNo host-facing forms, agreements or handbooks found publicly; no rules extracted.')

# Others checked: no host forms for RS/STS/Specialist
S = 'Other sponsors checked'
D = [
    ['Atlas Service Corps', 'Host a Fellow page', 'https://web.archive.org/web/20250301024449/https://atlascorps.org/host-a-fellow/', '', '', 'Trainee only; site now redirects to Cultural Vistas (excluded). No host form found.'],
    ['Meridian International Center', 'J-1 host materials', 'https://www.meridian.org/', '', '', 'Designated Short-Term Scholar but no outside-host programme or forms published (per scans-summary).'],
    ['Amity Institute', 'Host school pages', 'https://amity.org/host-schools/', '', '', 'Accredited K-12 schools only (Teacher/Intern); not pursued.'],
    ['CDS International', 'Host employer forms', 'https://www.cdsintl.org/', '', '', 'Exa search found no public host application; wp-json media lists none.'],
]
write(V + '/parts', 'others-checked', [], D, '# Other sponsors checked\n\nNo sponsor among InterExchange, Greenheart, Alliance Abroad, Spirit, CICD, GeoVisions, AIESEC, Atlas, Meridian, Amity, Aspire, CDS publishes host forms for Research Scholar, Short-Term Scholar or Specialist. See per-sponsor parts for intern/trainee forms found.')
