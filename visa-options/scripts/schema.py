# Structure of visas.json: groups, visas, blocks/questions, value sets.

CHECKED = "2026-12-05"

META = {
    "checked": CHECKED,
    "scenario": "an FPI resident staying Jan–Jun, self-funded, helping around the house",
    "scenarioDetail": "Forward Pass Institute (FPI) is a small San Francisco nonprofit (501(c)(3) application pending, no employees, about $12K budget) that from January 2027 runs a residential house. A resident is a foreigner who lives there roughly January to June 2027, pays their own way or gets a free or cheap room in exchange for helping with the house (setup, events), and spends the stay on self-directed research, writing and reading groups.",
    "fitScale": {
        "good": "Works for the scenario as described, with ordinary paperwork.",
        "limited": "Works only for some people, or only if part of the scenario changes (for example no house help, a shorter stay, or a sponsor agreeing to something it may refuse).",
        "blocked": "Does not work for the scenario as described.",
        "na": "The question does not apply to this option.",
    },
    "disclaimer": "Research summary from public sources checked on 5 Dec 2026, not legal advice. Cells tagged 'reading' are our inference; cells tagged 'unverified' are gaps.",
}

SOURCE_KINDS = {
    "law": "A statute (US Code) or regulation (Code of Federal Regulations, Federal Register final rule, presidential proclamation). Binding text.",
    "guidance": "Official government guidance that is not itself law: State Department Foreign Affairs Manual and travel.state.gov, BridgeUSA (j1visa.state.gov), USCIS Policy Manual and web pages, CBP pages, government statistics.",
    "sponsor": "A named J-1 sponsor's or host's own published policy, fees or programme page. Binding only on that organisation's own programme.",
    "practitioner": "Immigration lawyers, university international offices, AILA or the American Immigration Council's practice pointers, policy institutes, trade press. Informed opinion, not binding.",
    "reading": "Our own inference from the sources named in the quote field. Treat as a reasoned guess for a lawyer to confirm.",
    "unverified": "A gap: we looked and could not find or fetch a source; the cell says what is assumed.",
}

GROUPS = [
    {"id": "visitor", "label": "Visitor", "blurb": "Short visits with no sponsor and no petition. The person may do research, meetings and conferences, but may not work for anyone in the US, paid or in kind."},
    {"id": "exchange", "label": "Exchange (J-1)", "blurb": "An educational exchange run through a State Department-designated sponsor, which issues the DS-2019 form. FPI could only be a host under someone else's sponsorship."},
    {"id": "petition", "label": "Petition-based work", "blurb": "A US employer (or, for O-1, an agent) files a petition with USCIS. These are work visas: the petitioner is responsible for the job and, for H-1B, must pay a set wage."},
    {"id": "nationality", "label": "Nationality-limited", "blurb": "Work visas open only to citizens of particular treaty countries. They need a US employer and a real job offer, but no USCIS petition when applied for abroad."},
]

