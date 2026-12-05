"""Build visa-options/data/visas.json and fpi-host.json from the cell modules and facts files.
Run: python3 -I build.py   (from any directory; paths are resolved from this file)."""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.dirname(HERE)                       # visa-options/
BRIEF = os.path.dirname(ROOT)                      # 2026-12-05-j1-visa-brief/

import schema, src_j, cells_j, cells_visitor, cells_work

CHECKED = schema.CHECKED
KINDS = set(schema.SOURCE_KINDS)

# ---------- source registry ----------
S = {}
for k, v in src_j.S.items():
    S[k] = dict(v)

def add_facts(folder):
    path = os.path.join(ROOT, "sources", folder, "facts.json")
    for f in json.load(open(path)):
        key = f["id"]
        if key in S:
            key = f"{folder}:{key}"
        local = f.get("file", "")
        if local and not local.startswith("/"):
            for base in (ROOT, BRIEF, os.path.join(ROOT, "sources", folder)):
                if os.path.exists(os.path.join(base, local)):
                    local = os.path.join(base, local); break
            else:
                local = ""
        S[key] = {"kind": f["kind"], "title": f["title"], "url": f["url"], "quote": f.get("quote", ""),
                  "checked": f.get("checked", CHECKED), "localFile": os.path.relpath(local, ROOT) if local else None,
                  "claim": f["claim"]}

for folder in ("visitor", "petition", "nationality", "crosscutting"):
    add_facts(folder)

# extra sources quoted from files in ../sources (earlier gathering) and our readings
S.update({
    "cfr62.26b": dict(kind="law", title="22 CFR 62.26(b) Specialists: purpose", url="https://www.ecfr.gov/current/title-22/section-62.26",
        quote="providing foreign specialists the opportunity to observe American institutions and methods of practice in their professional fields, and to share their specialized knowledge with their American colleagues."),
    "cfr62.26e": dict(kind="law", title="22 CFR 62.26(e) Specialists: selection", url="https://www.ecfr.gov/current/title-22/section-62.26",
        quote="Sponsors shall adequately screen and select specialists prior to accepting them for the program, providing a formal selection process"),
    "usc1101j": dict(kind="law", title="8 USC 1101(a)(15)(J) Exchange visitor definition", url="https://www.law.cornell.edu/uscode/text/8/1101#a_15_J",
        quote="an alien having a residence in a foreign country which he has no intention of abandoning who is a bona fide student, scholar, trainee, teacher, professor, research assistant, specialist"),
    "tsg-vetting-j": dict(kind="guidance", title="travel.state.gov: Expanded screening and vetting (online presence), classes covered", url="https://travel.state.gov/content/travel/en/News/visas-news/announcement-of-expanded-screening-and-vetting-for-visa-applicants.html",
        quote="Exchange Visitors: J-1, J-2"),
    "read-no-insurance": dict(kind="reading", title="Our reading: no insurance rule outside J-1", url="https://www.ecfr.gov/current/title-22/section-62.14",
        note="Health insurance is a legal condition only in the J-1 regulation (22 CFR 62.14). None of the visitor, O, H, TN or E sources gathered sets an insurance requirement."),
    "read-no-esta-count": dict(kind="unverified", title="Gap: VWP admissions count not gathered", url="https://ohss.dhs.gov/",
        note="We did not gather a count of VWP admissions; DHS's yearbook tables would have it."),
    "read-no-j-cap": dict(kind="reading", title="Our reading: no numerical limit for J-1", url="https://www.law.cornell.edu/uscode/text/8/1101#a_15_J",
        note="Neither the statute defining J status nor 22 CFR 62 sets an annual number of J-1 visas; State controls volume through each sponsor's designation."),
    "read-o1-whopays": dict(kind="reading", title="Our reading: who may pay O-1 costs", url="https://www.uscis.gov/g-1055",
        note="The ACWIA fee that an H-1B employer may not pass on does not apply to O petitions, and none of the O-1 sources gathered restricts who bears filing or legal costs."),
    "read-h1b-legal": dict(kind="unverified", title="Gap: legal fees for H-1B, TN, E-3, H-1B1 not researched", url="",
        note="We did not gather attorney fee quotes for these classes."),
})

ALIASES = {
    "p10998-full": "ban-full-list",
    "p10998-partial": "ban-partial-classes",
    "vif-law": "vif-dhs-deferred",
    "vif-status": "vif-not-collected-countrypilot",
    "mrv-185": "mrv-fees",
    "tsg-iw-2025": "interview-waivers-ended",
    "consular-waits": "wait-times-nov-2026-median",
    "b-refusal-table": "V51",
    "count-2024-specialist": "sponsors-by-category-2024",
    "count-2024-sts": "sponsors-by-category-2024",
    "count-2024-rs": "sponsors-by-category-2024",
    "count-2024-it": "sponsors-by-category-2024",
    "nprm-2026-j-status": "j1-nprm-not-final",
}

