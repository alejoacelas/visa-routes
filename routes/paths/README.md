# Paths: what the evidence says about each way to bring a visitor

For a US host with given conditions, this folder answers two questions about each path to a visa: does anything in writing close it, and what should the host keep in mind when it approaches the decider. It holds data and a small evaluation module. The interface in `site/` reads both and adds nothing of its own to what they decide.

Nothing here is a probability we judged. A step shows a measured rate with its counts, or says "unknown" and why. A sponsor's stance on a condition is shown as the sourced statements behind it.

```
node build.mjs    # checks every quote against its saved copy, writes paths.json
node test.mjs     # 29 checks, including the motivating case
node site/check.mjs   # renders every page of the interface without a browser
```

```js
import { evaluate } from './evaluate.mjs';
const model = JSON.parse(fs.readFileSync('paths.json', 'utf8'));
const result = evaluate(model, { hostStaff: 'zero', hostWorkplace: 'residential', selfFunded: 'all' });
```

## The idea

**A path** is one way to get one kind of visa: a J-1 sponsor in one category (`ciee.research-scholar`), or a visa with no sponsor (`esta`, `o1a`, `h1b-cap-exempt`). There are 44 paths in 23 groups; a group is one sponsor or one visa.

**A path is a chain of steps, and each step has its own decider.**

| Kind of path | Steps |
|---|---|
| J-1 through a sponsor | the sponsor accepts the host → the visitor qualifies for the category → the consulate issues the visa → the border officer admits |
| Petition (O-1A, H-1B cap-exempt) | the host qualifies as petitioner or employer → USCIS approves → the consulate issues → the border admits |
| No petition (TN, E-3, H-1B1) | the host offers a qualifying paid job → the consulate or border officer decides |
| Visitor (ESTA, B) | the activity is one a visitor may do → authorisation or visa → the border admits |

**A measure** is the best count we have of how a step turns out: numerator, denominator, population, period and source. Ten exist, all for consulates, USCIS and ESTA. Every other step is `unknown` with the reason. No sponsor publishes how many hosts it accepts.

**A condition** is a fact about the host, the programme or the participants that some decider weighs: legal form, staff on site, where participants work, who pays. There are 20. Three kinds:

- `choice`: one answer.
- `cohort`: how many participants have a trait, answered `all`, `some` or `none`. Evidence is kept per subgroup (`with`, `without`).
- `groups`: nationality. Tick every group of countries expected.

Each condition has a `short` name for headings, and each answer a `phrase` that reads inside a sentence ("a house where visitors also live") and an `ask`: the question to put to a decider about that answer. The added wording says "visitors". The `question`, `detail` and option `label` texts come from the earlier tool and still say "participants".

Each condition also has an `ease`: how readily an organiser knows the answer. `known` (legal form, staff, site), `decision` (pay, supervisor, length of stay, fee budget) or `depends-on-visitors` (nationality, degree, funding), with a one-line `easeReason`.

**Evidence** is one sourced statement that bears on one condition for one or more answers. Every item has a source with a URL and a quote that `build.mjs` found in the saved copy.

| Type | What it is |
|---|---|
| `written-rule` | A sentence the decider or a regulator published. |
| `form-question` | A question on the decider's form. It shows the answer is collected, not which answer is accepted. |
| `precedent` | A named host where the sponsor placed a visitor (year, category, what its tax records show), or a count of such hosts. |
| `measured-rate` | A count of decisions. |
| `refusal-reason` | Reasons given in published appeal decisions. They show why petitions fail, not how often. |
| `reply` | A sponsor's answer to a question we asked. None yet. |

Each item has a direction: `closes` (states a rule this answer fails), `against`, `neutral`, `for` (a past case), `allows`.

Each item has an `origin`: `decider` for a sponsor's own statement, form, placement or reply; `general` for the regulations, State Department guidance and agency records, which bind every decider on that kind of path. "Research Scholars may stay five years" is allowed by the rules for everyone and says nothing in one sponsor's favour.

