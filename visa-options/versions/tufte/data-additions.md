# Proposed additions to the data (Tufte version)

Nothing in `data/` or `scripts/` was edited and no new web research was done. These are fields the layout needed and had to supply itself, plus gaps and inconsistencies it made visible.

## 1. Numbers for charts (now hand-read into `versions/tufte/derived.js`)

Add numeric fields beside the text so pages can draw them. Values below come from the cells named, so their sources are those cells' sources.

| Option | Stay, months (`timeMin`, `timeMax`) | Weeks to arrival (`arriveWeeks`) | Fees + insurance, $ (`moneyTotal`) |
| --- | --- | --- | --- |
| esta | 0–3 | 0–0.4 | 41 |
| b1b2 | 0–6 (rule allows 12) | 2–52+ | 185–435 (bond not counted) |
| jSpecialist | 0.7–12 | 8–14 | 2,200–3,600 |
| jShortTermScholar | 0–6 | 8–14 | 2,200–3,800 |
| jResearchScholar | 0.7–60 | 8–14 | 2,200–3,800 |
| jInternTrainee | 0.7–12 (Trainee 18) | 8–14 | 1,900–3,700 |
| o1a | 0–36 | 8.7–17.4 premium; 52+ regular | 6,000–19,000 |
| h1bCapExempt | 0–36 | 6–12 | 1,200; 51,200 with six months' wages |
| tn | 0–36 | 0 (Canadians) | 50–185, salary unquantified |
| e3 | 0–24 | 3–8 | 315; 50,315 with wages |
| h1b1 | 0–12 | 3–8 | 205; 50,205 with wages |

Also a `startDate` in `meta` (the page assumes 1 Jan 2027 from "from January 2027") so "weeks left" can be computed from `meta.checked`.

## 2. Gaps the charts expose (not researched)

- TN for Mexicans: no number for the consular wait, so the arrival bar shows Canadians only.
- TN: no salary figure, so the fee bar shows fees only while H-1B, E-3 and H-1B1 show about $50K wages.
- Legal fees for H-1B, TN, E-3 and H-1B1 are `unverified` ("not researched"), so their fee totals omit lawyers while O-1A's includes them.

## 3. Labels the data lacks

- `sourceKinds`: a display name and letter per kind (the page uses Law L, Agency guidance G, Sponsor policy S, Practitioner P, Our reading R, Unverified U).
- `visas`: a short name per option (the page uses ESTA, B-1/B-2, J Specialist, J Short-term, J Research, J Intern/Trainee, O-1A, H-1B exempt, TN, E-3, H-1B1).
- `fpi-host.json`: `scenario: "both"` is not defined; the page reads it as "A and B" and counts those six requirements under both. Verdict words (`meets`, `gap`, `unknown`) have no definitions; the page wrote its own.

## 4. Inconsistencies seen while laying it out

- `valueSets.integrityFee.legislated-not-collected` says consulates "were not collecting it", while the B-1/B-2, O-1A, H-1B, E-3 and H-1B1 cells with that value say "collection reports conflict".
- `tn.moneyIntegrity` has value `not-a-visa`, but its text says Mexicans owe $250 if collected; the value fits Canadians only.
- The brief says 13 value sets; the data has 17 (one per question that uses one).
- `desk-note` sources link to a `file:///Users/alejo/...` path that only opens on this Mac.
