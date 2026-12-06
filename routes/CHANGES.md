# Changes to the model, data, engine and interface

Each entry says what changed and why. Formulas and scores are unchanged unless an entry says otherwise.

## Interaction audit, 6 Dec 2026

Every view and transition was walked through in a browser at 1440, 1280, 1000, 700 and 390 px. What was found and fixed:

- **Undo covered only "Load the example" and "Clear all answers"**, and its link sat at the foot of the page. A digit key answers at once, so one slip changed the routes with no way back. Now every change can be undone, one after another, with `Z`, `Cmd+Z` or the Undo link beside the line on the board that announces the change. Undo returns the card to the question that was answered.
- **Removing one answer was not discoverable**: it is done with "Skip for now", which did not say so. On an answered question that row now reads "Clear this answer".
- **Coming back to a view lost the place.** Every view change scrolled to the top, and Blockers remembered its selection by position, so after changing an answer the outline sat on a different answer. Views now restore their scroll, the Blockers selection follows the answer, and the selected row is brought back into sight.
- **No visible way back from a question** opened from a route or a blocker. The card now carries a "Back to" link naming where it was opened from.
- **Arrow keys in Blockers folded every "Routes that change" list**, because each move redrew the view. The selection now moves in place. A click on a row selects it.
- **The selected row could sit under the key bar** when moved with the arrows, and the highlighted nationality group could leave the screen. Both are now kept between the header and the key bar.
- **Opening a route low on the board showed nothing**: the detail opened below the board's edge. The board now scrolls to show it.
- **On a narrow screen, tapping a route below an open one** moved the tapped route off the screen as the open one closed. The tapped route is kept in sight.
- **"Load the example" and "Clear all answers" left the page at its foot**, away from what changed. The page returns to the top.
- **Routes named in Blockers, and the weak points listed for a route, were not links.** A route chip opens that route in Routes; a weak point opens its question.
- **Keyboard focus was dropped** whenever the control in use was redrawn (view tabs, the definition toggle, route rows). It is kept.
- **Hover states were missing** on the view tabs, the dark buttons, the text links in the card and in Blockers, and the drawer's Close.
- **On a phone the header took 144 px**: three lines of tabs and strip. It is two lines, 80 px.
- **The quote's footnote number could wrap onto a line of its own.** It stays with the last word.
- **The board's reorder animation ignored `prefers-reduced-motion`.** It no longer runs then.
- **The applicant form's "Apply" button looked like plain text.** It is drawn as a button and its fields match the page's other fields (style only).

- **`DESIGN.md` said the board and the header strip keep fixed positions.** Both have been sorted best first since the board was changed to rank its rows; the text now says so.

Found and left, because each is a matter of taste or a larger change:

- A cell in the header strip does not open its route. The cells are 6 px wide, so they would need to grow first.
- `Esc` closes the drawer but not an open definition.
- The board's heading ("19 of 24 routes open", the change line and Undo) scrolls away inside the board when a long detail is open.
- The tick boxes for "one of these" are not reachable with Tab; only Shift+number ticks them.
- Enter with no answer highlighted on an unanswered question does nothing and says nothing.
- A question changed from the Answered list moves on to the first open question, not back to the list.
- The applicant form inside the B-1/B-2 detail loses unsaved typing when an answer redraws the board.

## Source drawer placement, 6 Dec 2026

