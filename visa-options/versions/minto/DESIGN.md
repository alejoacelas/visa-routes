# Minto version: design notes
**How it applies the Pyramid Principle**
- The headline is the governing thought: two routes work, and neither allows a room for house help. First steps and the situation it answers sit directly under it.
- Four supporting points follow, split by whose facts decide the outcome: the visa category, the host (FPI), the room arrangement, the person. Each has 3–5 numbered claims that divide it without overlap: point 1 covers all 11 options once, point 2 all 27 host requirements once, point 3 the three visa families, point 4 nationality, date, budget and later plans.
- Each level answers the question raised by the one above. A claim opens to the cells, requirements and patterns it rests on; each of those opens to detail, exact quotes and links. The 11×35 table is the base layer, not the entry point.
- The argument is our writing in `content.js`; every claim lists references into `data/data.js`. Source-kind tallies, fit ratings and "cited by" back-links are computed from the data, so fact-check edits appear without touching this folder. A reference that stops matching the data shows a red warning.
- Keys follow the pyramid: ↓ ↑ move between claims and evidence, → goes a level down (evidence, then sources), ← goes back up, Enter/Space toggle, Esc closes. Arrows also move across table cells.

**Deliberately not done**
- No table-first view, per-visa profile pages, sorting or search: the reader starts from the conclusion and drills into what they doubt. No neutral framing either: the page commits to an answer and ranks J-1 Specialist first, marked as our reading.

**Known weaknesses**
- If the conclusion is wrong, this structure hides it better than a table would: evidence that fits no claim is reachable only in the base layer (the sources panel says when no claim cites an item).
- Claims repeat a few figures from the cells they cite ($185, 8–14 weeks, 39 countries). If the data changes, the sentence stays stale until edited; only missing references are detected.
- With all 11 options the table scrolls sideways inside its frame at 1440px (column filters reduce it). `data/NOTES.md` is linked, not rendered.
