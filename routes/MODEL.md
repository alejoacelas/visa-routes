# Routes model

`scripts/build-data.mjs` is the source of truth. The interface is in `app/` and is described in `DESIGN.md`; changes made to the model for it are in `CHANGES.md`. It writes `data/premises.json` (the questionnaire), `data/routes.json` (categories and routes) and `data/sources.json` (every cited source), and fails if a source id is unknown or a quote added here is missing from its saved copy. `engine.js` scores answers. `node test.mjs` runs two cases and the checks; `node test.mjs --json` prints the example's full output.

## Questions and answer shapes

There are 21 questions. Each has the shape that is quickest to answer and still drives the routes.

| Shape | Questions | Answer |
|---|---|---|
| Choice | legal form, H-1B cap exemption, host does research, staff at the site, site, supervisor, host pay, work for the host, main activity, field | One option. |
| Range, then an optional exact number | years operating, fee budget, length of stay | A range. An exact number is offered only inside a range where it would change a route. |
| Level | eligible to seek B admission without a new visa, degree holders, recent J visa, two-year home rule, intend to stay, extraordinary ability, self-funded | None, a few, about half, most or all, counted as 0, 15, 50, 85 and 100% of participants. An exact share is also accepted. |
| Groups expected | nationalities | The groups ticked, each optionally with "a few", "about half" or "most". |

Any answer except the groups question can be several options: "one of these, not the others". Options keep their base rates among the ones chosen; several levels are averaged.

A question uses a range with an exact number only when some rule's cut-point falls inside a range. Staff and host pay have cut-points only at the range edges, so they are plain choices.

### Visitor admission with existing documents

Count eligible people once across usable B visas and visa-exempt B passports. Check restriction exceptions individually. This route and the new B application route partition the cohort before the application step. Both share the same visit-purpose, compensation, admission and duration assumptions. Only the new application route faces consular fees, refusal estimates and the bond screen. Among those still needing a visa the estimate uses the overall nationality mix. If existing documents cluster by nationality, score the subgroups separately. ESTA is an independent alternative for some of the same people. Route scores cannot be added to find the number of distinct participants.

### Participant mix (nationalities)

The eight groups partition all countries, so each participant is in exactly one: Visa Waiver countries (other than the next two), Australia, Chile or Singapore, Canada or Mexico, B-visa bond countries, partial-ban countries, full-ban countries, and anywhere else. Each group has a weight, the share assumed when the question is unanswered; the weights sum to 1.

The rules read seven shares: citizens of Visa Waiver countries, of Canada or Mexico, of Australia, of Chile or Singapore, of bond countries, of partial-ban and of full-ban countries. Australians, Chileans and Singaporeans count as Visa Waiver citizens too. The engine derives the shares from the answer (`mixShares`):

1. A group that is not ticked counts as nobody.
2. A ticked group with a stated level takes that share. If stated shares sum to more than 100% they are scaled to sum to 100%.
3. The ticked groups with no stated level split what is left in proportion to their weights.
4. If every ticked group has a stated level and they sum to less than 100%, the rest is taken as "anywhere else".

Ticking Visa Waiver countries and anywhere else gives 0.37 / (0.37 + 0.45) = 45% Visa Waiver citizens. Step 3 assumes the ticked groups appear in the proportions seen among visiting researchers at universities, which is the only data there is. The level is there for when that is wrong.

### What was merged or dropped, and why

- **Time on site** is gone. "No US site" and "less than 60% of time on site" removed the same 17 J-1 routes and nothing else, so they are one answer to the site question: "mostly away from any host site".
- **Students and new graduates** is gone. It moved one route (Intern/Trainee) by under a tenth of a point with nothing answered. Intern/Trainee eligibility now reads the degree share: degree holders count as eligible, and half of the rest are assumed to be current students (judgment).
- **Government funding and the Skills List** are one question, the two-year home rule, because both feed the same term and neither is quick to answer alone.
- **Outside funding** is asked as its opposite, the share living only on their own money, which is what sponsors ask.
- **Legal form** lost "college, university or government body": the separate H-1B cap exemption question distinguishes qualifying employers and jobs, including qualifying work for another institution.
- **Staff at the site** lost "25 or more": no rule separates it from "5 or more". The site visit for hosts under 25 staff is an up-front cost, which the model ignores.

## Formulas

**Probability** that a route works out:

    probability = base x product over premises of factor(premise)

- `base` is the probability when every premise is favourable.
- Each rule reads one premise. A hard rule gives factor 0 for the answers it names and carries the quoted rule. A soft rule gives a factor between 0 and 1 and is a judgment.
- Answered premise: the factor for that answer. Unknown premise: the average factor over the premise's base rates, so premises are treated as independent.
- A threshold answered as a band is read as equally likely anywhere in the band. When a rule's cut-point falls inside the band, the factor is partial and the engine lists the premise under `needsExact`.
- Cultural Vistas uses its published sponsor tiers and $60 insurance per started month. For each possible stay, the engine caps the priced months at the category maximum and tests the budget before crediting coverage. It averages over stay lengths within a band. Other J routes still use six-month estimates.

