# What do appealed O-1 and H-1B denials say about small or nonprofit petitioners?

Denials of small and residential petitioners recur, and they are almost always dismissed on appeal. The AAO rarely says "too small" outright. It says the job is not a real specialty occupation, the employer relationship is not shown, or the business is not credible. It then cites the size to support that finding. A **zero-employee, volunteer-run nonprofit** lost on exactly this reasoning ([SEP282017_16](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2017/SEP282017_16D2101.pdf)). So did a **4-employee nonprofit with $97,000 income** that claimed to be a cap-exempt research organization ([FEB182016_01](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2016/FEB182016_01D2101.pdf)). Nonprofit cap-exemption claims succeed on appeal only with a documented tie to a university. Research proposals or loose agreements have not been enough. For O-1, the recurring problem is the beneficiary's evidence of acclaim, not the petitioner. Agent petitioners also lose over itineraries and proof that they may act for the employers.

These are appealed denials only. They show the reasons a petition fails, not how often petitions like ours fail.

## What was collected

The USCIS non-precedent decision list ([listing](https://www.uscis.gov/administrative-appeals/aao-decisions/aao-non-precedent-decisions)) is filtered by a "Decision Category" topic. O-1 is topic 4, "I-129 … (Extraordinary Ability – O)", with files under `D8-…O-1_O-2_and_O-3/`. H-1B is topic 9, "I-129 … (Specialty Occupation or Fashion Model – H-1B)", with files under `D2-…H-1B/`. The list has no separate topic for cap exemption: those disputes are filed under H-1B. All decisions from 2015 to 2026-11 were downloaded: **308 O-1 and 6,471 H-1B**, 7.7 GB of PDFs. All have a text layer.

| Year | O-1 | H-1B | H-1B sustained | H-1B remanded |
|---|---:|---:|---:|---:|
| 2015 | 29 | 579 | 13 | 11 |
| 2016 | 24 | 505 | 9 | 18 |
| 2017 | 43 | 723 | 23 | 44 |
| 2018 | 28 | 1,306 | 158 | 96 |
| 2019 | 24 | 1,442 | 221 | 125 |
| 2020 | 24 | 1,181 | 288 | 212 |
| 2021 | 34 | 183 | 21 | 52 |
| 2022 | 24 | 109 | 15 | 26 |
| 2023 | 22 | 78 | 5 | 17 |
| 2024 | 23 | 143 | 17 | 33 |
| 2025 | 22 | 149 | 12 | 36 |
| 2026 | 11 | 73 | 6 | 9 |

Outcomes come from the decision's ORDER line. O-1 results: 271 dismissed, 10 remanded, 1 sustained, 23 motions denied or dismissed, and 3 others. H-1B results: 4,755 dismissed, 788 sustained, 679 remanded, 175 motions denied or dismissed, and 74 others. Of the others, 51 had no ORDER line the parser could read. In 472 H-1B and 40 O-1 cases, the AAO ruled on a motion to reopen or reconsider rather than an appeal.

Other topics, 2015–2026, not downloaded ([other-categories.csv](other-categories.csv)):

| Topic | Decisions |
|---|---:|
| L-1 | 2,136 |
| R-1 | 389 |
| P | 197 |
| I-612 J-1 two-year-rule waivers | 109 |
| H-3 | 52 |
| E-2 | 25 |
| Q | 13 |
| TN | 1 |
| I-140 extraordinary ability | 2,771 |
| I-140 outstanding researcher | 102 |
| I-140 advanced degree / national interest waiver | 5,703 |

The "Section 205 revocation" topics list no decisions in these years. Revocations appear under the visa topic instead.

## How much the decisions say about the petitioner

We sampled 60 decisions at random: 30 O-1 and 30 H-1B ([sample-coded.csv](sample-coded.csv)). Every O-1 decision and 27 of the 30 H-1B decisions describe the petitioner in a phrase, such as "a dance studio", "an IT consulting company" or "a university". Few give a size. **8 of 30 H-1B decisions** state employees, revenue or a founding year, but **only 1 of 30 O-1 decisions** does. Across the full H-1B set, a pattern match finds a stated employee count in at least 524 of 6,471 decisions, 8%. That is a lower bound: the match missed 3 of the 7 counts found by hand in the sample. No sampled petitioner was a nonprofit. Of the 30 O-1 petitioners, 4 were agents and 1 was a university. A model read each sampled decision and coded it. We reviewed every coded row and checked six of them against the text.

When a decision does state the employee count, the H-1B appeal is almost never sustained. It happened 2 times in 408 such appeals, against 768 of 5,591 where no count is stated. This reflects how decisions are written. The AAO quotes the employee count when size is part of its doubt, and short sustain decisions omit the petitioner's details. The comparison does not show that small petitioners lose more often.

## Grounds that recur

**O-1 sample (30).** 24 failed on the beneficiary's evidence: fewer than three of the eight O-1A criteria (six for O-1B), no major award, or press that was not about the beneficiary or not in major media. 2 O-2 petitions fell because the main O-1 petition had failed. 4 turned partly on the petitioner:
- agent authority or itinerary in 2 cases, one remanded and one dismissed;
- a possible shell production company;
- a startup's lack of "distinguished reputation" under the critical-role criterion.

None of these depended on the petitioner being small, except that criterion.

**H-1B sample (30).** 21 involved "not a specialty occupation". In 11, the duties or end-client work were unspecified, which matters mostly for IT staffing. 7 failed on no employer-employee relationship. Others cited a mismatched labor condition application or an unqualified beneficiary. 4 appeals were dismissed as moot after a later approval, 1 because the papers were signed improperly and 1 summarily. Size or newness was part of the reasoning in 6 of 30.

**Where being small, residential or nonprofit is the reason** ([relevant.csv](relevant.csv), 246 decisions rated high or medium):
- **Tiny staff makes the job implausible.** A 1–2 employee firm or a volunteer-run nonprofit is asked who does the routine work and who supervises. The AAO doubts the role needs a degree, or that the job exists. 97 of 102 such decisions were dismissed and none sustained.
- **A home or residential address makes the business doubtful.** The AAO and the Director cite residential zoning, missing proof that staff may work there, site visits that found no one, and virtual offices. 63 of 74 were dismissed and 9 remanded. Photos of a home office and a deed did not change the result in [JUL182018_01](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2018/JUL182018_01D2101.pdf).
- **Nonprofit cap exemption fails on affiliation or research.** Of 60 decisions, 43 were dismissed, 8 remanded and 5 sustained. Petitioners lose by relying on:
  - internship, clinical-placement or student-fellowship agreements without shared ownership or control;
  - proposals rather than ongoing research, as a "nonprofit research organization" must be "primarily engaged" in research;
  - a written agreement that did not exist when the petition was filed.

  Every sustained case had a documented university affiliation: 2 community health centers, a school system, and 2 placements of the beneficiary at a qualifying entity.
- **O-1 agents.** Of 31 decisions, 29 were dismissed. The agent had no proof of authority from the employers or venues, an incomplete itinerary, or confused employer and agent roles.

Stipend-only, unpaid and fellowship arrangements barely appear: 8 and 4 decisions, none decided on that point.

## The decisions closest to our case

- [SEP282017_16](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2017/SEP282017_16D2101.pdf): a nonprofit "run entirely by volunteers" with zero employees petitioned for a manager. Dismissed. The volunteers' schedules were undocumented, so the AAO could not tell who would take the routine work off the beneficiary.
- [FEB182016_01](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2016/FEB182016_01D2101.pdf): a 4-employee nonprofit with $97,000 gross income, whose directors worked 0.5–2 hours a week, claimed to be a nonprofit research organization. Dismissed, because its research papers were only proposals.
- [FEB272020_23](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2020/FEB272020_23D2101.pdf): a humanitarian nonprofit claimed to be a research organization. Denied on certification, with the AAO setting out the two-prong test: nonprofit status, then "primarily engaged in research" judged on the whole record.
- [SEP302016_04](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2016/SEP302016_04D2101.pdf): a peace-education nonprofit claimed affiliation with a college through a student fellowship program. Dismissed, with no shared ownership or control.
- [APR262018_10](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2018/APR262018_10D2101.pdf) and [FEB262019_04](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2019/FEB262019_04D2101.pdf): sustained. Nonprofit health centers proved affiliation with a university through a written affiliation agreement.
- [MAR302026_02](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2026/MAR302026_02D2101.pdf): one of only 2 decisions applying the current affiliation rule, which requires a formal written agreement and that "a fundamental activity" of the nonprofit directly contribute to the university's research or education. Dismissed, because no agreement existed at filing.
- [JAN292018_05](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2018/JAN292018_05D2101.pdf): zero employees and $500 income. Dismissed.
- [MAY102018_15](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2018/MAY102018_15D2101.pdf): a 3-employee firm in a private home whose cap-exemption claim also failed. Dismissed.
- [NOV292019_07](https://www.uscis.gov/sites/default/files/err/D2-Temporary-Worker-in-a-Specialty-Occupation-or-Fashion-Model_H-1B/Decisions_Issued_in_2019/NOV292019_07D2101.pdf): an individual sought a tutor in her home. Dismissed.
- [OCT202016_01](https://www.uscis.gov/sites/default/files/err/D8-Aliens-of-Extraordinary-Ability-or-Achievement_O-1_O-2_and_O-3/Decisions_Issued_in_2016/OCT202016_01D8101.pdf): an O-1 agent's signed deal memos and itinerary were enough to show its authority. Remanded.
- [FEB262021_02](https://www.uscis.gov/sites/default/files/err/D8-Aliens-of-Extraordinary-Ability-or-Achievement_O-1_O-2_and_O-3/Decisions_Issued_in_2021/FEB262021_02D8101.pdf): the agent had no authorization from the venues. Dismissed.
- [JUN232022_01](https://www.uscis.gov/sites/default/files/err/D8-Aliens-of-Extraordinary-Ability-or-Achievement_O-1_O-2_and_O-3/Decisions_Issued_in_2022/JUN232022_01D8101.pdf): the O-1 worksite was a residential property and the itinerary was vague. Dismissed.

## Limits

- **Appealed denials only, with no denominator.** Approvals, unappealed denials and petitions never filed are absent. Petitioners who expect to lose an appeal may not file one. Sustain rates describe appeals, not petitions.
- **The rules changed.** Nearly all cap-exemption decisions apply the pre-2025 wording. The 2026 decisions above quote the newer wording, which looks looser. We cannot yet tell how it is applied.
- **The H-1B set is dominated by IT staffing**, and 2018–2020 hold 61% of it. Few cases involve researchers or residential nonprofits.
- **Redaction and OCR.** Names, places and often dates and dollar figures are redacted. OCR errors limit regex matching. Outcome parsing failed for 51 H-1B files, marked `other`.
- **Coverage gaps.** In 24 months the site's paging repeated rows instead of showing all of them. Requests built from the file-name pattern found the 601 missing H-1B decisions. Their counts match the listing totals in all but one month, where they found 11 more files than listed. Two file names appear under two URLs, and only one copy was kept.
- **`relevant.csv` comes from model triage.** A model screened keyword hits and rated each one, often from passages rather than a full read. We read only the decisions named above. Low-rated and false-positive hits are kept in `coding/triage/out-*.csv`, and all keyword hits are in `relevant-hits.csv`.

## Reproduce

From this folder (`raw/` and `text/` are git-ignored; scripts use only the standard library plus poppler's `pdftotext`/`pdfinfo`):

```sh
python3 -I scripts/listing.py listings --monthly 4 9      # O-1, H-1B listing, per month
python3 -I scripts/probe.py listings/listing-9.csv listings/log-49.txt listings/probe-9.csv   # needs the crawl log
python3 -I scripts/listing.py listings/other 1 2 3 ...    # counts for other topics
python3 -I scripts/download.py raw o1=listings/listing-4.csv h1b=listings/listing-9.csv h1b=listings/probe-9.csv
python3 -I scripts/index.py .        # text/ and decisions.csv
python3 -I scripts/sample.py .       # sample-ids.csv (seed 20261206)
python3 -I scripts/relevant.py .     # relevant-hits.csv
```

`sample-coded.csv` and `relevant.csv` were coded by model agents and reviewed as described above. The triage instructions are in `coding/triage/prompt.txt`.