def src(key):
    key = ALIASES.get(key, key)
    if key not in S:
        raise KeyError(f"unknown source {key}")
    s = S[key]
    out = {"id": key, "kind": s["kind"], "title": s["title"], "url": s["url"],
           "quote": s.get("quote", ""), "checked": s.get("checked", CHECKED)}
    if s.get("note"): out["note"] = s["note"]
    if s.get("claim"): out["claim"] = s["claim"]
    if s.get("localFile"): out["localFile"] = s["localFile"]
    assert out["kind"] in KINDS, (key, out["kind"])
    return out

# ---------- patterns ----------
ALLV = [v["id"] for v in schema.VISAS]
J = ["jSpecialist", "jShortTermScholar", "jResearchScholar", "jInternTrainee"]
WORK = ["o1a", "h1bCapExempt", "tn", "e3", "h1b1"]
PATTERNS = [
    {"text": "No option allows working for room and board on a visitor status: CBP treats help given in exchange for housing as unauthorized employment, and the volunteer exception covers only organised service projects run by a recognised religious or charitable organisation.",
     "covers": ["esta", "b1b2"], "exceptions": "None."},
    {"text": "Under every option, house help in exchange for a room counts as being paid in kind. It is lawful only when it is part of the activity the status authorises, which house chores almost never are.",
     "covers": ALLV, "exceptions": "J-1 scholar and specialist categories: possible only if the sponsor writes the activity into the approved programme (untested). Intern/Trainee bars unskilled or casual labour outright."},
    {"text": "Every J-1 category needs a State Department-designated sponsor. FPI can only be a host under someone else's sponsorship, never the sponsor.",
     "covers": J, "exceptions": "None."},
    {"text": "Every work visa makes FPI the person's employer, and all but O-1A require a set wage; none fits a self-funded resident cleanly.",
     "covers": WORK, "exceptions": "O-1A has no prevailing-wage rule, but no source confirms an unpaid, self-funded O-1A."},
    {"text": "Self-funding is accepted only for visitors and for J-1 scholar and specialist categories, and in J-1 only by sponsors that allow it.",
     "covers": ["esta", "b1b2", "jSpecialist", "jShortTermScholar", "jResearchScholar"], "exceptions": "IIE says its scholars cannot be self-funded; Cenet and Mox's sponsors accept it."},
    {"text": "Only B-1/B-2 and the J-1 Specialist, Short-term Scholar and Research Scholar categories can cover a full January-June stay without a job offer.",
     "covers": ["b1b2", "jSpecialist", "jShortTermScholar", "jResearchScholar"], "exceptions": "Short-term Scholar has no slack: six months maximum, no extension."},
    {"text": "Every option except ESTA needs either a visa interview at a consulate, normally in the person's own country, or (for Canadian TN) an in-person decision at the border.",
     "covers": [v for v in ALLV if v != "esta"], "exceptions": "ESTA is decided online; Canadians get TN at the border with no visa."},
    {"text": "Only O-1A and H-1B allow dual intent. Every other option requires convincing an officer that the person will leave.",
     "covers": [v for v in ALLV if v not in ("o1a", "h1bCapExempt")], "exceptions": "O-1A and H-1B cap-exempt."},
    {"text": "Proclamation 10998's full ban (19 countries plus Palestinian Authority documents) blocks every visa option; the partial ban blocks only B and J, for 19 countries (a 20th, Turkmenistan, is listed for immigrant visas only).",
     "covers": ["b1b2"] + J + ["o1a", "h1bCapExempt"], "exceptions": "ESTA, TN, E-3 and H-1B1 are unaffected because none of their eligible countries is on either list."},
    {"text": "The $250 visa integrity fee is law for every visa issued, but as of early December 2026 sources disagree on whether any consulate collects it. Budget $250 per visa.",
     "covers": [v for v in ALLV if v != "esta"], "exceptions": "ESTA and Canadian TN entries issue no visa, so no fee."},
    {"text": "Only J-1 legally requires health insurance; for every other option insurance is advisable but optional.",
     "covers": J, "exceptions": "None."},
    {"text": "The two-year home-residency rule (212(e)) attaches only to J-1 stays, and only if the field is on the person's country's Skills List or the stay is government-funded.",
     "covers": J, "exceptions": "None."},
    {"text": "No option faces a binding annual cap for this scenario.",
     "covers": ALLV, "exceptions": "H-1B is capped except for qualifying employers such as nonprofit research organisations, which FPI does not yet qualify as. Chileans received 2,022 H-1B1 visas in FY2025 against a 1,400 limit; whether that limit binds is unreconciled."},
]

