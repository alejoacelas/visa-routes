# Proposed additions to the data

Nothing in `data/` or `scripts/` was changed. These are gaps the grid layout exposed.

## 1. New fact: Canadians need no visa (affects the nationality filter)

With "Citizen of: Canada" selected, the B-1/B-2, J-1, O-1A and H-1B columns still say "consulate in home country, interview" and count the $185 visa fee and the $250 integrity fee. For Canadians that is wrong: only TN says so today.

- Source kind: law. 8 CFR 212.1(a)(1), eCFR as of 2026-12-01, fetched 5 Dec 2026 from `https://www.ecfr.gov/api/versioner/v1/full/2026-12-01/title-8.xml?part=212&section=212.1`.
- Exact quote: "A visa is generally not required for Canadian citizens, except those Canadians that fall under nonimmigrant visa categories E, K, S, or V as provided in paragraphs (h), (l), and (m) of this section and 22 CFR 41.2."
- Proposed use: a note in `natApply`, `moneyGov`, `moneyIntegrity` and `arriveWeeks` for b1b2, the four J-1 options, o1a and h1bCapExempt.
- Not verified today (our reading): that a Canadian J-1 still needs the DS-2019 and SEVIS fee, and a Canadian O-1 or H-1B still needs the approved USCIS petition, both shown at the port of entry.

## 2. Structure the page needs and currently works around

- **`patterns[].questions`**: which rows each pattern is about. The page already reads this field and fades the other rows when a pattern is clicked; today it can only highlight columns. Proposed values, in pattern order: 1 `doHouseHelp`; 2 `doHouseHelp`; 3 `fileWho`, `fileFpi`; 4 `fileHost`, `moneyFunding`; 5 `moneyFunding`; 6 `timeMax`, `fileWho`; 7 `natApply`; 8 `whoIntent`; 9 `natBan`; 10 `moneyIntegrity`; 11 `moneyInsurance`; 12 `natHome`; 13 `natCap`.
- **Eligible countries per option**: e.g. `visas[].countries` for TN, E-3 and H-1B1, and a flag for which of them are Visa Waiver countries. The page parses the countries from the option names and hard-codes Australia, Chile and Singapore as Visa Waiver members (consistent with the `esta.natWho` detail).
- **Travel-ban country lists** as data, so the nationality filter can offer country names instead of "partial ban" and "full ban". Both lists are already in the `claim` text of sources `ban-full-list` and `ban-partial-list` (NAFSA summary, kind practitioner); Turkmenistan is listed as immigrants only.
- **Host verdict definitions** (`meets`, `unknown`, `gap`) in `HOST_DATA`. The page uses its own wording: "FPI meets the requirement as it is today", "Public sources do not settle it", "FPI does not meet the requirement today".
- **A short trust level per practical question** (e.g. `trust.level: "medium / low"`). The page extracts the words high, medium, low and "our reading" from `trustLevel`.
- **`NOTES.md` conflicts and gaps inside `data.js`**. A page opened from `file://` cannot read the Markdown file, so the 13 source conflicts are not shown anywhere on the page.

## 3. Questions for the fact-check

- Four J-1 Intern/Trainee cells (`moneyWhoPays`, `moneyTotal`, `arriveSteps`, `arriveWeeks`) have fit `na` but carry real answers (for example "About $1,900–$3,700 for six months"). The fit scale defines `na` as "the question does not apply to this option". If the intent is "moot because the option is blocked", `blocked` or a separate value would read more clearly in the grid.
- The data has 17 answer types (`valueSets`), not 13. The page counts them from the data.