**Value** if it works out:

    value = stay coverage x participant share
    stay coverage = min(1, longest stay the category allows / intended stay)
    participant share = product of the route's terms

Terms: `only` (a nationality or ability share), `lose` (1 minus weight x share, for groups that are refused or gain less), `scale` (a visa issuance rate). Unknown shares use their base-rate mean. A term with `given` applies only for certain answers to another premise: the self-funding loss applies only when the host pays nothing.

**Expected value** = probability x value. **Priority** = expected value / effort weight (act alone 1, published form 1.5, named email 2, lawyer 3, no known contact 4). Routes are listed by priority; effort changes nothing else.

**A route with several categories** (a sponsor offering Research Scholar, Short-term Scholar and Specialist) is scored on the category with the highest expected value, and is blocked only if all are blocked.

**Question score**, for each unanswered premise:

    score = sum over possible answers of P(answer) x sum over routes of |EV(route | answer) - EV(route now)|

P(answer) is the base rate. A share is tried at 0, its mean and 1, with weights (1-m)/2, 1/2 and m/2, which keep the mean. The nationality question's score is the sum of its seven shares.

**Answer comparison**, for each answered question (`rankAnswers`, shown in the Blockers view):

    total(answer) = sum over routes of EV with that answer, the other answers as stated
    lead = total(as stated) - total(best other answer)

A negative lead is what the stated answer costs against the best answer; a positive lead is how far it is ahead of the next-best. It is one net number: routes an alternative opens and routes it closes are added together. The options are the question's answers; for nationalities they are "everyone from this group". An exact number, several options or a nationality mix is compared as stated.

**Blocker score**, for each answered premise (`rankBlockers`; the interface uses only `blocks` from it since 6 Dec 2026, because regain overstates what any one answer can do):

    regain = sum over routes of max(0, best EV under any other answer - EV now)

Each route is compared with the answer that suits it best, because one answer can open some routes and close others: paying a salary opens work visas and closes visitor routes. `blocks` lists the routes the answer blocks outright, and `bestSingleAnswer` gives the one alternative that raises the total most. `alternatives` gives, for every other answer, the expected value gained, the expected value lost and the routes changed.

## When a route is split

One route per visa category. A J-1 sponsor gets its own route when it takes outside hosts for a scholar or specialist category and publishes enough (host terms, fees, a form or contact) that its probability, cost or effort differs from the category's. Thirteen sponsors qualify. The three "sponsor not listed here" routes hold the rest of each category at a low base probability and the highest effort. Intern/Trainee is one route: about 78 umbrella sponsors apply near-identical rules, so the outcome turns on the host.

A premise is kept only if some rule or term uses it; the build fails otherwise. US state of incorporation, for example, is not asked.

## Judgment calls

Every number is marked `judgment` with a reason, or carries source ids. The ones that move results most:

- **Base probabilities.** 0.85 for sponsors that name hosts like these and have a form (Cenet, Cultural Vistas, CIEE, Intrax); 0.8 where something is weaker (IIE, IREX, AIC, SHRM, IA&A); 0.6 to 0.65 for Stage-Global (designation unconfirmed), Pan Atlantic and Gravity; 0.4 for AIFS (new, waitlist); 0.15 to 0.2 for unlisted sponsors; 0.85 to 0.9 for visitor routes; 0.75 to 0.8 for work visas.
- **No staff** multiplies a J-1 scholar or specialist route by 0.7, or by 0.5 to 0.6 where the sponsor says something about staff. See the tally below. It was 0.5 (0.3 to 0.5 by sponsor) with nothing published behind it.
- **Host does no research** 0.7 for Research Scholar and 0.75 for Short-term Scholar, from the tally below; the three sponsors that require a research-active host keep their own rule (a hard cut, 0.4 and 0.3). It was 0.5 and 0.6.
- **Residential site** 0.5 where the sponsor says nothing, 0.2 to 0.4 where it excludes home offices for some category, 0.2 for Intern/Trainee.
- **No on-site supervisor** 0.3, or a hard cut where the sponsor requires one; **general help for the host** 0.5 on J-1.
- **Activity fit.** Research counts 0.7 for Specialist and 0.6 for Short-term Scholar; training and other work count 0.3 to 0.6.
- **People who intend to stay** lose a quarter of their value on every route that needs intent to leave; those subject to the two-year home rule lose half on J-1.
- **Self-funded participants** lose 0.2 on J-1 routes unless the sponsor states its position: of the five sponsors that do, one refuses them.
- **Intern/Trainee eligibility**: half of the participants without a degree are assumed to be students.
- **Levels** stand for 0, 15, 50, 85 and 100%.
- **Nationality weights** when a group is ticked without a level (see Participant mix).
- **Issuance rates** default to B 0.72, J-1 0.89 and TN 0.7. The B route accepts counts by nationality for the subset expected to proceed with new applications. It weights State’s FY2025 adjusted refusal rates by those counts.
- **Base rates for unknown answers** are nearly all judgment: no data describes hosts outside universities.
- **Six-month fees** remain estimates for J-1 routes other than Cultural Vistas. The generic scholar estimate is $3,000.
- **Effort weights.**

