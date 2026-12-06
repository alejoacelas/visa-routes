# Which small US organisations host researchers from abroad, by any visa?

OpenAlex points to roughly **800 small US non-university organisations** that list a researcher from abroad for one or two years between foreign affiliations. Hand checks suggest only **about one candidate in five** was physically at the host. The best tier holds 1,752 author–host pairs at 796 hosts, 2018–2025. Eight of 40 sampled pairs plausibly sat at the host. Two of those eight look like ordinary jobs rather than visits, which leaves 6 of 40 (15%) that look like visits. A 40-pair sample is small: the 95% interval for 8/40 runs from about 10% to 35%. That puts real on-site stays in this tier somewhere between about 120 and 600 pairs over eight years. Treat that as an order of magnitude. The hosts list is useful for matching against the J-1 site names. Its counts are not visitor counts.

The 62 organisers that run comparable residencies and fellowships split almost evenly. 35 make a public statement about visas and 27 say nothing we found. J-1 is the visa named most often (12). Visitor visas (10) and ESTA (8) come next, mostly from artist residencies and from short programmes that host people for less than 90 days. No organiser names O-1 for its participants.

## How the list was built

| Step | Institutions or pairs | Hosts |
|---|---:|---:|
| US institutions of type nonprofit, company, facility, archive or other, with 1–499 works in 2018–2025 and no university, hospital or government parent | 14,395 | |
| Author–host pairs that pass the affiliation-history rule (raw) | 42,068 | 5,951 |
| …after dropping country-suffixed branch names and credit-string hosts, and requiring foreign years strictly before and after (filtered) | 4,873 | 1,475 |
| …and the author's own affiliation string on a host-tagged work names a US place (address checked) | 1,752 | 796 |

The affiliation-history rule: the host appears in at most two calendar years, all within 2018–2025. The author has a non-US affiliation in a year at or before the first host year, and another at or after the last one. No other US affiliation appears in the host years. Home country is the country of the latest non-US affiliation at or before the first host year. China (233), the UK (169), Canada (119), India (75) and Australia (71) lead the address-checked tier.

The data is the OpenAlex public snapshot of 14 October 2026. It was read from the free S3 bucket: the institutions table, and only the affiliations column of all 101 million author records. The address check used 106 OpenAlex API list calls without a key. The precision dumps used 80 more.

## Precision

| Sample of 40 | Plausibly at host | Remote co-affiliation | Data error | Unclear |
|---|---:|---:|---:|---:|
| Address-checked tier | 8 (2 look like employment) | 12 | 19 | 1 |
| Raw tier | 2 (neither a visit: one corporate transfer, one US-based employee) | 37 combined | | 1 |

The judgements come from each author's OpenAlex affiliation history and their raw affiliation strings on the host-tagged works. Host websites were not checked, so "plausibly at host" means a full street address and a career pattern that fit a visit. Per-pair judgements are in `precision-check.csv`.

## Main ways the method is wrong

- **Wrong organisation.** Name matching ties foreign bodies to US ones: Winterthur (Switzerland) to Winterthur Museum, Lyon's CITI lab to Citigroup, SECORE Miami to HistoryMiami, and staff of a foreign parent to "X (United States)". This was the largest error in the raw tier. The filters remove the branch names but not the other collisions.
- **Credit strings.** Consortium, society and network names ("Collaborative Group", "International Parkinson and Movement Disorder Society", "Creative Commons" licence text) get parsed as affiliations. The ratio filter drops hosts with more than 0.2 candidates per work. It also dropped a real host: the Machine Intelligence Research Institute had 18 raw candidates on 56 works, and none survive.
- **Merged authors.** One OpenAlex author ID can hold several people with a common name, which manufactures foreign "before and after" years. This was the commonest error in the best tier (8 of 19 errors).
- **Remote co-affiliation.** Programme partners, guideline panels and remote organisations such as ALLFED look the same as visits in bibliographic data.
- **Years are publication years, not stay dates.** A six-month visit can show as one year, or as none if nothing is published.
- **Recall is unknown and probably low.** Visitors who publish nothing from the host, or list only their home institution, never appear. Most AI-safety and metascience peers of Mox are absent or nearly absent from OpenAlex as institutions: Mox, Lightcone, Constellation, FAR.AI and Redwood were not found in the small-host set. A host with no visitors here is not a host without visitors.
- **"Small" means few papers, not few staff.** CVS Health, Netflix and Citigroup pass the works cap.

## What organisers say about visas

`organisers.csv` has 62 rows: 30 research residencies and fellowships (tier 1) and 32 artist and writer residencies with lodging (tier 2). 53 rows have a public general contact address or form. One organisation can name several visa types, so the counts overlap.

| Statement | Organisations |
|---|---:|
| Names J-1 | 12 (Mox, MATS, Constellation/Astra, Foresight, SLMath, MBL, Berggruen and others; ISCP names it only to say it cannot issue one) |
| Names B-1, B-2 or a "visitor"/"tourist" visa | 10 |
| Names ESTA / Visa Waiver | 8 |
| Names F-1 CPT/OPT, H-1B, TN or E-3 | a few each, mainly for employment or fellow eligibility |
| Names O-1 for participants | 0 |
| Says it sponsors a visa itself or through a partner sponsor | 12 |
| Offers only an invitation letter, guidance or fee help | 12 |
| Says it cannot sponsor or help | 10 |
| No visa statement found | 27 |

Three statements show the range:
- MATS, which has moved from visitor visas to J-1: "provides J1 visas for non-American participants". [FAQ](https://www.matsprogram.org/faq)
- ISCP, which hosts 3–12 month stays: "Most of ISCP artists and curators enter the United States with B1/B2 visa or through a Visa Waiver Program." [FAQ](https://iscp-nyc.org/apply/faq)
- SLMath, which chooses by length of stay: under 90 days on ESTA or B-1, longer on a J-1 it sponsors itself. [Flowchart](https://www.slmath.org/ckeditor_assets/attachments/2981/SLMath_Visa_Flowchart_-_Updated_August_2025.pdf)

Each quote and its URL are in the CSV. The CSV notes say where evidence of participants from abroad is weak, such as eligibility text only or a single resident.

## What we could not do

- The precision check read only OpenAlex records and paper strings. No host websites were opened for the 40 sampled pairs.
- Recall cannot be measured without a list of known visitors. A next step could match the host names against the J-1 site names in `../../sevis/`.
- The OpenAlex API now gives keyless users $0.10 a day, about 1,000 list calls. The snapshot made the full scan possible without a key.

## Reproduce

From this folder (raw files go to the ignored `raw/`):

    uv run --with duckdb python -I scripts/institutions.py .
    uv run --with duckdb python -I scripts/scan_authors.py . 8      # ~30 min, reads ~5 GB of the snapshot
    uv run --with duckdb python -I scripts/classify.py .            # writes raw/filtered-pairs.csv
    uv run python -I scripts/fetch_works.py .                       # 106 API calls
    uv run --with duckdb python -I scripts/classify.py .            # final tiers, hosts.csv, sample
    uv run python -I scripts/precision_dump.py .

`organisers.csv` is rebuilt from the saved Exa results by `scripts/build_organisers.py`.