- **The drawer opens on the side away from the footnote.** It was fixed to the right edge, and most footnotes sit in the right-hand column (the route board, the selected route), so it covered the number and the statement being checked. It now takes the space beside the column that holds the number, up to 720 px wide: on the left for the board and the selected route, on the right for a definition. Nothing in the page moves. On a narrow screen it is a sheet over the lower 60% and the page scrolls the statement above it.
- **The statement is marked while its source is open**, in the colour of the quote in the drawer, and faintly while its number is pointed at. Each cited statement is now wrapped in its own element. The data has only the end of each statement, so the start is the last sentence end or semicolon since the previous number; a statement that follows one of our own judgments within the same clause can be marked a few words too long.
- **A click outside the drawer closes it** and is not passed to what is under it, so closing never also answers a question or switches view. Another footnote number switches the source; the open number closes it; a drag that selects text is left alone.
- **Keys.** Opening the drawer moves the focus into the saved copy, so the arrows, space and page keys scroll it. After `Esc`, a drawer opened with the keyboard returns the focus to its number.
- **The header's height is measured.** The header wraps onto two lines below about 1,000 px, and the board, the selected route and the drawer were pinned 53 px from the top regardless, so they slid under it. `--head` now follows the header.
- The drawer slides in over 160 ms; `prefers-reduced-motion` turns that off, along with the page's other animations.

## Questions and model, 6 Dec 2026

The questions were reviewed so that each is quick to answer and still drives the routes. `MODEL.md` has the shapes, the nationality derivation and the sponsor tally.

Questions, before and after:

| Before | After | Why |
|---|---|---|
| What is the host's US legal form and federal tax status? (5 options) | What kind of US legal entity is the host? (4 options) | "College, university or government body" had the same effect on every route as a nonprofit with an IRS letter, so they are one option. |
| Is research a fundamental activity of the host? | Does the host itself do research? | Plain wording; "fundamental activity" is in the definition. |
| How many full-time employees work at the site where participants will be? (4 ranges and an exact number) | How many full-time employees work at the site? (None, 1 to 4, 5 or more) | No rule separates 5 to 24 from 25 or more, and no cut-point falls inside a range, so it is a plain choice. |
| How many years has the host been operating in the US? | How long has the host operated in the US? | Shorter. Still a range with an optional exact number: one sponsor's six-month rule falls inside "under 1 year". |
| What kind of site will participants work at? plus What share of programme time will participants spend at the host's site? | Where will participants spend their programme time? | "No US site" and "less than 60% on site" removed the same routes, so they are one answer: "mostly away from any host site". |
| Will a named person at the host supervise each participant on site? | Will a named person at the site supervise each participant? | Shorter. |
| How much will the host pay each participant in cash, per year? (4 ranges and an exact number) | How much will the host pay each participant? (4 options) | Every cut-point is at a range edge, so an exact number never mattered. |
| What is the most that can be spent per participant on visa, sponsor, legal and insurance fees? | What is the most that can be spent on fees per participant? | Shorter; the list of fees is in the definition. |
| Will participants come from these groups of countries? (a level for each of 8 lists, some overlapping) | Which of these groups of countries do you expect participants from? (tick the groups; optional "how many" per group) | The user asked for a multi-select. The groups no longer overlap, and "anywhere else" is a group, so the ticks describe the whole programme. |
| The Skills List row of the nationality question, and How many participants will be funded, even in part, by the US government or their home government? | How many participants would owe two years at home after a J-1 stay? | Both fed the same term and neither was quick to answer. |
| How many participants are enrolled in a degree programme outside the US, or graduated from one in the last 12 months? | Dropped | It moved one route by under a tenth of a point. |
| How many participants were in the US in J status in the last 12 months, or finished a J-1 Research Scholar or Professor programme in the last 24 months? | How many participants were recently in the US on a J visa? | The two bars are in the definition. |
| How many participants intend to stay in the US long term after the programme? | How many participants intend to stay in the US after the programme? | Shorter. |
| How many participants could document extraordinary ability to the O-1A standard? | How many participants could meet the O-1A extraordinary-ability standard? | Plain wording. |
| How many participants will have funding from a source other than the host and their own or family money? | How many participants would live only on their own or family money? | Asked the way sponsors ask it. |
| What field will the activity be in? | What field is the programme in? | Shorter. |
| Levels: None, A few, About half, Most or all (0, 15, 50, 90%) | None, A few, About half, Most, All (0, 15, 50, 85, 100%) | "All have a degree" and "nobody intends to stay" are common answers and were not available. |