## What the sponsor scans say

Counted from `../visa-options/sponsors/scans-summary.csv` (124 sponsors) for the 13 sponsors that have their own route, which are the ones that take outside hosts for scholar or specialist categories. Each row cites the scan lines in the rule's sources.

| Question | Sponsors that state a position | What they say | Used as |
|---|---|---|---|
| Minimum staff for a scholar or specialist host | 9 of 13 | 8 set none (Cultural Vistas, CIEE, IIE, IREX, SHRM, Intrax, IA&A, Pan Atlantic); Stage-Global requires one full-time employee on location for research scholars. Cultural Vistas recommends five in an employer article. Cenet asks for "resources and staff", Intrax assesses "human resources". | No staff: 0.7 in general; Cenet and Intrax 0.6; Cultural Vistas 0.5, and 0.85 for one to four; Stage-Global a hard cut for Research Scholar. One to four staff: no penalty elsewhere. |
| Must the host do research? | 13 of 13 name host types | 10 name hosts that are not research organisations (companies, law firms, museums, nonprofits); SHRM, IREX and AIFS require research activity. | No research: 0.7 (Research Scholar), 0.75 (Short-term Scholar); SHRM hard cut, IREX 0.4, AIFS 0.3. |
| Home office or residence as the site, scholar categories | 3 of 13 | CIEE, Stage-Global (research scholars) and Gravity exclude home offices. Cultural Vistas, Intrax and AIFS exclude them for interns and trainees only. Nobody addresses a house where participants live and work. | Residential: CIEE 0.35, Stage-Global 0.3, Gravity 0.2, AIFS 0.2, Cultural Vistas and Intrax 0.4, others 0.5. |
| Home office or residence, Intern/Trainee | at least 13 sponsors | All exclude home offices, personal residences or residential facilities. | Residential: 0.2. |
| Visitors living only on their own money, scholar categories | 5 of 13 | Cenet, IREX, Intrax and IA&A accept them with proof of funds; IIE refuses. | 0.2 loss in general; no loss at the four; full loss at IIE. |

The staff and research numbers are still judgments: the tally says how many sponsors have a rule, not how a sponsor without one decides. They moved because the tally shows the old numbers assumed rules that most sponsors do not have.

## Known gaps

- **Time is not modelled**: lead times, the January 2027 AIFS start, and consular waits.
- **Premises are independent.** A host with no staff is also less likely to have a supervisor; the model multiplies both.
- **Routes are summed as if independent**, as `AGENTS.md` asks. The 16 J-1 routes therefore dominate question scores: premises that cut every J-1 route rank above host pay, which ranks 9th of 21 with nothing answered.
- **One category per route for all participants.** A sponsor could place some people as Specialists and others as Research Scholars.
- **Blockers are relaxed one at a time.** A route blocked by two answers shows no regain for either; `blocks` still lists it.
- **Not modelled as routes:** Amideast (Middle East and North Africa participants only), the host becoming a sponsor itself, J-1 Professor, university affiliation, O-1B, cap-subject H-1B, and contacts the organisation already has.
- **Wage cut-points** ($60,000 and $100,000) come from San Francisco pay for one occupation.
- **B visa bonds.** The model excludes any stated share of bond-only participants who cannot proceed, alongside the separate full- and partial-ban groups. With this share unknown, the score assumes everyone in the bond-only group can proceed. It uses no issuance-volume decline as an individual refusal probability.
- **H-1B legal fees** were not researched and are left out of its cost.
- **19 statements of fact have no source.** They are marked "no source" where they appear; `node scripts/build-data.mjs --unsourced` lists them. Statements that something is absent ("states no minimum", "publishes no fees") are counted as our findings, since no quote can show an absence.
- **Intern and Trainee are merged**; degree holders are counted as Trainee-eligible without checking the year of work abroad, and students are not asked about.
- **A ticked nationality group without a level** takes its share from the mix of scholars at US universities, which may not fit a given programme.
- **The B-1 honorarium exception** and travel-ban exemptions for people who already hold visas are left out.