# ---------- FPI host checklist ----------
def R(id, label, scenario, kind, srcs, fpiState, verdict, howToClose):
    assert verdict in ("meets", "gap", "unknown")
    assert scenario in ("A", "B", "both", "B-visitor")
    return {"id": id, "label": label, "scenario": scenario, "sourceKind": kind, "sources": [src(s) for s in srcs],
            "fpiState": fpiState, "verdict": verdict, "howToClose": howToClose}

HOST = {
 "scenarios": [
  {"id": "A", "label": "FPI hosts directly under an umbrella J-1 sponsor",
   "verdict": "Possible but unproven. Nothing in the J-1 regulation rules FPI out as a host for Specialist, Short-term Scholar or Research Scholar visitors, but every point a sponsor decides on is open: a residential house as the site, no staff, a pending 501(c)(3), and whether FPI counts as a research or 'similar' institution. Intern/Trainee is out. The first step is asking two or three sponsors."},
  {"id": "B", "label": "FPI residents enter as Mox fellows, or FPI joins Mox's arrangement",
   "verdict": "Cheapest to set up and fastest if Mox agrees, because Mox's sponsors already accept its programme. The costs: fellows must be at Mox 3+ days a week, have twice-monthly Mox check-ins and pay Mox's Resident membership (was $780/month), and FPI being added as a second site is unconfirmed."},
  {"id": "B-visitor", "label": "Residents come as B-1/B-2 or ESTA visitors",
   "verdict": "Works today with no paperwork from FPI, for stays up to about six months on B-1/B-2 (90 days on ESTA), provided residents do no house work in exchange for their room. FPI must change the room-for-help arrangement for anyone on a visitor status."},
 ],
 "requirements": [
  R("legalEntity", "Legal existence and an EIN", "both", "reading", ["cfr62.22ein", "cfr62.9staff"],
    "California nonprofit corporation; a 501(c)(3) application is pending, which requires an EIN.", "meets",
    "Have articles, EIN letter and good-standing certificate ready for the sponsor. The regulation requires the EIN check only for Intern/Trainee hosts; for the other categories it is our reading that sponsors ask for the same."),
  R("taxExempt", "Tax-exempt status", "A", "guidance", ["state-stem"],
    "501(c)(3) pending; IRS asked for more information with a reply due 2 Dec 2026.", "unknown",
    "Not required by J-1 rules (State says non-profits and for-profits can host). Tell the sponsor the status; send the IRS reply on time."),
  R("physicalSite", "A real US workplace, not a home-based business", "A", "sponsor", ["cv-rs", "cv-rs-host", "aic-sitevisit"],
    "From Jan 2027 the Convent, a residential house in a building paid by HF0; residents live and work there.", "unknown",
    "Ask sponsors whether a residential programme site is acceptable; set aside dedicated work and seminar space and describe it as the programme site."),
  R("siteVisit", "Pass a site visit (hosts under 25 staff or $3M revenue)", "A", "sponsor", ["aic-sitevisit", "shrm-site", "cfr62.22g4"],
    "No visit yet; FPI is far under both thresholds, so a visit is likely.", "unknown",
    "Budget $200-500 for the visit fee; prepare a tour of the work space and the programme description."),
  R("hostType", "Counts as a research institution or 'similar' institution (Research and Short-term Scholar)", "A", "law", ["cfr62.4f", "cfr62.4b", "state-stem"],
    "Runs reading groups and a residential house for researchers (FHI-successor); no research staff.", "unknown",
    "Describe the research programme (projects, outputs, seminars). Use Specialist if a sponsor won't treat FPI as a research host."),
  R("supervisor", "A named, qualified supervisor and regular check-ins", "both", "sponsor", ["mox-gef-requirements", "cfr62.9staff"],
    "Founder Lydia Nottingham; no employees.", "unknown",
    "Name Lydia (or a senior resident) as supervisor with a fixed check-in schedule, e.g. twice monthly as at Mox; ask whether a volunteer founder is acceptable. The regulation only says people a sponsor relies on must be adequately qualified; the named supervisor and check-ins are sponsor practice."),
  R("staffScholar", "Enough staff and resources to support the visitor (scholar and specialist categories)", "A", "sponsor", ["cv-rs-host", "third-party-agreements-scope", "cenet-founders"],
    "No employees; about $12K budget.", "unknown",
    "No headcount rule exists for these categories in the regulation. Ask each sponsor; show that HF0 provides the building and residents self-fund."),
  R("staffInternTrainee", "Staff minimums, workers' comp and training capacity (Intern/Trainee only)", "A", "sponsor", ["aic-host-it", "cfr62.22vet", "cfr62.22displace"],
    "No employees and, as far as we know, no workers' compensation policy.", "gap",
    "Not closable for 2027; drop Intern/Trainee."),
  R("programDoc", "Written programme or invitation letter per visitor", "both", "guidance", ["third-party-agreements-scope", "cfr62.26f"],
    "None written yet.", "gap",
    "Write a one-page invitation per resident: objectives, activities, site, supervisor, schedule, funding, dates; State points sponsors to the DS-7002 training plan as a model."),
  R("noLabourNeed", "Visitor must not fill a job or a labour need", "both", "law", ["cfr62.26d", "cfr62.16", "cfr62.22displace"],
    "Residents help set up the house and run events in exchange for free or cheap rooms.", "gap",
    "Separate the room from any duties (charge rent or give the room unconditionally) and pay contractors or staff for setup; or ask the sponsor to write event organising into the programme."),
  R("inPerson", "In-person participation at the listed site", "A", "guidance", ["gd2023-01", "cv-rs"],
    "Residents live on site.", "meets", "List the Convent as the site of activity."),
  R("visitorFunds", "Visitor proves enough money; sponsor accepts self-funding", "both", "sponsor", ["cenet-funds", "iie-selffund"],
    "Residents are self-funded.", "meets",
    "Choose a sponsor that accepts self-funded visitors (Cenet does; IIE does not); have residents show about $1,500-2,500 a month."),
  R("compliance", "Report changes, absences and outside work to the sponsor", "both", "law", ["cfr62.9staff", "cfr62.20g"],
    "No admin staff or process.", "gap",
    "Assign one person to sponsor contact; keep a simple log; consider a compliance vendor such as 10zeros."),
  R("hostFees", "Pay host-side fees (new host, site visit)", "A", "sponsor", ["cv-fees", "aic-fees", "shrm-site"],
    "About $12K annual budget.", "meets", "Budget about $300-1,000 per sponsor relationship."),
  R("sponsorAccepts", "A designated sponsor agrees to take FPI as host", "A", "unverified", ["state-sponsor-live", "stem-initiative-list"],
    "Not yet asked.", "unknown",
    "Email Cultural Vistas, CIEE, Cenet, AIC, SHRM and IREX with an honest description of FPI and ask whether they would accept it and on what conditions."),
  R("moxAgrees", "Mox agrees to take FPI residents as fellows or add FPI as a site", "B", "sponsor", ["mox-gef-categories"],
    "Not yet asked.", "unknown",
    "Ask Carolina Oliveira at Mox which sponsors they use and whether FPI residents could be fellows or FPI a second site."),
  R("moxOnSite", "Fellow on site at Mox 3+ days a week", "B", "sponsor", ["mox-gef-requirements"],
    "Residents would live at the Convent, not at Mox.", "gap",
    "Accept that residents spend most weekdays at Mox, or negotiate FPI as an approved second site."),
  R("moxCheckins", "Twice-monthly check-ins with a Mox supervisor", "B", "sponsor", ["mox-gef-requirements"],
    "Would be Mox's obligation; FPI has none.", "meets", "Nothing for FPI to do beyond coordinating with Mox."),
  R("moxFee", "Fellow pays Mox's Resident membership plus sponsor fees", "B", "sponsor", ["mox-resident-price", "10zeros-pricing"],
    "Residents are self-funded; Resident tier was $780/month in Oct 2025.", "unknown",
    "Ask Mox the current fellowship fee; residents should budget about $4,700 for six months on top of sponsor fees."),
  R("moxField", "Expert in a Mox-relevant field with a 6- or 12-month project", "B", "sponsor", ["mox-gef-requirements"],
    "Residents are researchers in AI safety-adjacent fields staying about six months.", "meets",
    "Have each resident write a one- or two-paragraph project proposal."),
  R("moxSecondSite", "FPI listed as a site of activity on the DS-2019", "B", "law", ["cfr62.26h", "cfr62.20f"],
    "Unknown whether Mox's sponsors would list a second site.", "unknown",
    "Ask Mox whether its sponsors will list the Convent as a site; otherwise residents' programme happens at Mox."),
  R("visitorNoRoomForWork", "Visitors may not work in exchange for room and board", "B-visitor", "guidance", ["V28", "V60", "V54", "V55"],
    "FPI's model gives free or cheap rooms in exchange for help with setup and events.", "gap",
    "For anyone on B or ESTA: charge rent or give the room with no duties, and do not ask them to set up or run events."),
  R("visitorNoVolunteerFraming", "The volunteer exception does not cover FPI", "B-visitor", "guidance", ["V30", "V31"],
    "House help might be described as volunteering.", "gap",
    "Don't present house help as volunteering. The exception is for members of a recognised religious or charitable organisation on an organised service project for the needy or for a religious or charitable cause, benefiting US communities; helping run a research house is unlikely to fit."),
  R("visitorNoPay", "No pay from FPI beyond incidental expenses", "B-visitor", "guidance", ["V32", "V35"],
    "Residents are self-funded.", "meets",
    "FPI may reimburse actual incidental expenses. The honorarium exception (9 days per institution, 5 institutions in 6 months) is open only to universities, their affiliated nonprofits and nonprofit or government research organisations, so FPI could use it only if it counts as a nonprofit research organisation."),
  R("visitorActivities", "Activities limited to independent research, meetings and conferences", "B-visitor", "guidance", ["V26", "V27"],
    "Residents read, write and run reading groups.", "meets", "Keep residents' activity to their own research and discussions."),
  R("visitorLength", "Stay within the admission period", "B-visitor", "law", ["V22", "V02"],
    "Residencies run about January to June.", "meets",
    "Fits a standard six-month B-2 admission. A B-1 admission (the class for independent research) has no six-month minimum, so the border officer may give less; ESTA visitors can stay only 90 days."),
  R("visitorNoInvitationNeeded", "Invitation letter optional", "B-visitor", "guidance", ["V38"],
    "Nothing written yet.", "meets", "Optional short letter describing the residency; State says it is not a factor in the decision."),
 ],
}