**Scope.** Each sponsor item records the J-1 categories its text covers. A rule written for interns and trainees never touches a scholar path's status; it is listed on that sponsor's scholar paths as `outOfScope`, so a reader sees it and sees that it does not apply. Where the text does not say which categories it covers (`scopeUnclear`), the item can count against an answer but cannot close a path.

## Status of a cell

A cell is one path and one answer to one condition. Its status is derived from the evidence, in this order:

1. If the sponsor has replied on this answer, the latest reply decides: `closed-in-writing`, `obstacle-in-writing` or `confirmed-by-reply`.
2. Otherwise the first of these that applies:

| Status | When |
|---|---|
| `closed-in-writing` | A written rule closes it: stated by this path's decider or a regulator, quoted verbatim, covering this category. |
| `obstacle-in-writing` | A written statement counts against it without settling it: hedged, unclear in scope, a recommendation, our reading of a rule, or stated by a sponsor that does not decide this path. |
| `obstacle-in-outcomes` | Nothing in writing, but a measured denial rate or appeal reasons went against hosts like this. |
| `accepted-in-writing` | A written rule allows it. |
| `precedent-exists` | The sponsor placed a visitor at a named host that matches this answer. |
| `asked-on-form` | The decider's form asks about it. |
| `addressed-in-writing` | The decider writes about it without saying which answer it accepts. |
| `silent` | Nothing found. Not the same as accepted. |

An obstacle outranks an acceptance, so a cell with both shows the obstacle and is marked `mixed`. Only a decider's own words can close a path or count as acceptance: where our saved copy is a summary of the page, `closes` is read as `against` and `allows` as `neutral`, and the item says so in `directionNote`.

**Too new to show.** Eighteen paths at nine sponsors began after the placement file ends in 2023: every category at AIC, AIFS, Cenet, Gravity, Intrax, SHRM and Stage-Global, plus IREX's Specialist and Pan Atlantic's Short-term Scholar. Each path's `precedents.coverage` says whether the file could show a placement there: `in-data`, `too-new-to-show`, `category-not-in-data` (the file has no Short-term Scholar rows) or `not-applicable`. A missing precedent on a too-new path says nothing about what the sponsor accepts.

## What `evaluate(model, answers)` returns

It is pure and works with any subset of answers, including none.

- `paths`: every path, ordered (rule below). Each has
  - `tier`: `open`, `closed-for-part` (closed for some participants or some nationality groups) or `closed-in-writing`, with `closedBy` naming the condition and the evidence;
  - `steps`: each with its decider, its `measure` (or `known: false` and `because`), and for each condition weighed there the cell status and evidence for the answer given;
  - `pointsToRaise`: answers to bring up with the decider, because the evidence is against, the decider asks or writes about it, or the decider is silent while others object in writing. Each carries `ask`: the questions drafted on its evidence, or the answer's default question (`askIsDefault`) when the decider is silent or the evidence has none. Each also carries `enquiry`, the state of any question already sent;
  - `openQuestions` and `closingAnswers`: what our reading leaves open and which answers would close the path, whatever was answered;
  - `precedents`, `fees` (with `withinBudget` when a fee budget was given, and `amountIs`: `published`, `published-in-part`, `estimated-from-other-sponsors` or `practitioner-estimate`), `practical` (contact channel, fees, maximum stay, the two-year home rule), `notes`.
- `groups`: one row per sponsor or visa. A group is closed only when every path in it is closed. Each has `cells`: its answered cells merged across its categories, with one `variant` per distinct status naming the paths it covers, so "closed for Research Scholar only" stays visible. Each also has `enquiry` (how many questions were sent, awaiting and answered) and `gaps`.
- `byAnswer[condition][answer]`: whether anyone has written on that answer (`anyoneWritten`), and which paths are `written`, `objecting`, `closing`, `favourable`, `silent` or `silentWhileOthersObject`. It covers every answer, not only those given.
- `unansweredInOrder` and `nextQuestion`: the questions still to ask, in the order to ask them (rule below).
- `unanswered`: conditions not yet answered, each with the paths every answer would close, most consequential first.

