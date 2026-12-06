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
| View tabs with counts: `Questions 6/19`, `Routes 18 open`, `Blockers 6 removed` | The three counts are the state of the work: how much is answered, what survives, what was cut. |
| Route strip: 24 cells, best route first, removed routes last | The route space at a glance in every view and on a phone. A filled cell is an open route, darker when its expected value is higher; a hollow cell is removed. |
| Key bar at the bottom | Shows the keys for the current view. Hidden on touch screens. |

## Questions view

| Element | Purpose |
|---|---|
| Question card | One direct question in one line, with a note of how many open routes it could remove. `Definition` opens the background and why it matters, with a footnote number after each statement. |
| Answer options, numbered, best first | Ordered by the total expected value over all routes if that answer is given, so the first option is the one that leaves the most open; answers that tie keep their natural order. Number keys follow the order shown. Each option shows its strip of 24 cells and its total against the best answer in points ("+0", "−4.4"), so the user sees what each answer costs before giving it. Removed routes show as hollow cells in the strip. |
| Stretched shading in the answer strips | Within one question the strips share a scale that runs from the lowest to the highest expected value among the routes that differ between its answers, so a worse answer is visibly paler. The header strip and the board keep true values, and each cell's tooltip gives the true number. |
| Highlighting an option (arrow keys or pointer) | Previews that answer on the board. Enter commits it. This is the main teaching interaction: move, watch the board, confirm. |
| "Skip for now" row | Always last, always Space. On a question that already has an answer it reads "Clear this answer", because skipping is how one answer is removed. |
| Back link | A question opened from a route or a blocker shows "Back to" that route or to Blockers at the top of the card, until the user leaves the Questions view. |
| Exact number, in the row | A range question is answered by picking a range, which commits and moves on like any other answer. A range in which an exact number would change some route offers a small field for it when highlighted; other ranges, and questions where no range needs one, offer none. A row that already holds a number keeps it visible. Typing a number and pressing Enter answers with the number instead. The line under the answers says the number is optional and names the routes it would settle. It is never a separate step. On a touch screen each such row shows its field. |
| Levels | Shares of participants are asked as None, A few, About half, Most, All, as ordinary numbered options. |
| Groups expected (nationalities) | One row per group of countries, ordered best first by the routes that would be open if every participant came from that group. Clicking a row or pressing its number ticks it. A ticked row offers "How many?" with a few, about half and most; left unsaid, the ticked groups share the participants by how common each is. The line under the rows shows what the ticks count as, in percentages, so the derivation is visible. The board previews the ticks as they change. |
| Definitions on hover | A few terms have a dotted underline and show a one-sentence definition on hover or keyboard focus: "covers if it works", "expected", "could remove", "routes if so", "vs best", "counts as", "chance" and "covered". Only terms that are not self-explanatory get one. |
| Up next | Open questions, ordered by the engine's score. The bar is the score against the top score with nothing answered, so bars shrink as answers arrive and show when further questions stop mattering. Six are listed; the rest unfold. |
| Answered | Each answer in one line, with the number of routes it removes. An answer left unknown keeps its bar, so the user sees which unknown is worth finding out. Click to change. |
| Route board | All routes, most promising first and removed routes last. After an answer the rows slide to their new places; a preview moves the bars and leaves the rows where they are. The pale bar is what the route covers if it works; the solid bar is its expected value. A removed route is struck through and names the answer that removed it. After each answer, every changed row shows its change in points, and one line above sums it up. |
| Undo, beside that line | Takes back the last change (an answer, the example, or clearing all answers) and returns the card to the question it was on. It sits where the change is announced; each press goes one change further back. |
| A board row, opened | The chain behind the numbers (see Route detail). The board scrolls only when the row is low on it, and then just enough for the detail to fill most of the board. |

## Routes view: the plan

A list on the left and one route in full on the right. The list is the order of work; the arrow keys move through it and the right side follows.

| Element | Purpose |
|---|---|
| Numbered list of open routes | Ordered by expected value divided by effort. Every open route is listed, because the plan is to approach all of them. Each row shows the two bars, the expected value and the next step in three words. |
| Removed, under the list | Each blocked route with the answer that removed it. |
| Chance x covered = expected | The three model numbers in words, at the top of the selected route. |
| Next step | What to do, with the form, email or phone as links, and the source of the contact. |
| Raise with them | The user's own answers that lower this route's chance. These are the points to put to the sponsor first. Each opens its question. |
| Could still remove it | Unanswered questions that could block the route, with the chance. Each opens its question. |
| The chain | See Route detail. For a removed route: the answer, the rule, its quote and source. |

On a narrow screen the selected route opens under its row.

## Blockers view: your answers, against the alternatives

Every number here is a net comparison between the answer given and another answer to the same question, with the other answers unchanged. It is the same "vs best" number the Questions view shows beside each option.

