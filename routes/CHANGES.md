# Changes to the model, data and engine made for the interface

Each entry says what changed and why. Formulas and scores are unchanged unless an entry says otherwise.

## Data (`scripts/build-data.mjs`)

- **Short names.** Every premise, nationality group and route has a `short` name, and long answer labels have one too. The interface names premises and routes in chips, board rows and the blockers table, where the full question does not fit. The build fails if a premise or nationality group has none.
- **Term labels.** Every participant-share term has a `label` ("Travel-ban citizens", "Visas issued"). A term had only an id and a reason, so the value chain had nothing to call each line. The build fails if a term id has no label.
- **Next step per effort level.** `effortLevels[*].action` ("Send the host form", "Ask a lawyer"). The plan view needs a verb for each route's next step.
- **Nationality question asks for percentages.** Its detail said "a share from 0 to 1"; the interface takes percentages. The engine still receives 0 to 1.

## Engine (`engine.js`)

- Each scored term carries its `label`, and each `blockedBy` entry carries the rule's `basis`, so the interface can mark a removal as law, guidance, sponsor rule or budget decision.

## Tests (`test.mjs`)

- The example case moved to `example.js`, which `test.mjs` and the interface both import. `test.mjs` reads files with node's `fs`, so the browser could not import the case from it.