**Ordering rule.** Paths are ordered by what is written down, not by a product of probabilities:

1. paths nothing closes, then paths closed for part of the cohort, then paths closed in writing;
2. fewer answers with an obstacle in writing;
3. fewer answers with an obstacle in outcomes;
4. more answers accepted in writing, confirmed by reply or backed by a precedent;
5. fewer answers where this decider is silent while another objects in writing;
6. catalogue order.

Step measures never enter the order: a 2.8% refusal rate at one step and an unknown at another cannot be multiplied. With no answers, every path ties and the catalogue order is returned.

**Order of questions.** `unansweredInOrder` puts what the organiser knows first: `known`, then `decision`, then `depends-on-visitors`. Within a level: more paths that some answer would close among those still open, then more paths that weigh the condition; each row returns both counts. `unanswered` keeps the earlier order, by closing power alone.

## Schema of `paths.json`

| Key | Contents |
|---|---|
| `meta` | Counts and the ordering rule. |
| `statuses`, `evidenceTypes`, `directions`, `precedentCoverage` | The vocabularies, each with its meaning. |
| `conditions[]` | `id`, `about` (host, participants, programme), `kind`, `short`, `ease`, `easeReason`, `question`, `detail`, `options[]` (each with `label`, `phrase`, `ask`), `gaps[]`; for cohorts `subgroups[]` and `present` (which subgroups each answer implies). `feeBudget` has `comparedWith` and no cells. |
| `deciders{}` | `label`, `kind` (sponsor, agency, regulator, sponsor-class). |
| `measures{}` | `label`, `counts` (refused or denied), `numerator`, `denominator`, `rate`, `population`, `period`, `source`, `caveat`, sometimes `breakdown` (B visas by nationality; H-1B by nonprofit income band). |
| `groups[]` | `id`, `label`, `kind`, `contact`, `notes[]`, `paths[]`. |
| `paths[]` | `id`, `group`, `family` (which chain of steps), `category`, `label`, `decider`, `steps[]` (`id`, `label`, `decider`, `conditions[]`, and `measure` or `unknownBecause`), `cells`, `evidence[]`, `precedents`, `practical`, `notes[]`. |
| `paths[].cells[condition][answer]` | `status`, `evidence[]` (`id`, `direction` as it reads on this path, `origin`), `outOfScope[]`, `mixed`, `gaps[]`, and `enquiry` once a question has been sent (`state`, `dateAsked`, `question`, `dateAnswered`, `replies[]`). |
| `evidence{}` | `id`, `type`, `direction`, `origin`, `gaps[]`, `by`, `categories`, `scopeUnclear`, `condition`, `answers[]`, `text` (our plain statement, with any ambiguity), `quote`, `quoteIs` (`verbatim`, `our-summary`, `our-note`, `record`), `question` (what to ask), `source`, `alsoSources[]`, `date`, `dateKind`, `paths[]`, `outOfScopeOn[]`; precedents add `host`, `place`, `category`, `years`, `hostEvidence` or `aggregate`. |
| `enquiries[]` | One per row of `replies.csv`: `id`, `sponsor`, `categories`, `condition`, `answers`, `state` (`asked` or `answered`), `dateAsked`, `question`, `dateAnswered`, `reply` (evidence id). |
| `gaps[]` | Where the evidence is thin: `id`, `section`, `title`, `statement`, `settledBy`, `attachesTo` (`evidence`, `groups`, `paths`, `conditions`, `measures`, `steps`, `cells`). Each thing a gap qualifies lists it under `gaps`. |
| `origins`, `enquiryStates`, `easeLevels`, `feeAmounts` | More vocabularies, each with its meaning. |
| `sources{}` | `title`, `url`, `date`, `savedCopy` (path from the project folder). |
| `oldModel` | `accounting[]`: every rule of the earlier model and the evidence it became. `dropped[]`: what was not carried, and why. |

