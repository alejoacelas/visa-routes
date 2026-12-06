# Routes model

`scripts/build-data.mjs` is the source of truth. The interface is in `app/` and is described in `DESIGN.md`; changes made to the model for it are in `CHANGES.md`. It writes `data/premises.json` (the questionnaire), `data/routes.json` (categories and routes) and `data/sources.json` (every cited source), and fails if a source id is unknown or a quote added here is missing from its saved copy. `engine.js` scores answers. `node test.mjs` runs two cases and the checks; `node test.mjs --json` prints the example's full output.

## Formulas

**Probability** that a route works out:

    probability = base x product over premises of factor(premise)

- `base` is the probability when every premise is favourable.
- Each rule reads one premise. A hard rule gives factor 0 for the answers it names and carries the quoted rule. A soft rule gives a factor between 0 and 1 and is a judgment.
- Answered premise: the factor for that answer. Unknown premise: the average factor over the premise's base rates, so premises are treated as independent.
- A threshold answered as a band is read as equally likely anywhere in the band. When a rule's cut-point falls inside the band, the factor is partial and the engine lists the premise under `needsExact`.
- Per-visa fees are one more hard rule: blocked if the fee budget is below the route's fees for a six-month stay.

**Value** if it works out:

    value = stay coverage x participant share
    stay coverage = min(1, longest stay the category allows / intended stay)
    participant share = product of the route's terms

Terms: `only` (a nationality or ability share), `lose` (1 minus weight x share, for groups that are refused or gain less), `scale` (a visa issuance rate). Unknown shares use their base-rate mean. A term with `given` applies only for certain answers to another premise: the self-funding loss applies only when the host pays nothing.

**Expected value** = probability x value. **Priority** = expected value / effort weight (act alone 1, published form 1.5, named email 2, lawyer 3, no known contact 4). Routes are listed by priority; effort changes nothing else.

**A route with several categories** (a sponsor offering Research Scholar, Short-term Scholar and Specialist) is scored on the category with the highest expected value, and is blocked only if all are blocked.

**Question score**, for each unanswered premise:

    score = sum over possible answers of P(answer) x sum over routes of |EV(route | answer) - EV(route now)|

P(answer) is the base rate. A share is tried at 0, its mean and 1, with weights (1-m)/2, 1/2 and m/2, which keep the mean. The nationality question's score is the sum of its eight shares.

**Blocker score**, for each answered premise:

    regain = sum over routes of max(0, best EV under any other answer - EV now)

Each route is compared with the answer that suits it best, because one answer can open some routes and close others: paying a salary opens work visas and closes visitor routes. `blocks` lists the routes the answer blocks outright, and `bestSingleAnswer` gives the one alternative that raises the total most. `alternatives` gives, for every other answer, the expected value gained, the expected value lost and the routes changed.

## When a route is split

One route per visa category. A J-1 sponsor gets its own route when it takes outside hosts for a scholar or specialist category and publishes enough (host terms, fees, a form or contact) that its probability, cost or effort differs from the category's. Thirteen sponsors qualify. The three "sponsor not listed here" routes hold the rest of each category at a low base probability and the highest effort. Intern/Trainee is one route: about 78 umbrella sponsors apply near-identical rules, so the outcome turns on the host.

A premise is kept only if some rule or term uses it; the build fails otherwise. US state of incorporation, for example, is not asked.

## Judgment calls

Every number is marked `judgment` with a reason, or carries source ids. The ones that move results most:

- **Base probabilities.** 0.85 for sponsors that name hosts like these and have a form (Cenet, Cultural Vistas, CIEE, Intrax); 0.8 where something is weaker (IIE, IREX, AIC, SHRM, IA&A); 0.6 to 0.65 for Stage-Global (designation unconfirmed), Pan Atlantic and Gravity; 0.4 for AIFS (new, waitlist); 0.15 to 0.2 for unlisted sponsors; 0.85 to 0.9 for visitor routes; 0.75 to 0.8 for work visas.
- **No staff.** Halves a J-1 scholar route (0.3 to 0.5 by sponsor). No sponsor publishes a minimum for these categories, so this is the least supported large number.
- **Residential site** 0.2 to 0.5; **no on-site supervisor** 0.3, or a hard cut where the sponsor requires one; **general help for the host** 0.5 on J-1; **host does no research** 0.5 to 0.6 for scholar categories.
- **Activity fit.** Research counts 0.7 for Specialist and 0.6 for Short-term Scholar; training and other work count 0.3 to 0.6.
- **People who intend to stay** lose a quarter of their value on every route that needs intent to leave; those subject to the two-year home rule lose half on J-1.
- **Self-funded participants** lose 0.2 on J-1 routes unless the sponsor states its position.
- **Issuance rates** are worldwide averages: B 0.72, J-1 0.89, TN 0.7.
- **Base rates for unknown answers** are nearly all judgment: no data describes hosts outside universities.
- **Fees** are for a six-month stay; J-1 routes without published fees use $3,000.
- **Effort weights.**

## Known gaps

- **Time is not modelled**: lead times, the January 2027 AIFS start, and consular waits.
- **Premises are independent.** A host with no staff is also less likely to have a supervisor; the model multiplies both.
- **Routes are summed as if independent**, as `AGENTS.md` asks. The 16 J-1 routes therefore dominate question scores: premises that cut every J-1 route rank above host pay, which ranks 9th of 21 with nothing answered.
- **One category per route for all participants.** A sponsor could place some people as Specialists and others as Research Scholars.
- **Blockers are relaxed one at a time.** A route blocked by two answers shows no regain for either; `blocks` still lists it.
- **Not modelled as routes:** Amideast (Middle East and North Africa participants only), the host becoming a sponsor itself, J-1 Professor, university affiliation, O-1B, cap-subject H-1B, and contacts the organisation already has.
- **Wage cut-points** ($60,000 and $100,000) come from San Francisco pay for one occupation.
- **B visa refusals by nationality** run from under 10% to over 60%; the model uses the average plus the bond-country cut.
- **H-1B legal fees** were not researched and are left out of its cost.
- **Intern and Trainee are merged**; degree holders are counted as Trainee-eligible without checking the year of work abroad.
- **The B-1 honorarium exception** and travel-ban exemptions for people who already hold visas are left out.