Answer labels were shortened throughout. Length of stay, work for the host and main activity keep their questions.

Model changes:

- **No staff** on J-1 scholar and specialist routes: 0.5 became 0.7 in general, and one to four staff is no longer penalised. Cenet 0.4 became 0.6, Intrax 0.4 became 0.6, Cultural Vistas 0.3 became 0.5 (0.8 became 0.85 for one to four). The scans show eight of the nine sponsors that state a position set no minimum; the old numbers had nothing published behind them. Stage-Global's hard cut stays.
- **Host does no research**: 0.5 became 0.7 for Research Scholar and 0.6 became 0.75 for Short-term Scholar. Ten of the thirteen sponsors name hosts that are not research organisations; the three that require research keep their own rules.
- **Residential site**: Cultural Vistas and Intrax now have their own rule (0.4), because both exclude home offices or residences for interns and trainees. The Intern/Trainee rule cites seven sponsors instead of two.
- **Self-funded visitors**: the 0.2 is unchanged and now cites the five sponsors it is counted from.
- **Intern/Trainee eligibility** reads the degree share only (see the dropped question).
- **Base rates**: the merged "mostly remote" answer has 0.17, where the two old answers gave 0.19 together. The home-rule share has a mean of 0.2 (0.1 government funding plus 0.1 Skills List).
- With nothing answered the site question now ranks first and work for the host second, because the site answer carries the remote rule.

Engine: a share can be a level id; the nationality answer is the set of groups ticked and `mixShares` derives the shares; `premises.json` carries `levels`.

Interface: the nationality question is a list of tick boxes ordered best first, with number keys, `X` to tick the highlighted row and `A` to step "how many". Saved answers from the first version of the questions are converted once (staff and pay numbers to ranges, shares to levels, outside funding to self-funding, government funding plus Skills List to the home rule, nationality shares to ticked groups); an answer with no counterpart is left out, and one that still does not fit is dropped with a notice. A few terms carry a definition on hover or focus: "covers if it works", "expected", "could remove", "routes if so", "vs best", "counts as", and "chance" and "covered" in the plan.

Tests: 11 checks added for levels, several options, the nationality derivation, the merged remote answer, the dropped questions and the staff numbers. Three existing checks were changed: the question ranked first is now the site; the ideal host uses the new shapes; the route blocked for self-funded visitors names the new question.

## Footnotes per statement, 6 Dec 2026

Sources used to follow each text as a row of chips, so a reader could not tell which source backed which statement. Now each statement carries a footnote number that opens the source at its quote.

- **In the build**, prose carries its sources inline: `{id}` after the statement the source supports, `{ours}` after a statement that is our own judgment, inference or a finding that something is absent from what we read, and `{?}` after a statement of fact that no source supports. Every sentence must carry one, or the build fails. The build strips the markers and writes each text's `cites` (offset and source ids) next to it. A source list is now exactly the sources its text cites, plus the source of a quoted rule (`quoteSource`); a source listed but cited by no statement fails the build.
- **How the statements were matched.** All 199 texts with sources were annotated statement by statement against the quotes, strictly: a quote counts only if it says the statement or directly implies it. For sources copied from `visa-options`, the claim recorded there counts as well as the quote. I then reviewed every statement left without a source and every source left without a statement.
- **34 source links removed** because the quote supported nothing the text says (for example the B-1 employment bar listed under "which activities fit a visit", or sponsor volumes listed under a text that states no volume). **40 added**, mostly sources that were already in the data but attached elsewhere: each sponsor's contact source on "has a request form", fee pages on "publishes fees", and the $185 visa-fee row in place of a source whose quote was the $315 E-visa row. Six new sources quote the sponsor scans for statements that had none (Cenet's AI-safety placements and its "accredited post-secondary institution" line, CIEE's size, Intrax's 2023 designation, an IA&A artist residency, Gravity's categories).
- **20 statements have no source** and are marked "no source" in the interface. `node scripts/build-data.mjs --unsourced` lists them, and `sources.json` carries the list as `unsourced`.
- **Engine**: rules and terms carry `cites` and `quoteSource` through to the results.
- **Interface**: footnote numbers replace the chips in route details, definitions and the next step. One test checks that every footnote sits inside its text, names a known source, and that each source list matches what its text cites.

