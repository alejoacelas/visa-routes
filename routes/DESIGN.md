# Interface design

The page is `app/index.html`. It has three views and one drawer. Each element below is listed with what it is for.

## Layout chosen

One question at a time on the left, the whole route space on the right, and two separate output views.

- A dense premise-by-route grid shows every cut at once but makes the user read 500 cells before answering anything. It was dropped.
- Small multiples survive in a small form: each answer option carries a strip of 24 cells, one per route, showing the route space if that answer is given.
- The one-question flow wins because the engine already orders the questions, and a single question beside a board that visibly shrinks teaches the workflow without text.

## Always visible

| Element | Purpose |
|---|---|
| View tabs with counts: `Questions 6/21`, `Routes 18 open`, `Blockers 6 removed` | The three counts are the state of the work: how much is answered, what survives, what was cut. |
| Route strip: 24 cells in fixed order (visitor, J-1, work visas) | The route space at a glance in every view and on a phone. A filled cell is an open route, darker when its expected value is higher; a hollow cell is removed. |
| Key bar at the bottom | Shows the keys for the current view. Hidden on touch screens. |

## Questions view

| Element | Purpose |
|---|---|
| Question card | One direct question in one line. `Definition` opens the background and its sources. |
| Answer options, numbered | Number keys answer at once. Each option shows its strip of 24 cells and how many routes it would remove, so the user sees what each answer costs before giving it. |
| Highlighting an option (arrow keys or pointer) | Previews that answer on the board. Enter commits it. This is the main teaching interaction: move, watch the board, confirm. |
| "Don't know" row | Always last, always Space. It shows the base rate that will be used and why. |
| Exact-number step | After a band is chosen, appears only when an exact figure would change a route, and names those routes. Enter with the field empty keeps the band. |
| Percentage field | For shares of participants. Empty means unknown, and the placeholder is the base rate. The nationality question is eight such rows. |
| Up next | Open questions, ordered by the engine's score. The bar is the score against the top score with nothing answered, so bars shrink as answers arrive and show when further questions stop mattering. |
| Answered | Each answer in one line. Click to change it. |
| Route board | All 24 routes in fixed positions, grouped by kind, so a change is seen in place. The pale bar is what the route covers if it works; the solid bar is its expected value. A removed route is struck through and names the answer that removed it. After each answer, every changed row shows its change in points. |
| A board row, opened | The chain behind the numbers (see Route detail). |

## Routes view: the plan

| Element | Purpose |
|---|---|
| Numbered list of open routes | Ordered by expected value divided by effort. Every open route is listed, because the plan is to approach all of them. |
| Chance x covers = expected | The three model numbers, in words. |
| Effort label and contacts | What to do next: the form, email or phone, as links. |
| Raise with them | The user's own answers that lower this route's chance, with the reasoning. These are the points to put to the sponsor first. |
| Could still remove it | Unanswered questions that could block the route, with the chance. Each links to its question. |
| Removed | Each blocked route with the answer and the quoted rule that removed it. |

## Blockers view: what the constraints cost

| Element | Purpose |
|---|---|
| One row per stated answer, ordered by what relaxing it would regain | Shows which constraints are expensive. |
| Removes | The routes that answer blocks outright. A route blocked by a second answer says so. |
| Would regain | A bar and the points regained, the best alternative answer, and the routes that come back or rise under each alternative. |
| Change | Opens that question. |

## Route detail (shared by the board and the plan)

Chance is shown as a column of multipliers: the starting probability, then one line per premise with the answer, the factor, whether it is a rule or a judgment, the reasoning and source chips. Unanswered premises are folded into one line with their averaged factor. Covers is shown the same way: stay coverage, then each participant-share term. Fees and the longest stay carry their sources.

## Source drawer

A source chip opens a drawer with the title, kind, link and quote, and the saved copy of the page with the quote highlighted. This follows `../brief.html`. From a route it is two clicks: open the route, click the chip.

## Keys

The right hand moves, the left hand decides.

| Key | Questions | Routes | Blockers |
|---|---|---|---|
| `1`-`9` | Give that answer; type a number in a number field | | |
| `Up` `Down` | Preview an option; move between rows | Select a route | Select a row |
| `Enter` | Confirm and go to the next question | Open or close the route | Change that answer |
| `Space` | Don't know | | |
| `Left` `Right` | Previous or next question | Close or open the route | |
| `D` | Definition | | |
| `Cmd+Enter` | Go to Routes | | |
| `Q` `R` `B` | Switch view | Switch view | Switch view |
| `Esc` | Close the source drawer | same | same |

## Units

A route's numbers are percentages. Sums and changes across routes are in points: one point is one percentage point of one route's expected value.

## Serving

Serve the project folder, one level above `routes/`, so the page can load the saved source copies:

    python3 -m http.server 8765 -d /Users/alejo/best/work/projects/2026-12-05-j1-visa-brief

Then open `http://localhost:8765/routes/app/`.
