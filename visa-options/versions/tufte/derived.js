// Numbers behind the three bar charts in "The options at a glance".
//
// The data in ../../data/ holds these facts only as text, so each number here was read by hand
// from the answers named in `from`. tufte.js draws a bar only while the current text of those
// answers still equals `from`. When a fact-check edit changes the text, the bar is withheld and
// the row says so, until the numbers here are updated to match.
//
// lo/hi: the range drawn as a solid bar. soft: a further, less certain reach drawn as a thin line.
// wages: fees plus the wages an employer would have to pay over six months (hollow mark).
window.TUFTE_CHARTS = {
  // First day of the residency in the scenario ("from January 2027").
  startDate: "2027-01-01",

  stay: {
    axisMax: 12, // months shown; longer stays run off the right edge
    need: 6,     // January to June
    rows: {
      esta:              { from: { timeMin: "None",    timeMax: "90 days per entry" }, lo: 0, hi: 3 },
      b1b2:              { from: { timeMin: "None",    timeMax: "Usually 6 months per entry; up to 1 year by rule" }, lo: 0, hi: 6, soft: 12 },
      jSpecialist:       { from: { timeMin: "3 weeks", timeMax: "12 months" }, lo: 0.7, hi: 12 },
      jShortTermScholar: { from: { timeMin: "None",    timeMax: "6 months; the rule's intro still says 4" }, lo: 0, hi: 6 },
      jResearchScholar:  { from: { timeMin: "3 weeks", timeMax: "5 years" }, lo: 0.7, hi: 60 },
      jInternTrainee:    { from: { timeMin: "3 weeks", timeMax: "12 months (Intern), 18 months (Trainee)" }, lo: 0.7, hi: 12, soft: 18 },
      o1a:               { from: { timeMin: "None",    timeMax: "Up to 3 years initially" }, lo: 0, hi: 36 },
      h1bCapExempt:      { from: { timeMin: "None",    timeMax: "Up to 3 years per approval" }, lo: 0, hi: 36 },
      tn:                { from: { timeMin: "None",    timeMax: "3 years per admission" }, lo: 0, hi: 36 },
      e3:                { from: { timeMin: "None",    timeMax: "2 years" }, lo: 0, hi: 24 },
      h1b1:              { from: { timeMin: "None",    timeMax: "1 year" }, lo: 0, hi: 12 }
    }
  },

  arrive: {
    axisMax: 18, // weeks shown
    rows: {
      esta:              { from: { arriveWeeks: "Days" }, lo: 0, hi: 0.4 },
      b1b2:              { from: { arriveWeeks: "2 weeks to 12+ months, set by the consulate's queue" }, lo: 2, hi: 52 },
      jSpecialist:       { from: { arriveWeeks: "About 8–14 weeks; a 1 Jan start is already unlikely" }, lo: 8, hi: 14 },
      jShortTermScholar: { from: { arriveWeeks: "About 8–14 weeks; a 1 Jan start is already unlikely" }, lo: 8, hi: 14 },
      jResearchScholar:  { from: { arriveWeeks: "About 8–14 weeks; a 1 Jan start is already unlikely" }, lo: 8, hi: 14 },
      jInternTrainee:    { from: { arriveWeeks: "About 8–14 weeks after a host is approved" }, lo: 8, hi: 14 },
      // Premium processing: 2-4 months. Regular processing ("over a year") is the thin line.
      o1a:               { from: { arriveWeeks: "About 2–4 months with premium; over a year without" }, lo: 8.7, hi: 17.4, soft: 56 },
      h1bCapExempt:      { from: { arriveWeeks: "About 6–12 weeks with premium processing" }, lo: 6, hi: 12 },
      // Canadians only. The wait for Mexicans is the consulate's queue and has no number in the data.
      tn:                { from: { arriveWeeks: "Same day (Canadians); consular wait (Mexicans)" }, lo: 0, hi: 0 },
      e3:                { from: { arriveWeeks: "About 3–8 weeks" }, lo: 3, hi: 8 },
      h1b1:              { from: { arriveWeeks: "About 3–8 weeks" }, lo: 3, hi: 8 }
    }
  },

  fees: {
    axisMin: 10, axisMax: 100000, // dollars, logarithmic
    rows: {
      esta:              { from: { moneyTotal: "About $41" }, lo: 41, hi: 41 },
      // $185, or $435 if the $250 integrity fee is collected. The bond is refundable and not drawn.
      b1b2:              { from: { moneyTotal: "$185 (+$250 if collected; + bond for 50 countries)" }, lo: 185, hi: 435 },
      jSpecialist:       { from: { moneyTotal: "About $2,200–$3,600 for six months" }, lo: 2200, hi: 3600 },
      jShortTermScholar: { from: { moneyTotal: "About $2,200–$3,800 for six months" }, lo: 2200, hi: 3800 },
      jResearchScholar:  { from: { moneyTotal: "About $2,200–$3,800 for six months" }, lo: 2200, hi: 3800 },
      jInternTrainee:    { from: { moneyTotal: "About $1,900–$3,700 for six months" }, lo: 1900, hi: 3700 },
      o1a:               { from: { moneyTotal: "About $6,000–$19,000 with a lawyer" }, lo: 6000, hi: 19000 },
      h1bCapExempt:      { from: { moneyTotal: "About $1,200 in fees plus ~$50K wages for six months" }, lo: 1200, hi: 1200, wages: 51200 },
      // The salary has no number in the data, so only the fees are drawn.
      tn:                { from: { moneyTotal: "$50–$185 in fees, plus a salary" }, lo: 50, hi: 185 },
      e3:                { from: { moneyTotal: "$315 in fees plus ~$50K wages for six months" }, lo: 315, hi: 315, wages: 50315 },
      h1b1:              { from: { moneyTotal: "$205 in fees plus ~$50K wages for six months" }, lo: 205, hi: 205, wages: 50205 }
    }
  }
};
