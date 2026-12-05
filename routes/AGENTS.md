# Routes: deciding which immigration options to explore

This folder turns the gathered visa research (`../sources/`, `../visa-options/`) into a decision tool: which routes an organisation should explore, in what order.

## What a route is

A route is a unit of exploration. It carries three parameters, and those parameters decide the order in which routes are explored:

1. **Cost of finding out** whether the route is available.
2. **Probability** that the route works out and leads to visas.
3. **Value** of the route if it works out.

How finely to split a route follows from those parameters. A specific sponsor that is likely to accept gets its own route. Where we know little, the route stays coarse, for example a whole visa category.

Build the general version first. Specific contacts the organisation already has (for example Mox) come later as an added layer.

## Probability: hard cuts and soft cuts

- **Hard cut:** when a stated premise contradicts a sourced rule, the route is blocked or allowed outright. Use a hard cut whenever one can be made confidently.
- **Soft cut:** otherwise, estimate a probability range. Each estimate names the few premises it draws on and gives its reasoning.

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
  - **unknown**.
- A premise can block a route outright or change its value by degrees.

## Documentation

Document every link in the chain: the source, or the reason it is weighted the way it is.

## Outputs

Separate pages, each with its own layout:
- the routes that survive;
- the constraints the organisation stated that remove the most options.
