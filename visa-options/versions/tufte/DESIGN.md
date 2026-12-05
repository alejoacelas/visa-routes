# Tufte version
- One long page read by scanning. Order: patterns across options, the 11 options at a glance, FPI as a host, the full 35 × 11 table, answer types, weakest evidence, all sources.
- Small multiples on one scale: per option, bars for longest stay (January–June shaded), weeks to arrival (1 Jan line) and fees (log), a 35-mark strip of fit per question, and a six-number count of sources by kind.
- The full table prints an answer once when neighbouring options share it, under one rule spanning them; 385 answers become 263 entries and the patterns show as long rules.
- Two encodings used everywhere, no boxes or badges: the rule above an answer is its fit (thin grey good, pale red limited, heavy red blocked); the small letters after it are its sources, one per source (L G S P, with R our reading and U unverified in red).
- Answer types are an italic letter before the answer, defined once in their own section, each with the same eleven option names printed black where it applies. Patterns use the same word strip.
- Practical rows print the kind of answer, the proxy and the trust level across the row, always visible.
- Detail opens in place under the row (a sidenote, not a page or modal): full text, answer-type definition, every source with kind, exact quote, link and saved copy. Arrow keys move between answers, Enter/Space opens, Esc closes; each answer has its own URL.
- Chart numbers live in `derived.js`, each tied to the answer text it was read from. If that text changes, the bar is withheld and the row says so.

Deliberately not done: filters, tabs, search box, cards, icons, traffic-light fills, tooltips as the only home of a fact, a dark theme.
Known weaknesses:
- Below 1240px the table becomes a two-column list per question, so reading down one option's column is lost; at 900px the page is about 40,000px long.
- Dense 11.5px type in the wide table; pale-red versus heavy-red rules differ in darkness as well as hue but stay subtle.
- Short option names, kind letters and chart numbers are this page's own, not the data's; the sources appendix is half the page's length.