VISAS = [
    {"id": "esta", "name": "Visa Waiver (ESTA)", "group": "visitor", "oneLine": "Up to 90 days as a visitor for citizens of the 42 Visa Waiver countries; online authorisation instead of a visa."},
    {"id": "b1b2", "name": "B-1/B-2 visitor visa", "group": "visitor", "oneLine": "Visitor visa for business meetings, conferences, independent research or tourism; usually admitted for up to 6 months."},
    {"id": "jSpecialist", "name": "J-1 Specialist", "group": "exchange", "oneLine": "An expert in a field comes to observe, consult or demonstrate their skills for 3 weeks to 12 months."},
    {"id": "jShortTermScholar", "name": "J-1 Short-term Scholar", "group": "exchange", "oneLine": "A professor, researcher or similarly accomplished person comes to lecture, consult or observe for up to 6 months, with no extension."},
    {"id": "jResearchScholar", "name": "J-1 Research Scholar", "group": "exchange", "oneLine": "A researcher comes to work on a research project for 3 weeks to 5 years; triggers 12- and 24-month repeat bars."},
    {"id": "jInternTrainee", "name": "J-1 Intern / Trainee", "group": "exchange", "oneLine": "Structured on-the-job training under a signed training plan for students, recent graduates or early professionals; up to 12 or 18 months."},
    {"id": "o1a", "name": "O-1A", "group": "petition", "oneLine": "Work visa for people with extraordinary ability in sciences, education, business or athletics, petitioned by a US employer or agent."},
    {"id": "h1bCapExempt", "name": "H-1B cap-exempt", "group": "petition", "oneLine": "Specialty-occupation work visa outside the lottery, for employers that are universities, their affiliates or nonprofit research organisations."},
    {"id": "tn", "name": "TN (Canada, Mexico)", "group": "nationality", "oneLine": "USMCA professional work status for Canadian and Mexican citizens in about 60 listed professions, with a US employer."},
    {"id": "e3", "name": "E-3 (Australia)", "group": "nationality", "oneLine": "Specialty-occupation work visa for Australians with a US employer and a certified labour condition application."},
    {"id": "h1b1", "name": "H-1B1 (Chile, Singapore)", "group": "nationality", "oneLine": "Specialty-occupation work visa for Chileans and Singaporeans with a US employer, renewable a year at a time."},
]

def Q(id, label, question, valueSet=None, trust=None):
    q = {"id": id, "label": label, "question": question}
    if valueSet: q["valueSet"] = valueSet
    if trust: q["trust"] = trust
    return q

