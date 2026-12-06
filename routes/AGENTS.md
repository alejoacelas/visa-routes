# Routes: deciding which immigration options to explore

This folder turns the gathered visa research (`../sources/`, `../visa-options/`) into a decision tool: which routes an organisation should explore, in what order.

## What a route is

A route is a unit of exploration. It carries three parameters, and those parameters decide the order in which routes are explored:

1. **Cost of finding out** whether the route is available.
2. **Probability** that the route works out and leads to visas.
3. **Value** of the route if it works out.

**Value** is a simple heuristic: the share of intended participants the route can bring in, times the share of the intended stay it covers. Treat each route's value as independent of the other routes. (Later, a model could read the answers and judge value against the organisation's actual needs.)

**Cost** has two parts:
- **Money.** Up-front costs, such as host fees or site visits, are spread across all the visas, so ignore them. Per-visa costs can rule a route out.
- **Effort of finding out.** The plan is to approach every route still open, so effort sets the order in which results are presented. It does not change which questions are asked.

A published application form or another established way to approach a sponsor lowers the effort and raises the probability.

How finely to split a route follows from those parameters. A specific sponsor that is likely to accept gets its own route. Where we know little, the route stays coarse, for example a whole visa category.

Build the general version first. Specific contacts the organisation already has (for example Mox) come later as an added layer.

## Probability: hard cuts and soft cuts

- **Hard cut:** when a stated premise contradicts a sourced rule, the route is blocked or allowed outright. Use a hard cut whenever one can be made confidently.
- **Soft cut:** otherwise, estimate a single probability, a point value rather than a range. Each estimate names the few premises it draws on and gives its reasoning. The estimates are not calibrated against outcomes.

Describe organisations and participants by premises: the statements they have made about themselves.

## Two separate stages

1. **Gather external information.** Do everything a lookup can answer, including finding contact emails.
2. **Ask the deciding questions** of the organisation.

## The questionnaire

- It is filled in by the person who runs the project, for example Lydia. Treat them as an expert.
- Ask hard technical questions directly. Put definitions and background behind an expandable detail.
- Phrase questions generally, not around one project's current plan. Ask "will participants do work for the host?" and define work, not "will residents help with the house?"
- An answer can be:
  - **binary**;
  - **a threshold first, then an optional exact number** (for example a budget cap);
  - **a fraction of participants** (for example the share holding a degree);
  - **unknown**. An unknown answer takes a documented base rate.
- A premise can block a route outright or change its value by degrees.

## Ranking questions

Rank the open questions by how much their answer would change which routes survive, and what those routes are worth.

## Documentation

Document every link in the chain: the source, or the reason it is weighted the way it is.

## Outputs

Separate pages, each with its own layout:
- the routes that survive;
- the constraints the organisation stated that remove the most options.

## Public mirror

This folder is public: every push to `main` copies it, with its history, to https://github.com/alejoacelas/visa-routes (listed in `.github/mirrors.txt`), so that people outside can follow the work. Commit and push finished work promptly so the public copy stays current.

Because it is public, nothing in this folder may contain a specific organisation's non-public plans or circumstances, private contacts, or rows about individual people. Those stay in the sibling folders (`../visa-options/`, `../brief.html`), which are not mirrored. Keep `README.md` describing what the folder holds.