## Readable source drawer, 6 Dec 2026

- **A sponsor quote opens on the page it came from.** Sponsor sources pointed at our scan profile, which is our summary, so the "saved copy" was not the page. The build now looks for the quote in the saved pages of that sponsor (`visa-options/sponsors/raw/<slug>/`) and points the source at the first page that contains it, preferring the page saved from the source's URL (`localFileIs: "page"`). 47 of the 89 sponsor-scan sources resolve to a page. The other 42 quote our own wording in the profile (fee summaries, "none stated", contact lines); they keep the profile, are labelled "Our summary" in the drawer and carry `localFileIs: "summary"`.
- **The copy is rendered for reading** (`app/reader.js`): front matter as named fields, headings, lists, tables and paragraphs, emphasis marks dropped, a 68-character measure. The menu at the top of a page and the footer at its end are folded; a run of 20 or more short lines elsewhere is folded unless a line ending in a colon introduces it. Nothing that holds the quote is folded.
- **One more statement sourced**: the American Immigration Council's $150 export screening fee, which is on its fee page. 19 statements are left with no source.
- One test checks that every quote said to be on a saved page is found there.

## Findings from the new datasets applied, 6 Dec 2026

- **SHRM blocks a residential site.** Its inquiry form, which offers Research Scholar and Specialist, refuses "residential facilities" and "home offices". This is a hard cut (`shrm.site`), with the form saved in `../sources/sponsors/shrm-inquiry-form.md`.
- **Cenet's base probability fell from 0.85 to 0.7.** Its programme page added "accredited post-secondary institution" to the host requirements in April 2026. The line may apply only to Professors. 0.7 is a judgment that holds until Cenet answers; if the line covers scholars the route is closed.
- **H-1B with no staff is multiplied by 0.85** (`h1b.staff`). USCIS denied 16% of first-time H-1B workers at nonprofits with income under $100,000, against 3% overall, and appealed denials of one- and two-person petitioners were almost all upheld. Income stands in for staff, and the small band is 70 employers.
- **Each sponsor's detail lists its outside hosts over FY2004–2023** and the small or newly recognised nonprofits among them, from `sevis/hosts/sponsor-precedents.json` (built by `sevis/hosts/sponsor-precedents.py`). Sponsors that began offering scholar categories after the records end say so. The list changes no score: a precedent shows a placement happened, not how often one is refused.

## Blockers view rethought, 6 Dec 2026

The view led with "other answers could regain +71.4 points", which sums each route's best case over different answers, so no single answer delivers it, and it listed points gained and points lost separately. The user could not tell which answers helped and which hurt.

- **Engine: `rankAnswers`.** For each answered question it totals expected value over all routes under every possible answer, with the other answers unchanged, and gives one net number, `lead`: the stated answer's total minus the best other answer's. `analyse` returns it as `answers`. `rankBlockers` is unchanged; the interface now takes only `blocks` from it.
- **Interface.** Answers are in two groups, "Working against you" and "Working for you", each answer with one sentence ("Costs 59.8 points compared with 5 or more, the best answer"), the list of every possible answer with its points against the best (the same number the Questions view shows), and the per-route net changes folded away. The nationality question is one row, compared with "everyone from this group". Each row says whether it is about the host, the participants or the programme.
- One test checks that the lead equals the change from switching to the best other answer, that options are best first, and that per-route changes add up to the net.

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
