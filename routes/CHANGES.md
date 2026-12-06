# Changes to the model, data and engine made for the interface

Each entry says what changed and why. Formulas and scores are unchanged unless an entry says otherwise.

## Data (`scripts/build-data.mjs`)

- **Short names.** Every premise, nationality group and route has a `short` name, and long answer labels have one too. The interface names premises and routes in chips, board rows and the blockers table, where the full question does not fit. The build fails if a premise or nationality group has none.
- **Term labels.** Every participant-share term has a `label` ("Travel-ban citizens", "Visas issued"). A term had only an id and a reason, so the value chain had nothing to call each line. The build fails if a term id has no label.
- **Next step per effort level.** `effortLevels[*].action` ("Send the host form", "Ask a lawyer"). The plan view needs a verb for each route's next step.
- **Nationality question asks for percentages.** Its detail said "a share from 0 to 1"; the interface takes percentages. The engine still receives 0 to 1.

- **Saved copies for every source.** 49 sources copied from `visa-options` had no saved copy, so their raw text could not be opened. The build now gives each one the file in `../sources/` that was saved from the same URL and contains the quote, and marks it `localFileMatchedBy`. All 227 sources now open to raw text; 226 have a quote and the interface finds each one in its saved copy.
- **One citation corrected.** `cfr62.10funds` cited 22 CFR 62.10(a)(1), but its quote ("Possess adequate financial resources ...") is in 22 CFR 62.12(b)(1)(ii). The title and URL are corrected in this folder's build (`CORRECTED`). The same entry in `visa-options/data/visas.json` still has the old citation; that folder belongs to another thread.

## Engine (`engine.js`)

- Each scored term carries its `label`, each `blockedBy` entry carries the rule's `basis`, and each route's `effort` carries the `action`, so the interface can name them.
- **`rankBlockers` returns `alternatives`.** For every other answer to a stated premise: the expected value it adds (`gain`), the expected value it takes away (`loss`), and the routes it changes. `regain` credits each route with its best answer, so it hid the cost of an answer that opens some routes and closes others: for the example, paying a salary showed +27 points and did not show the 21 points lost with the two visitor routes. `regain` and the order of blockers are unchanged.

## Computed in the interface (`app/app.js`)

- **Whether an exact number matters.** For the highlighted range the interface evaluates the model at several points in the range and names the routes whose expected value differs. The engine's `needsExact` covers rule cut-points only; the length of stay also changes value continuously, which this catches.
- **The exact number is optional and sits in the row.** Picking a range used to open a "type the exact number, then Confirm" step, which read as mandatory. Now picking a range answers and moves on; the highlighted row carries a field for the number, and Enter with a number in it answers with the number. A number outside the highlighted range is accepted and counted in the range it falls in, and the hint says so. Only a range in which the exact number would change some route offers the field.
- **Question bars.** A question's bar is its engine score divided by the top score with nothing answered. Scores and order are the engine's.
- **Changes under a twentieth of a point** are not shown as changes.
- **Answers are listed best first.** For each answer the interface sums expected value over all routes with that answer given, and lists the answers from the highest sum down; sums within a twentieth of a point tie and keep the data's order. The user asked that the first option be the one to hope for. The number shown beside each answer is its sum minus the best answer's, in points; the best answer shows "+0". The count of routes each answer removes is no longer printed: the hollow cells in the strip show it.
- **Answer strips use stretched shading.** The strips of one question are shaded on a scale from the lowest to the highest expected value among the routes that differ between its answers (raised to the power 1.5), so the gap between answers is visible. This changes shading only; the board, the header strip and every number are true values.
- **The definition toggle is named "Definition".**

## Tests (`test.mjs`)

- The example case moved to `example.js`, which `test.mjs` and the interface both import. `test.mjs` reads files with node's `fs`, so the browser could not import the case from it.
- One check added: each alternative to the example's "host pays nothing" reopens TN, removes both visitor routes, and no single alternative gains more than `regain`.