BLOCKS = [
    {"id": "who", "label": "Who qualifies", "questions": [
        Q("whoBar", "Qualification bar", "What expertise, degree or experience must the person have?", "qualBar"),
        Q("whoEvidence", "Evidence", "What do they show to prove they qualify?"),
        Q("whoIntent", "Intent to leave", "Must they convince the consulate or border officer that they will go home afterwards?", "intent"),
    ]},
    {"id": "do", "label": "What they can do", "questions": [
        Q("doActivities", "Allowed activities", "What may they do day to day?"),
        Q("doOwnProject", "Own project", "Can the stay be spent mainly on a self-directed project of their own choosing?"),
        Q("doPaid", "Paid work", "Can they earn money in the US, and from whom?", "paidWork"),
        Q("doWhere", "Where", "Where must the activity take place?", "site"),
        Q("doHouseHelp", "House help for a room", "Can they help run the house (setup, events) in exchange for free or cheap housing?", "houseHelp"),
    ]},
    {"id": "time", "label": "Time", "questions": [
        Q("timeMin", "Minimum stay", "Is there a minimum length?"),
        Q("timeMax", "Maximum stay", "How long can one stay last?"),
        Q("timeExtend", "Extensions", "Can the stay be extended, and how?", "extension"),
        Q("timeRepeat", "Repeat-stay bars", "Does a stay limit when or how they can come back?", "repeatBar"),
    ]},
    {"id": "nat", "label": "Nationality", "questions": [
        Q("natWho", "Eligible nationalities", "Which citizens can use this option?", "natScope"),
        Q("natBan", "Travel bans (2025–26)", "Does the travel ban in force since 1 Jan 2026 (Proclamation 10998) block it, and for whom?", "banEffect"),
        Q("natHome", "Two-year home residency", "Can the stay make them owe two years in their home country before some later US visas?", "homeRule"),
        Q("natApply", "Where they apply", "Where do they apply, and is there an interview?", "applyWhere"),
        Q("natCap", "Annual caps", "Is there a yearly numerical limit?", "cap"),
    ]},
    {"id": "file", "label": "Who files or vouches", "questions": [
        Q("fileWho", "Filer", "Who files paperwork for the person or vouches for them?", "filer"),
        Q("fileHost", "What the host must do", "What must the US organisation where they spend their time (here FPI) do?", "hostRole"),
        Q("fileFpi", "Can FPI play that role?", "Could FPI, as it is today, be the filer or host this option needs?"),
    ]},
    {"id": "money", "label": "Money", "questions": [
        Q("moneyGov", "Government fees", "What government fees apply (visa, SEVIS, USCIS, ESTA)?"),
        Q("moneyIntegrity", "$250 visa integrity fee", "Does the $250 visa integrity fee apply, and is it being collected?", "integrityFee"),
        Q("moneySponsor", "Sponsor or legal fees", "What do sponsors or lawyers typically charge?"),
        Q("moneyFunding", "Funding or wage rule", "Must they prove a set amount of money, or must someone pay them a set wage?", "fundingRule"),
        Q("moneyInsurance", "Health insurance", "Is health insurance legally required?", "insurance"),
        Q("moneyWhoPays", "Who pays", "Who normally pays the fees?"),
        Q("moneyTotal", "Rough total", "Roughly what does one Jan–Jun stay cost in fees and insurance, before living costs?"),
    ]},
    {"id": "arrive", "label": "Time to arrival", "questions": [
        Q("arriveSteps", "Steps", "What are the steps from deciding to arriving?"),
        Q("arriveWeeks", "Typical weeks", "How many weeks does that usually take?"),
    ]},
    {"id": "prac", "label": "Practical", "questions": [
        Q("pracFind", "Finding a sponsor or petitioner", "How hard is it to find an organisation willing to file or sponsor?", trust={
            "answerType": "Count of organisations that can do it, plus whether any have published terms that would accept a small nonprofit house.",
            "proxy": "J-1: State Department list of sponsors with participants in each category in 2024 (3,071 sponsor-category rows). Petitions: none needed for visitors; for work visas FPI itself would have to petition, so the proxy is whether FPI meets the employer rules.",
            "trustLevel": "Medium for J counts (official list, but it includes universities that only sponsor their own visitors and omits newly designated sponsors; the live list was unreachable). Low for willingness, which only shows in a sponsor's answer to FPI.",
        }),
        Q("pracRefusal", "Refusal risk", "How likely is a visa refusal or denial?", trust={
            "answerType": "Varies mostly by the person's nationality and circumstances; no source gives a rate for 'researcher at a small SF nonprofit'.",
            "proxy": "State Department adjusted B-visa refusal rate by nationality (FY2025); USCIS approval rates for I-129 O-1 and H-1B petitions; consular issuance totals by class.",
            "trustLevel": "Medium for nationality-level B rates (official, but aggregate across all purposes); low for any single applicant. No J-1 or O-1 refusal rate by nationality is published.",
        }),
        Q("pracPrecedent", "Who uses it", "Who uses this route for stays like FPI's, and how common is it?", trust={
            "answerType": "Issuance counts show scale; named precedents show it works for small non-university hosts.",
            "proxy": "Report of the Visa Office / NIV issuance by class (FY2025), BridgeUSA participant counts by category; public descriptions from Mox, Surplus, 10zeros clients.",
            "trustLevel": "High for scale numbers; low for anecdotes (Mox, Surplus), which are self-descriptions with no outcome data.",
        }),
        Q("pracAfter", "What it leads to", "What does it allow or block afterwards (another visa, a green card)?", trust={
            "answerType": "Legal consequences are fairly certain; how consulates weigh a prior stay is judgment.",
            "proxy": "Statute and regulation (212(e), 214(b), repeat bars); no outcome statistics.",
            "trustLevel": "High for the legal bars; low for predictions of later visa decisions.",
        }),
        Q("pracPolicy", "Policy risk 2026–27", "What pending or recent changes could make this harder during 2027?", trust={
            "answerType": "Status of proposed rules, proclamations and court cases as of 5 Dec 2026.",
            "proxy": "Federal Register dockets and official news releases.",
            "trustLevel": "Medium: status is checkable, but timing and final content of pending rules are unknowable.",
        }),
        Q("pracVerdict", "Overall fit", "How well does this option fit the scenario overall?", trust={
            "answerType": "A judgment combining the rows above.",
            "proxy": "None beyond the cells above.",
            "trustLevel": "Our reading; check with a sponsor or immigration lawyer before acting.",
        }),
    ]},
]

