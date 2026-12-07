# Design notes

## The idea

Ink is what someone wrote or counted. A dashed outline is a blank: nothing written, no count, not asked yet. Rust marks what stands against an answer and green what stands for it. Serif text in quotation marks is a decider's own wording; everything in sans is ours.

A path is drawn as a line of steps. A step with a measured rate is a solid dot with its number; a step nobody counts is a dashed ring labelled "no count". A path closed by an answer stops at a rust square, and the steps after it fade. There is no score for a path anywhere, and rates are never combined.

The person's answers live in the address (`?hostStaff=zero&...`), the page in the hash (`#/sponsor/ciee`), so any view is a link.

## The first screen leads with the question

The first thing on `#/` is the next question to answer, in a card that is answered in place. The result (how many sponsors and visas remain open, then every path) sits directly below it.

Why: with no answers the list of paths says nothing about the visitor's own organisation, since all 44 are open. The question is the only thing on the page they can act on, and its options already show what each would close. Keeping the paths on the same screen, under the card, lets them watch an answer take effect without changing page.

The card never moves. The heading above it is fixed text, and everything that changes with the answers is below it, so answering replaces the question where it stands and the page does not jump. The questionnaire page starts with the same question, so following "See all the questions" lands on it at the top.

## Pages

| Address | What it is for |
|---|---|
| `#/` Paths | The next question, answerable in place. Below it, how many sponsors and visas remain open and every one of them grouped by kind of path. Each row says in words what is against the answers, what the sponsor itself has said or done in their favour and how many points to raise. The J-1 chain is drawn once above its 15 rows, because only the sponsor steps differ. |
| `#/you` Your organisation | Every question. Unanswered ones come first, in `evaluate().unansweredInOrder`: what the organiser already knows, then what they would have to decide or check, then what depends on who comes; within each, the question whose answers could close the most paths. Answered ones move below and stay editable. A side panel (a bottom bar on a phone) shows paths closing. `#/you/<id>` shows that one question first, for links from other pages. |
| `#/sponsor/<id>` One sponsor | The sheet to have open when writing to them: what to raise, with the question to ask, what they wrote and the state of their reply; what the sponsor itself has said or done in the host's favour; quietly, what the rules allow for everyone; its categories; past placements. A visa with one path goes straight to its path page. |
| `#/path/<id>` One path | The chain in full. Each step has who decides it, the measured rate or the reason no count exists, and what is weighed there for each answer. |
| `#/condition/<id>/<answer>` One answer | Who says what about one answer, across every sponsor and visa. |
| `#/grid` Side by side | Answers as columns, sponsors and visas as rows, one mark per cell. |
| `#/evidence/<id>`, `#/measure/<id>`, `#/sources` | The source pages: quote, link, date, saved copy, which paths a statement counts on, and the full list of thin spots. These may be dense; nothing above them is. |
| `#/guide` | How to read the marks and what closes a path. |

## What a later editor must know

- **Nothing is decided here.** `evaluate.mjs` decides tiers, statuses, the order of paths and of questions, points to raise, the merge of a sponsor's categories and who objects to what. `derive.js` only reshapes its output; `views.js` only draws. If something looks wrong, the fix is in the data folder.
- **Wording comes from the data.** Short names are `condition.short` and `option.phrase`; questions to ask are each point's `ask`. `words.js` holds only what the data does not word: the marks, section titles, the three levels of questions. The interface writes no question of its own.
- **Seven marks stand for the statuses.** `words.js` maps each status to a mark. One is ours: a favourable cell that rests only on `origin: general` evidence shows as "Allowed by the rules" (a green ring), because it is true at every sponsor. A solid green dot is kept for the sponsor's own words or record (`origin: decider`). The rule is in `statusOf` in `derive.js`.
- **A sponsor's reply has three states**, read from `cell.enquiry`: not asked yet (dashed), asked on a date and awaiting an answer, answered. A row in `replies.csv` is all it takes; `check.mjs` builds a trial question and a trial reply to prove both.
- **Fees.** `fees.amountIs` decides the wording. An amount estimated from other sponsors' fees is shown as "No published fee", with the estimate underneath, so it never reads as a quoted price.
- **Thin spots.** Gaps attached to a cell, a piece of evidence, a step, a measure, a path, a condition or a sponsor show as one quiet line where they apply, each once per page. Sponsor-wide ones are folded at the foot of the sponsor page.
- **Two things are remembered outside the address**, in `app.js`: a tick-several question keeps its place until "Done" is pressed (otherwise the first tick would move it to the answered list), and questions skipped on the first screen stay skipped until reload.
- **The questions' own text still says "participants"**, because `question`, `detail` and `label` come from the earlier tool. Everything the interface words says "visitors".
- **Views are pure strings**, so `node site/check.mjs` renders every page for four sets of answers, with and without replies, and fails on an error, a leaked `undefined`, a missing reply state, or a first screen that does not start with `nextQuestion`. Run it after changing the data or the views.
- **No build step.** The page fetches `../paths.json` and imports `../evaluate.mjs`, so it needs a web server: `python3 -m http.server` in `routes/paths/`, then `/site/`. Vercel serves `routes/paths` and redirects `/` to `/site/`.
