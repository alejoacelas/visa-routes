# Design notes

## The idea

Ink is what someone wrote or counted. A dashed outline is a blank: nothing written, no count, not asked yet. Rust marks what stands against an answer and green what stands for it. Serif text in quotation marks is a decider's own wording; everything in sans is ours.

A path is drawn as a line of steps. A step with a measured rate is a solid dot with its number; a step nobody counts is a dashed ring labelled "no count". A path closed by an answer stops at a rust square, and the steps after it fade. There is no score for a path anywhere, and rates are never combined.

The person's answers live in the address (`?hostStaff=zero&...`), the page in the hash (`#/sponsor/ciee`), so any view is a link.

## Pages

| Address | What it is for |
|---|---|
| `#/` Paths | The first screen. How many sponsors and visas remain open, the most useful question to answer next, then every sponsor and visa grouped by kind of path. Each row says in words what is against the answers, what is for them and how many points to raise. The J-1 chain is drawn once above its 15 rows, because only the sponsor steps differ. |
| `#/you` Your organisation | The 20 questions. Every option shows what it would close before it is picked; an answered question shows how the sponsors divide on it. A side panel (a bottom bar on a phone) shows paths closing as answers go in. |
| `#/sponsor/<id>` One sponsor | The sheet to have open when writing to them: what to raise, with the drafted question, what they wrote, and an empty place for their reply; what is in the host's favour; its categories; past placements. A visa with one path goes straight to its path page. |
| `#/path/<id>` One path | The chain in full. Each step has who decides it, the measured rate or the reason no count exists, and what is weighed there for each answer. |
| `#/condition/<id>/<answer>` One answer | Who says what about one answer, across every sponsor and visa. |
| `#/grid` Side by side | Answers as columns, sponsors and visas as rows, one mark per cell. |
| `#/evidence/<id>`, `#/measure/<id>`, `#/sources` | The source pages: quote, link, date, saved copy, which paths a statement counts on. These may be dense; nothing above them is. |
| `#/guide` | How to read the marks and what closes a path. |

## What a later editor must know

- **Nothing is decided here.** `evaluate.mjs` decides tiers, statuses, order and points to raise. `derive.js` only regroups its output; `views.js` only draws. If a number looks wrong, the fix is in the data folder.
- **Six marks stand for ten statuses.** `words.js` maps each status to a mark (`STATUS[...].kind`): ruled out, something against, silent while others object, asked or mentioned, in favour, nothing written. The exact status is always written beside the mark.
- **Short names are ours.** `paths.json` has full questions and option labels but no short ones, so `words.js` holds "Where visitors work" and "a house where visitors also live". A new condition or option shows its full data label until a short one is added there.
- **A sponsor page merges its categories** that are still open. Where categories stand differently on the same answer they stay as separate entries, each naming its categories.
- **"Others object"** on the One answer page repeats `evaluate.mjs`'s test (another path with the same chain of steps is closed or has an obstacle in writing). If that rule changes there, change `othersObject` in `derive.js`.
- **Replies need no interface work.** A row in `replies.csv` arrives as evidence of type `reply`; it shows as "Their reply" and the empty place disappears. `check.mjs` builds a trial reply to prove it.
- **Generic questions.** Where the data drafts no question for a point, the copy button writes "Is this acceptable to you: <answer>?". That sentence is the interface's, not the data's.
- **Views are pure strings**, so `node site/check.mjs` renders every page for four sets of answers, with and without a reply, and fails on an error or a leaked `undefined`. Run it after changing the data or the views.
- **No build step.** The page fetches `../paths.json` and imports `../evaluate.mjs`, so it needs a web server: `python3 -m http.server` in `routes/paths/`, then `/site/`. It also works when the whole project folder is served.