def V(id, label, prose): return {"id": id, "label": label, "prose": prose}

VALUE_SETS = {
    "qualBar": {"label": "Qualification bar", "values": [
        V("none", "No qualification bar", "Anyone can use it if they are eligible to travel and convince the officer of a genuine temporary visit. No degree or expertise is checked."),
        V("student-or-recent-grad", "Student or recent graduate", "Must be enrolled in, or have finished within the last 12 months, a post-secondary programme outside the US (J-1 Intern). The Trainee track instead needs a foreign degree plus 1 year of work abroad, or 5 years of work abroad."),
        V("expert-sponsor-judged", "Expert or scholar, judged by the sponsor", "The rule asks for an 'expert' or a person with scholar-level education or accomplishments, without a set degree. Each sponsor sets its own bar, from 'demonstrated expertise' to a degree plus five years."),
        V("researcher", "Researcher with a research project", "Must be coming primarily to do research on a defined project. The rule sets no degree, but sponsors in practice want at least a bachelor's and a research plan."),
        V("extraordinary-ability", "Extraordinary ability", "Must be among the small percentage at the top of their field, shown by sustained national or international acclaim: a major award, or at least 3 of 8 listed kinds of evidence."),
        V("specialty-degree", "Degree for a specialty job", "The job must need at least a bachelor's degree in a specific field, and the person must hold that degree or equivalent (TN: a degree or credential listed for one of about 60 professions)."),
    ]},
    "intent": {"label": "Intent to leave", "values": [
        V("must-show-home-ties", "Must show they will go home", "The person is presumed to be an intending immigrant until they show ties abroad that will make them leave (section 214(b)). A plan to stay in the US is the classic refusal reason."),
        V("temporary-intent-lenient", "Temporary intent, applied leniently", "The person must intend a temporary stay, but the law does not require a foreign residence, and a pending green card plan is weighed case by case."),
        V("dual-intent", "Dual intent allowed", "The person may also be pursuing a green card; that is not a reason to refuse."),
    ]},
    "paidWork": {"label": "Paid work", "values": [
        V("none", "No US work at all", "No employment and no work for a US organisation, paid or in kind. Being paid by their home employer while visiting is allowed; a narrow academic honorarium exception exists for B and ESTA visitors."),
        V("host-or-sponsor-only", "Only from the host or sponsor, as part of the programme", "Pay or stipend is allowed only from the sponsor or host and only for activities in the approved programme. Any other work is unauthorized employment and ends the status."),
        V("incidental-with-sponsor-approval", "Host pay plus occasional outside work with sponsor approval", "As host-or-sponsor-only, plus occasional lectures or short consultations elsewhere if the sponsor approves them in writing first and they stay incidental to the research."),
        V("petitioning-employer-only", "Only for the petitioning employer", "They may work only for the employer (or under the agent's itinerary) named in the approved petition or application, in the described job. Work for anyone else needs its own petition."),
    ]},
    "site": {"label": "Where", "values": [
        V("anywhere", "Anywhere in the US", "No set site. They may travel and stay where they like."),
        V("listed-site-mostly-in-person", "Listed site, mostly in person", "The activity happens at the sites recorded for the programme (DS-2019/SEVIS). Remote participation is capped at 40% under State's 2023 guidance, which names the scholar, Specialist, Intern and Trainee categories among others."),
        V("petition-worksites", "Worksites in the petition", "Work happens at the worksites named in the petition or labour condition application; adding a new worksite can need an amended filing."),
    ]},
    "houseHelp": {"label": "House help for a room", "values": [
        V("not-allowed", "Not allowed", "Services given in exchange for free housing count as work paid in kind, which this status does not permit. Doing it risks refusal at the border and future visa problems."),
        V("only-if-in-programme", "Only if written into the programme and approved", "Compensation is allowed only for activities in the approved exchange programme. House chores are unlikely to qualify; event organising tied to the programme might, if the sponsor agrees in writing."),
        V("only-as-part-of-the-job", "Only as part of the petitioned job, with wage rules", "Lawful only if the help is part of the job the employer filed for, and any housing counts towards pay under wage rules. Unpaid chores for the employer are still work."),
    ]},
    "extension": {"label": "Extensions", "values": [
        V("none", "No extension", "The stay cannot be extended in the US; they must leave by the end date."),
        V("uscis-request", "Request to USCIS", "They can ask USCIS to extend (Form I-539) before the stay ends; approval is discretionary and slow."),
        V("sponsor-within-max", "Sponsor extends, up to the category maximum", "The sponsor can extend the programme in SEVIS up to the category's maximum length; beyond that needs State Department approval."),
        V("renewable", "Renewable without a lifetime cap", "The employer files again (or the person reapplies) for further periods, with no overall limit as long as the job continues."),
        V("renewable-to-6-years", "Renewable up to 6 years", "Extensions are possible up to a total of six years in H status."),
    ]},
    "repeatBar": {"label": "Repeat-stay bars", "values": [
        V("none", "No formal bar", "No rule bars coming back on the same status, but officers look harder at people whose visits add up to living in the US."),
        V("visitor-scrutiny", "No formal bar, scrutiny of frequent long visits", "No fixed waiting period; but repeated long stays can lead border officers to decide the person really lives in the US and refuse entry."),
        V("research-scholar-12-24", "12-month bar before, 24-month bar after", "Cannot start as a Research Scholar after any J stay in the prior 12 months (unless that stay was under 6 months or as a Short-term Scholar), and cannot start another Research Scholar or Professor programme for 2 years after one ends."),
        V("trainee-2-years-abroad", "Two years abroad before another training programme", "A Trainee needs two years living outside the US before another training programme; interns can repeat only while still students or recent graduates."),
    ]},
    "natScope": {"label": "Eligible nationalities", "values": [
        V("any", "Any nationality", "Open to all nationalities, subject to travel bans and the person's own admissibility."),
        V("vwp-countries", "Visa Waiver countries only", "Only citizens (with an e-passport) of the 42 Visa Waiver Program countries, mostly in Europe plus Australia, New Zealand, Japan, South Korea, Taiwan, Singapore, Chile, Israel and Qatar."),
        V("treaty-country", "Citizens of one treaty country", "Only citizens of the named treaty country (or countries) can use it."),
    ]},
    "banEffect": {"label": "Travel bans", "values": [
        V("full-and-partial", "Blocked for full- and partial-ban nationals", "The proclamation suspends this visa class for citizens of both the fully banned and partially banned countries: 38 countries (19 full, 19 partial) plus Palestinian Authority documents. Turkmenistan is on the partial list for immigrant visas only."),
        V("full-only", "Blocked only for full-ban nationals", "Citizens of fully banned countries cannot get it; partial-ban countries are not suspended for this class, though vetting is stricter."),
        V("not-affected", "Not affected for eligible nationals", "None of the eligible countries is on the ban lists."),
    ]},
    "homeRule": {"label": "Two-year home residency", "values": [
        V("possible-212e", "Possible (J-1 212(e))", "Owes two years in the home country before an H or L visa or a green card if the stay was funded by the US or home government, or the person's country lists their field on the Exchange Visitor Skills List. Self-funded visitors from most countries escape it."),
        V("none", "Does not apply", "No home-residency requirement attaches to this status."),
    ]},
    "applyWhere": {"label": "Where they apply", "values": [
        V("online-no-interview", "Online, no interview", "An online ESTA authorisation; the only check in person is at the US border."),
        V("consulate-home-country", "US consulate in their own country, with interview", "They apply for a visa at a US embassy or consulate in their country of nationality or residence, normally with an interview; since September 2025 applying elsewhere is discouraged and interview waivers are mostly gone."),
        V("border-or-consulate", "At the border (Canadians) or consulate (Mexicans)", "Canadians apply at a US port of entry or preclearance with no visa; Mexicans need a visa from a consulate."),
    ]},
    "cap": {"label": "Annual caps", "values": [
        V("none", "No cap", "No yearly numerical limit."),
        V("cap-not-binding", "Cap exists but is not reached", "A yearly limit exists in law but recent demand has stayed well below it."),
        V("cap-exempt", "Exempt from the cap", "The class has a cap, but this employer type is outside it, so there is no lottery and filing is possible any time."),
    ]},
    "filer": {"label": "Filer", "values": [
        V("none", "Nobody", "The person applies alone. An invitation letter helps but is not a formal filing."),
        V("designated-sponsor", "A designated J-1 sponsor", "An organisation designated by the State Department for that category issues the DS-2019 and stays legally responsible. A host like FPI can be added only by such a sponsor."),
        V("uscis-petitioner", "An employer or agent petitions USCIS", "A US employer (or for O-1, a US agent) files Form I-129 with USCIS and must be approved before the visa application."),
        V("employer-at-consulate", "An employer's offer, presented by the person", "No USCIS petition when applying from abroad: the person brings the employer's job offer (and for E-3 and H-1B1 a Labor Department-certified labour condition application) to the consulate or border."),
    ]},
    "hostRole": {"label": "What the host must do", "values": [
        V("none-formal", "Nothing formal", "The US organisation has no legal duties. It can write an invitation letter; it must not employ the visitor."),
        V("host-under-sponsor", "Host under a sponsor's agreement", "Signs the sponsor's host agreement, describes the programme, names a supervisor, provides the site, allows a site visit, does check-ins and evaluations, and reports problems to the sponsor."),
        V("employer", "Employer with legal duties", "Is the employer: files or signs the petition or labour condition application, pays the required wage, keeps public records, notifies USCIS of changes and is liable for the job description being true."),
    ]},
    "integrityFee": {"label": "$250 visa integrity fee", "values": [
        V("legislated-not-collected", "Applies by law, collection unconfirmed", "The 2025 budget law (Public Law 119-21) created a fee of at least $250 on every nonimmigrant visa issued. No official notice starting collection was found as of early December 2026, and secondary reports disagree on whether some consulates charge it. Budget for it."),
        V("not-a-visa", "Not charged (no visa issued)", "The fee attaches to visa issuance, so it does not apply when no visa is issued (ESTA travellers, Canadians on TN)."),
    ]},
    "fundingRule": {"label": "Funding or wage rule", "values": [
        V("officer-judgment", "Enough money, judged by the officer", "No set amount in law; the consular or border officer must be satisfied the person can support themselves without working."),
        V("sponsor-minimum", "Sponsor-set minimum", "The sponsor must check the person has enough money; each sponsor sets its own minimum, often $1,500–$3,500 a month. Some sponsors refuse fully self-funded people."),
        V("employer-wage", "Employer must pay a set wage", "The employer must pay at least the required (prevailing or actual) wage for the job. A self-funded or unpaid arrangement is not possible."),
        V("no-wage-rule", "Employer arrangement, no wage floor", "No minimum wage set by immigration law, but there must be a real job or engagement through the petitioner and the terms must be described."),
    ]},
    "insurance": {"label": "Health insurance", "values": [
        V("not-required", "Not required by law", "No legal requirement; travel or health insurance is strongly advisable given US medical costs."),
        V("j-federal-minimum", "Required: J-1 federal minimum", "Required for the whole stay: $100,000 medical per illness, $50,000 evacuation, $25,000 repatriation, deductible up to $500. Sponsors sell plans at about $60–120 a month."),
    ]},
}
