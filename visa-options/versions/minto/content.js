/*
  The argument of the page: one answer, four supporting points, and the claims under each.
  This file holds our own writing only. Every fact lives in ../../data/data.js.

  Each claim lists the evidence it rests on in `refs`:
    "b1b2.timeMax"      one cell of the comparison table (visa id . question id)
    "*.doHouseHelp"     that question for all options
    "host:programDoc"   one FPI host requirement
    "scenario:A"        the verdict on one hosting scenario
    "pattern:Only J-1"  the cross-option pattern whose text starts with these words

  The page shows a red warning for any ref that no longer matches the data,
  so a claim cannot silently lose its support after a fact-check edit.
*/
window.MINTO = {
  question: "How can Forward Pass Institute bring foreign residents for January–June 2027?",

  answer: {
    headline: "FPI can bring foreign residents by two routes, and neither allows a room in exchange for house help.",
    routes: [
      {
        name: "B-1/B-2 visitor visa.",
        text: "Works today and asks nothing of FPI.",
        refs: ["scenario:B-visitor", "b1b2.pracVerdict"]
      },
      {
        name: "J-1 exchange visa, the route Mox uses.",
        text: "Works only once a designated sponsor, or Mox, accepts FPI as a host. Neither has been asked yet.",
        refs: ["scenario:A", "scenario:B", "jSpecialist.pracVerdict"]
      }
    ],
    confidence: "This answer is our reading of the sources. Every point below shows what it rests on, from binding law down to our own inference, and opens to the exact quotes."
  },

  stepsTitle: "What to do first",
  steps: [
    {
      text: "Separate the room from house duties: charge rent, or give the room with nothing asked in return.",
      to: "p3",
      refs: ["host:noLabourNeed", "host:visitorNoRoomForWork"]
    },
    {
      text: "Ask Mox whether FPI residents could come as its fellows, or FPI be listed as a second site, and which sponsors it uses.",
      to: "c2-4",
      refs: ["host:moxAgrees", "host:moxSecondSite"]
    },
    {
      text: "Describe FPI honestly to several umbrella sponsors and ask whether they would accept it as a host.",
      to: "c2-3",
      refs: ["host:sponsorAccepts"]
    },
    {
      text: "Residents who must arrive in January can only do so on a visitor status: B-1/B-2 where the consulate's queue allows, or ESTA for stays up to 90 days.",
      to: "c4-2",
      refs: ["b1b2.arriveWeeks", "jSpecialist.arriveWeeks", "esta.pracVerdict"]
    }
  ],

  points: [
    {
      id: "p1",
      name: "The visa",
      claim: "Four of the eleven options allow a self-funded January–June stay on a person's own project: B-1/B-2 and three J-1 categories. The other seven are too short or need FPI to employ or train the person.",
      refs: [
        "pattern:Only B-1/B-2 and the J-1 Specialist",
        "pattern:Self-funding is accepted only",
        "*.pracVerdict"
      ],
      claims: [
        {
          text: "B-1/B-2 fits the stay as planned: independent research is a listed activity, a standard admission is six months, and the person applies alone.",
          body: "The border officer sets the end date, so six months is the usual admission and not a guarantee.",
          refs: ["b1b2.doActivities", "b1b2.doOwnProject", "b1b2.timeMax", "b1b2.timeExtend", "b1b2.fileWho", "b1b2.moneyFunding", "b1b2.pracVerdict"]
        },
        {
          text: "Among the J-1 categories, Specialist is the one to ask sponsors for first: it runs up to twelve months, has no repeat-stay bar of its own, and does not need FPI to be a research institution.",
          body: "This ranking is our reading; a sponsor decides. The Specialist rule centres on exchange with US colleagues, so a self-directed project has to be framed that way, as Mox frames it.",
          refs: ["jSpecialist.pracVerdict", "jSpecialist.doActivities", "jSpecialist.doOwnProject", "jSpecialist.whoBar", "jSpecialist.timeMax", "jSpecialist.timeExtend", "jSpecialist.timeRepeat", "jSpecialist.moneyFunding", "jSpecialist.pracPrecedent", "host:hostType"]
        },
        {
          text: "Research Scholar and Short-term Scholar also fit, each at a cost. Research Scholar closes that category to the person for two years afterwards. Short-term Scholar ends at six months with no extension. Both need FPI to count as a research or similar institution.",
          refs: ["jResearchScholar.pracVerdict", "jResearchScholar.doOwnProject", "jResearchScholar.timeRepeat", "jResearchScholar.fileFpi", "jShortTermScholar.pracVerdict", "jShortTermScholar.doOwnProject", "jShortTermScholar.timeMax", "jShortTermScholar.timeExtend", "jShortTermScholar.fileFpi", "host:hostType"]
        },
        {
          text: "ESTA allows the same activities as B-1/B-2 but stops at 90 days with no extension, so it covers only short visits by citizens of Visa Waiver countries.",
          refs: ["esta.doOwnProject", "esta.timeMax", "esta.timeExtend", "esta.natWho", "esta.pracVerdict"]
        },
        {
          text: "The other six are out. Each of the five work visas makes FPI an employer, and four of them need a paid job that FPI cannot fund. J-1 Intern/Trainee needs staff to train the person.",
          body: "O-1A is the partial exception. It has no wage floor, so it could suit a resident with an extraordinary record, at a lawyer's cost. No source confirms that an unpaid, self-funded O-1A is accepted.",
          refs: ["pattern:Every work visa makes FPI", "o1a.pracVerdict", "o1a.whoBar", "o1a.fileFpi", "o1a.moneyFunding", "o1a.moneyTotal", "h1bCapExempt.pracVerdict", "h1bCapExempt.fileFpi", "h1bCapExempt.moneyFunding", "tn.pracVerdict", "tn.moneyFunding", "e3.pracVerdict", "e3.moneyFunding", "h1b1.pracVerdict", "h1b1.moneyFunding", "jInternTrainee.pracVerdict", "jInternTrainee.fileFpi"]
        }
      ]
    },

    {
      id: "p2",
      name: "The host",
      claim: "FPI can receive visitors as it is. As a J-1 host it is possible but unproven: no rule excludes it, and no sponsor has been asked.",
      isHostSection: true,
      refs: ["scenario:B-visitor", "scenario:A", "scenario:B", "*.fileFpi"],
      claims: [
        {
          text: "For visitors, FPI is suitable as it is. Nothing is filed, an invitation letter is optional, and FPI's only duty is not to employ them.",
          body: "The two gaps in this list are both the room-for-help arrangement, covered in point 3.",
          refs: ["scenario:B-visitor", "b1b2.fileHost", "b1b2.fileFpi", "host:visitorActivities", "host:visitorLength", "host:visitorNoPay", "host:visitorNoInvitationNeeded", "host:visitorNoRoomForWork", "host:visitorNoVolunteerFraming"]
        },
        {
          text: "Either J-1 route needs things FPI has not yet set up: a written programme or invitation for each visitor, a named supervisor with regular check-ins, and one person who reports changes to the sponsor.",
          body: "FPI already has what the rules ask for on legal existence, and its residents fund themselves, which some sponsors accept and others refuse. The room-for-help arrangement is a gap here too, covered in point 3.",
          refs: ["jSpecialist.fileHost", "host:programDoc", "host:supervisor", "host:compliance", "host:noLabourNeed", "host:legalEntity", "host:visitorFunds"]
        },
        {
          text: "Hosting directly under an umbrella sponsor is possible but unproven. FPI can never be the sponsor. No rule excludes it as a host, but the points sponsors decide case by case are the ones where FPI is unusual: a house as the site, no staff, and a pending 501(c)(3).",
          body: "Sponsors with published terms for outside hosts exist, but none says whether it accepts a residential house. Only their answers can settle this.",
          refs: ["scenario:A", "pattern:Every J-1 category needs", "jSpecialist.fileWho", "jSpecialist.fileFpi", "jSpecialist.pracFind", "host:sponsorAccepts", "host:physicalSite", "host:siteVisit", "host:staffScholar", "host:hostType", "host:taxExempt", "host:inPerson", "host:hostFees", "host:staffInternTrainee"]
        },
        {
          text: "Going through Mox avoids host approval, because Mox's sponsors already accept its programme. It needs Mox's agreement, and as Mox runs it today residents would be at Mox three or more days a week and pay Mox's membership.",
          body: "Whether Mox's sponsors would list FPI's house as a second site is unknown.",
          refs: ["scenario:B", "host:moxAgrees", "host:moxOnSite", "host:moxSecondSite", "host:moxFee", "host:moxCheckins", "host:moxField", "jSpecialist.pracPrecedent"]
        }
      ]
    },

    {
      id: "p3",
      name: "The room",
      claim: "No option allows a room in exchange for house help as FPI plans it. The room has to be rented, or given with nothing asked in return.",
      refs: ["pattern:Under every option, house help", "*.doHouseHelp", "host:noLabourNeed", "host:visitorNoRoomForWork"],
      claims: [
        {
          text: "On a visitor status it is prohibited. Border officials treat help given for room and board as unauthorized work, and the volunteer exception covers only religious or charitable service to the needy.",
          refs: ["pattern:No option allows working for room and board", "b1b2.doHouseHelp", "esta.doHouseHelp", "b1b2.doPaid", "host:visitorNoRoomForWork", "host:visitorNoVolunteerFraming"]
        },
        {
          text: "On a J-1 it is allowed only if the sponsor writes the activity into the approved programme. Organising events might qualify. Chores are unlikely to.",
          body: "No authority addresses house help for a room under J-1. This is our reading of the J-1 employment rule and needs a sponsor's or a lawyer's answer. A pending State Department rule would define unauthorized employment for J-1 visitors.",
          refs: ["jSpecialist.doHouseHelp", "jShortTermScholar.doHouseHelp", "jResearchScholar.doHouseHelp", "jInternTrainee.doHouseHelp", "jSpecialist.doPaid", "host:noLabourNeed", "jSpecialist.pracPolicy"]
        },
        {
          text: "On a work visa, house help counts only as part of the paid job, and a room cannot replace the wage.",
          refs: ["o1a.doHouseHelp", "h1bCapExempt.doHouseHelp", "tn.doHouseHelp", "e3.doHouseHelp", "h1b1.doHouseHelp"]
        }
      ]
    },

    {
      id: "p4",
      name: "The person",
      claim: "Which of the two routes suits a given resident depends on their nationality, their arrival date, their budget and their later plans.",
      refs: ["*.natBan", "*.arriveWeeks", "*.moneyTotal", "*.pracAfter"],
      claims: [
        {
          text: "Nationality can close a route before anything else. The travel ban suspends both B and J visas for citizens of about 39 countries, and B-visa refusal rates run from about 7% to 68% depending on the country.",
          body: "No refusal rate is published for J-1 by nationality; the only figure is the share of all J-1 applications refused. Citizens of 50 countries must also post a refundable bond to get a B visa.",
          refs: ["pattern:Proclamation 10998", "b1b2.natBan", "jSpecialist.natBan", "b1b2.pracRefusal", "jSpecialist.pracRefusal", "b1b2.moneyGov", "b1b2.natWho", "jSpecialist.natWho", "esta.natWho"]
        },
        {
          text: "A January arrival is realistic only for visitors. ESTA takes days. A B-1/B-2 visa takes as long as the consulate's queue, from two weeks to over a year. A J-1 takes about 8–14 weeks counted from early December, which points to February or March.",
          refs: ["esta.arriveWeeks", "b1b2.arriveWeeks", "b1b2.natApply", "jSpecialist.arriveSteps", "jSpecialist.arriveWeeks", "pattern:Every option except ESTA needs"]
        },
        {
          text: "A visitor pays about $41 on ESTA or $185 for a B-1/B-2 visa. A J-1 resident pays about $2,200–$3,800 for six months, mostly sponsor fees, plus the health insurance that only J-1 requires.",
          body: "The Mox route adds Mox's membership. The $250 visa integrity fee is law, but sources disagree on whether consulates collect it.",
          refs: ["esta.moneyTotal", "b1b2.moneyTotal", "jSpecialist.moneyTotal", "jResearchScholar.moneyTotal", "jSpecialist.moneySponsor", "jSpecialist.moneyInsurance", "jSpecialist.moneyWhoPays", "host:moxFee", "pattern:The $250 visa integrity fee", "pattern:Only J-1 legally requires health insurance"]
        },
        {
          text: "Both routes require showing an officer that the person will leave, and each limits what comes next. Visitors face scrutiny on repeated long stays. A J-1 stay can bring a two-year home-residency duty, depending on the person's country and field.",
          refs: ["pattern:Only O-1A and H-1B allow dual intent", "pattern:The two-year home-residency rule", "b1b2.whoIntent", "jSpecialist.whoIntent", "b1b2.timeRepeat", "jSpecialist.natHome", "b1b2.pracAfter", "jSpecialist.pracAfter", "jResearchScholar.pracAfter"]
        }
      ]
    }
  ],

  /* Labels for values the data stores as ids. Definitions come from the data. */
  kindLabels: {
    law: "Law",
    guidance: "Agency guidance",
    sponsor: "Sponsor policy",
    practitioner: "Practitioner",
    reading: "Our reading",
    unverified: "Unverified"
  },
  fitLabels: { good: "Fits", limited: "Limited", blocked: "Blocked", na: "Not applicable" },
  verdictLabels: { meets: "Meets", gap: "Gap", unknown: "Unknown" },
  verdictDefs: {
    meets: "FPI satisfies this today.",
    gap: "FPI does not satisfy this today.",
    unknown: "Depends on an answer nobody has given yet, usually a sponsor's."
  },
  scenarioApplies: {
    both: "Both J-1 routes",
    A: "Direct host under an umbrella sponsor",
    B: "Through Mox",
    "B-visitor": "Visitors"
  },
  columnSets: [
    { id: "all", label: "All 11 options", visas: null },
    { id: "fit", label: "The four that allow the stay", visas: ["b1b2", "jSpecialist", "jShortTermScholar", "jResearchScholar"] },
    { id: "visitor", label: "Visitor", groups: ["visitor"] },
    { id: "exchange", label: "J-1", groups: ["exchange"] },
    { id: "work", label: "Work visas", groups: ["petition", "nationality"] }
  ]
};