Ids are stable and readable: `ciee.research-scholar`, `shrm.no-residential`, `consular.j1`. A sponsor's rule appears as `against` on the any-sponsor intern path, because another sponsor may differ.

## Recording a question and its reply

One row of `replies.csv` is one question put to one sponsor about one condition. A cell is `not-asked` until a row covers it.

1. **When the question is sent**, add a row with `state` = `asked`, `date_asked`, `question_asked`, the sponsor, the condition and the answers it covers. Leave `date`, `direction`, `quote` and `source_url` empty. The cell shows "asked, awaiting answer" with the date; its status does not change.
2. **When the reply arrives**, fill the same row: `state` = `answered`, `date`, `direction`, `quote`, `summary`, `source_url`. The reply becomes an evidence item and decides the cell.
3. Run `node build.mjs`, `node test.mjs` and `node site/check.mjs`.

A row with no condition records a general enquiry to the sponsor; it counts in the sponsor's `enquiry` totals and marks no cell.

| Column | Value |
|---|---|
| `id` | Short and unique: `ciee-house-2027-01`. |
| `date` | Date of the reply, `YYYY-MM-DD`. The latest reply on a cell decides it. Empty while `asked`. |
| `sponsor` | Group id: `ciee`, `cenet`, `irex`, `cultural-vistas`, `iie`, `aic`, `shrm`, `intrax`, `stage-global`, `pan-atlantic`, `aifs`, `iaa`, `gravity`. |
| `categories` | `research-scholar; short-term-scholar; specialist`, or empty for all three. |
| `condition`, `answers` | A condition id and the answers the reply covers, separated by `;`: `hostWorkplace`, `residential`. |
| `direction` | `closes`, `against`, `neutral` or `allows`. Empty while `asked`. |
| `quote` | The sponsor's words, verbatim. |
| `summary` | One plain sentence, with any hedge the reply contains. |
| `question_asked`, `channel` | What was asked, and how (email, form, call). |
| `source_url` | Required once answered. The page or form the question went through, or a link to the saved reply. |
| `state` | `asked` or `answered`. Empty counts as answered. |
| `date_asked` | `YYYY-MM-DD`. Required while `asked`; keep it when the reply arrives. |

This folder is mirrored to a public repository. Leave out the name of the person who replied and anything they would not expect to see published.

## What was dropped from the earlier model

The earlier tool (`../engine.js`, `../data/`) multiplied judged numbers into an expected value per route. This model keeps its sources and its hard cuts and drops the numbers:

- **Base probabilities and multipliers.** "0.6 for a catalogue sponsor" and "0.5 for a residential site" were judgments. The statement behind each multiplier is kept as evidence; a multiplier with no statement behind it is gone.
- **Expected value, effort levels and their ranking.** They were products of those numbers.
- **Shares of participants.** Cohort questions take all, some or none.
- **The two-year home rule as a question.** It follows the stay; nobody weighs it. Kept as a practical fact.
- **Three hard cuts changed**, each because the quoted text did not support it:
  - "No US entity" closed all sixteen scholar routes on CIEE's sentence. It now closes only the sponsors that state it (CIEE, IA&A, Gravity).
  - Cultural Vistas' on-site supervisor line is in its 2023 sheet and absent from the 2026 one. Now an obstacle.
  - Stage-Global's one-employee line is in its Research Scholar section only. Its Specialist and Short-term Scholar paths stay open.

`oldModel.accounting` in `paths.json` lists every old rule and what became of it; `build.mjs` fails if one is missing. `GAPS.md` lists where the evidence is thin; `build.mjs` writes it from the `GAPS` list in `curation.mjs`, and `paths.json` carries the same list attached to what each gap qualifies.

## Files

`curation.mjs` is the hand-written input: conditions, chains of steps, evidence items and the accounting of old rules. `build.mjs` joins it with `replies.csv`, the placement analysis in `../sevis/hosts/`, the appeal and employer datasets in `../datasets/` and the sources in `../data/sources.json`. Vetting documents are checked against the committed notes in `../datasets/vetting/parts/` and, where the git-ignored full text is present, against that too.