| Element | Purpose |
|---|---|
| Two groups: "Working against you" and "Working for you" | The first thing to see is which answers hurt and which help. An answer works against the user when another answer to the same question would leave more expected value across the routes; it works for the user when no other answer would. Each group has its own colour and a coloured edge on its rows. Against is ordered by cost, largest first; for by lead, largest first. |
| One sentence per answer | "Costs 59.8 points compared with 5 or more, the best answer." or "Worth 55.8 points more than Skilled work, the next-best answer." One net number, no separate gains and losses. |
| Every possible answer | The answers to that question, best first, each with a bar for the expected value it leaves across all routes and its points against the best. The answer given is highlighted. An exact number, several options, or the nationality mix is not one of the options, so it gets its own line among them. For nationalities the options are "everyone from this group". |
| Routes that change with (the other answer) | Folded. The net change per route: routes that come back or are removed first, then the five largest changes, the rest behind a button. Each route opens in the Routes view. |
| Removes | The routes that answer blocks outright. A route also blocked by another answer says which. Each route opens in the Routes view. |
| "About the host organisation", "About the participants", "About the programme" | Says what kind of fact the answer is, so that a fact about the participants does not read as a choice. |
| Open this question | Opens that question. |
| Answers where the best alternative does equally well | Listed in one line at the end. |

## Route detail (shared by the board and the plan)

Chance is a column of multipliers: the starting probability, then one line per answered premise with the answer, the factor, whether it is a rule or a judgment, the reasoning with a footnote number after each statement, and the quoted rule with the number of its source. Unanswered premises follow in one compact block with their averaged factor and the chance that each removes the route. Covers is shown the same way: stay coverage, then each participant-share term. Fees carry their parts, each with its footnote. Every premise named is a link to its question.

## Source drawer

A footnote number sits right after the statement its source supports. Hovering or focusing it names the source; clicking it opens a drawer with the title, kind, link and quote, and the saved copy of the page scrolled to the quote, which is highlighted. This follows `../brief.html`. Numbers run per panel, and a source keeps its number wherever the panel cites it again. A statement of fact that no source supports carries a small "no source" mark instead; statements that are our own judgment carry nothing, since the line is already tagged as a judgment. From a route it is two clicks: select the route, click the number.

The drawer never covers what was clicked. It opens beside the column that holds the number, on the side away from it: a number in the route board or in the selected route opens the drawer on the left, over the questions or the list; a number in a definition opens it on the right, over the board. The page does not move, so the statement stays where the reader's eye is. On a screen too narrow for two columns the drawer is a sheet over the lower part of the screen, and the page scrolls the statement into the part left above it. Reflowing the page around a docked drawer was not chosen, because it would re-wrap the text being checked and move the clicked number.

While the drawer is open the clicked number is filled and its statement is marked in the colour of the quote, so the claim and its evidence read as a pair. Pointing at a number marks its statement faintly, which shows how much text the source covers. The data records where a statement ends; its start is taken to be the last sentence end or semicolon since the previous number.

To close: `Esc`, the Close button, the same number again, or a click anywhere outside the drawer. A click outside only closes; it does not also press what is under the pointer. Another footnote number switches the drawer to that source. Dragging to select text, in the page or out of the drawer, leaves the drawer open.

The saved copy is set for reading: a measure of about 68 characters, headings, lists and tables rendered, front matter shown as named fields, the line saying where the copy was saved from made a link, and the menu at the top of a page and the footer at its end folded into one line each (a fold is never applied to the part that holds the quote). A quote from a sponsor opens on the saved page it was taken from. Where the quote is our own wording in the scan profile, and no saved page contains it, the drawer shows the profile under the heading "Our summary" and says so.

## Moving around

- **Each view keeps its place.** Leaving a view records how far it was scrolled and whether its selected row was in sight, and coming back restores both. The selection follows the route or the answer, not the position, so after a trip to a question the selected row is found again even when the new answer moved it.
- **A question opened from elsewhere opens at the top**, with the way back in the card.
- **What is selected or opened is brought into sight**, with the least scrolling, between the header and the key bar: a route or blocker selected with the arrows, the highlighted answer, a board row's detail, and on a narrow screen the route that was tapped.
- **Moving the selection redraws as little as possible.** In Blockers only the outline moves, so an unfolded list of routes stays unfolded.
- **A control that has the keyboard focus keeps it** when the page is redrawn around it (a view tab, the definition toggle, a route row). A control clicked with the pointer gives the keys back to the page.
- **On a phone** the title and the route strip share the first line of the header and the three tabs the second.

## Keys

The right hand moves, the left hand decides.

| Key | Questions | Routes | Blockers |
|---|---|---|---|
| `1`-`9` | Give that answer, in the order shown | | |
| `Up` `Down` | Preview an option; move between nationality rows | Select a route | Select a row |
| `X`, `A` on the nationality question | Tick the highlighted group; step its "how many" | | |
| `0`-`9` after `Up` `Down` on a range | Type an exact number into the highlighted row; `Esc` or `Backspace` on the empty field gives the keys back | | |
| `Enter` | Confirm and go to the next question | | Open that question |
| `Space` | Skip for now | | |
| `Left` `Right` | Previous or next question | | |
| `D` | Definition | | |
| `Z`, `Cmd+Z` | Undo the last change | | |
| `Cmd+Enter` | Go to Routes | | |
| `Q` `R` `B` | Switch view | Switch view | Switch view |
| `Esc` | Close the source drawer | same | same |

While the source drawer is open only `Esc` acts on the page. The arrows, space and the page keys scroll the saved copy. A drawer opened with the keyboard gives the focus back to its footnote number when it closes.

## Units

A route's numbers are percentages. Sums and changes across routes are in points: one point is one percentage point of one route's expected value.

## Serving

Serve the project folder, one level above `routes/`, so the page can load the saved source copies:

    python3 -m http.server 8765 -d /Users/alejo/best/work/projects/2026-12-05-j1-visa-brief

Then open `http://localhost:8765/routes/app/`.
