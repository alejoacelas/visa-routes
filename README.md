# Visa routes

Research and a decision tool for an organisation that wants to host visitors from
abroad in the United States: which visa routes to explore, in what order, and what
to ask each J-1 sponsor. It started from one case, a small nonprofit residence for
researchers, and is being generalised.

This is work in progress. The probabilities in the tool are judgments, not measured
approval rates; `routes/EVIDENCE-PROPOSAL.md` explains what the data so far does and
does not support. Nothing here is legal advice.

## What is here

- `brief.html`: the first brief, written for the original case.
- `visa-options/`: the research behind it: each visa option, the J-1 sponsors
  scanned, and saved copies of the sources. `sources/` holds the regulations.
- `routes/`: the decision tool and the tests of it.
  - `app/`: the interface. Serve this folder (`python3 -m http.server 8765`) and
    open `http://localhost:8765/routes/app/`.
  - `engine.js`, `scripts/build-data.mjs`, `data/`: the scoring model, described in
    `MODEL.md`. `DESIGN.md` describes the interface.
  - `sevis/`: tests against the federal record of J-1 placements released by the
    Institute for Progress. `sevis/hosts/` turns that record into a table of host
    organisations joined to IRS nonprofit records.
  - `host-check/`, `backtest/`, `validation/`, `research-gaps/`: smaller tests of
    the model. Each has a `FINDINGS.md` that leads with the result.
  - `datasets/`: further public data being collected, one folder each: employer
    visa filings, published appeal decisions, how sponsors vet hosts, and paper
    affiliations. Each gets a `FINDINGS.md` saying what a row is, what it covers
    and how far it can be trusted.

Large downloads and rows about individual people are kept out of the repository;
the scripts that fetch and build them are included.
