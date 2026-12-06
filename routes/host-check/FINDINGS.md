# Six FY2022 sites with host facts coded before revealing the sponsor

The current model placed the recorded sponsor in its first three suggestions for **0 of 6 hosts**, with or without host facts. Coding host facts raised two IREX placements from seventh to fourth, lowered Cultural Vistas at NTT from fourth to sixth, and left three ranks unchanged. No observed sponsor was excluded. The Museum of Fine Arts, Houston had an **active** IA&A research-scholar record and ranked thirteenth of thirteen with both models. We did not assume the visitor's field was arts just because the host was an art museum.

| Host | Recorded sponsor | SEVIS status | Frozen blank → coded rank | Current blank → coded rank |
|---|---|---|---:|---:|
| Asia Society | IA&A | Inactive | 13 → 13 | 13 → 13 |
| BioTherapeutics | IREX | Active | 7 → 5 | 7 → 4 |
| Museum of Fine Arts, Houston | IA&A | Active | 13 → 13 | 13 → 13 |
| NTT Research | Cultural Vistas | Inactive | 3 → 4 | 4 → 6 |
| Fab Foundation | IREX | Inactive | 7 → 7 | 7 → 7 |
| Simons Foundation | IREX | Inactive | 7 → 5 | 7 → 4 |

The six records all name Research Scholar. The original model’s top-five count rose from 1/6 to 3/6 with coding. The current model’s rose from 1/6 to 2/6. Its two active records both missed the top three, and one reached the top five. An inactive record establishes a recorded site–sponsor relationship, without establishing visa issuance or an actual trip. An active record is stronger evidence of participation. Neither status establishes which other sponsors would have accepted.

## Sampling and scoring

The source was the [IFP release of ICE SEVIS data](https://drive.google.com/drive/folders/1RVCzAf6B8QIvd37PESSkKebhoi9psbFY?usp=share_link), raw additional J-1 workbook labelled FY2022. The sample uses no person-level fields. The script selects Research Scholar, Short-term Scholar and Specialist rows from recognizable named sponsor strings, removes sponsor self-sites by text comparison, and deduplicates site names after punctuation and case normalization. It excludes university, hospital, school and department names. A fixed hash order selects four nonprofit-like names and two corporate names. This deliberate sample spans host types, but it cannot estimate sponsorship prevalence. None of the six was verified to be a startup nonprofit without employees or IRS determination.

Only site name and year were printed for research. [Host coding and primary-source links](coded.json) were frozen before examining sponsor, visitor category or record status. Answers describe the host as of FY2022. Public evidence supported 2–3 answers per site. Site-specific staffing, supervision, participants' activities, funding and intended stay remained unknown. The exact-name match for BioTherapeutics was not checked against the SEVIS address because the blind file excluded addresses. Removing that host would leave only one current coded sponsor in the top five.

For each host, rank the 13 named sponsors by their ordinary route priority and find the first sponsor recorded for that site. The comparison uses exactly the same code and eligible sponsor set with all answers blank. Frozen code is commit 0666fe6 and current code at the time of the check is f5b1b5d. This compares ranking under sparse, independently documented facts. It does not calibrate individual acceptance probabilities, validate 2026 sponsor policies in 2022, or test the six-month residential nonprofit case.

## Reproduction

From the routes directory, run the following with the IFP J-1 zip available locally. No dependencies beyond Python and Node are required.

```sh
python3 host-check/sample.py sevis/additional_J-1_files.zip > /tmp/host-blind.json
diff -u host-check/blind.json /tmp/host-blind.json
python3 host-check/sample.py sevis/additional_J-1_files.zip --reveal > /tmp/host-observed.json
diff -u host-check/observed.json /tmp/host-observed.json
node host-check/score.mjs > /tmp/host-scores.json
diff -u host-check/scores.json /tmp/host-scores.json
```