def main():
    cells = {}
    for mod in (cells_visitor, cells_j, cells_work):
        cells.update(mod.build())
    qids = [q["id"] for b in schema.BLOCKS for q in b["questions"]]
    vids = [v["id"] for v in schema.VISAS]
    vs_by_q = {q["id"]: q.get("valueSet") for b in schema.BLOCKS for q in b["questions"]}
    errors = []
    out_cells = {}
    for v in vids:
        for q in qids:
            k = f"{v}.{q}"
            if k not in cells:
                errors.append(f"missing cell {k}"); continue
            cell = dict(cells[k])
            if len(cell["short"].split()) > 12:
                errors.append(f"short >12 words: {k}: {cell['short']}")
            if cell["fit"] not in schema.META["fitScale"]:
                errors.append(f"bad fit {k}")
            vset = vs_by_q[q]
            if vset:
                ids = {x["id"] for x in schema.VALUE_SETS[vset]["values"]}
                if cell.get("valueId") not in ids:
                    errors.append(f"bad/missing valueId {k}: {cell.get('valueId')}")
            elif cell.get("valueId"):
                errors.append(f"valueId on question without valueSet: {k}")
            if not cell["sources"]:
                errors.append(f"no sources {k}")
            try:
                cell["sources"] = [src(s) for s in cell["sources"]]
            except KeyError as e:
                errors.append(f"{k}: {e}")
            out_cells[k] = cell
    extra = set(cells) - set(out_cells)
    if extra: errors.append(f"extra cells: {sorted(extra)}")
    if errors:
        print("\n".join(errors)); sys.exit(1)
    data = {"meta": schema.META, "sourceKinds": schema.SOURCE_KINDS, "groups": schema.GROUPS, "visas": schema.VISAS,
            "blocks": schema.BLOCKS, "valueSets": schema.VALUE_SETS, "patterns": PATTERNS, "cells": out_cells}
    os.makedirs(os.path.join(ROOT, "data"), exist_ok=True)
    with open(os.path.join(ROOT, "data", "visas.json"), "w") as f:
        json.dump(data, f, indent=1, ensure_ascii=False)
    with open(os.path.join(ROOT, "data", "fpi-host.json"), "w") as f:
        json.dump(HOST, f, indent=1, ensure_ascii=False)
    # Pages open from file://, where fetch() of JSON is blocked; they load this script instead.
    with open(os.path.join(ROOT, "data", "data.js"), "w") as f:
        f.write("window.VISA_DATA = " + json.dumps(data, ensure_ascii=False) + ";\n")
        f.write("window.HOST_DATA = " + json.dumps(HOST, ensure_ascii=False) + ";\n")
    print(f"cells {len(out_cells)} = {len(vids)} visas x {len(qids)} questions; host reqs {len(HOST['requirements'])}; patterns {len(PATTERNS)}")

if __name__ == "__main__":
    main()
