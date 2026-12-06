# How often did the model suggest the sponsor in the exchange record?

The frozen model put the recorded sponsor in its first three suggestions for **63 of 105** selected FY2022 J-1 records (60%). It did just as well with every questionnaire answer blank. Simply suggesting the three sponsors most often observed in FY2019–21 recovered **101 of 105** (96%). Those three were CIEE, IIE and IREX. This measures sponsor retrieval among the model’s 13 named sponsors. It gives no estimate of the chance a sponsor will accept another host.

| Method | All 105 records | 73 with new site labels | 32 with previously seen site labels |
|---|---:|---:|---:|
| Frozen model with recorded field and stay | 63 | 50 | 13 |
| Frozen model with all answers unknown | 63 | 50 | 13 |
| Revised model with recorded field and stay | 49 | 42 | 7 |
| Revised model with all answers unknown | 62 | 49 | 13 |
| FY2019–21 sponsor frequency | 101 | 69 | 32 |
| Same-site sponsor history, then FY2019–21 frequency | 101 | 69 | 32 |

The recorded sponsor **and** its recorded category as that sponsor’s best option appeared in the first three for 42 records in the frozen model and 28 in the revised model. Neither model excluded an observed sponsor/category pair. On Research Scholar alone, frozen sponsor retrieval was 35/72 and revised retrieval was 21/72. Both retrieved 28/33 Specialists. The overall and sponsor-only top-three counts happened to agree. Eight of 13 sponsors have no observations in this filtered test. CIEE alone accounts for 62/105. Independent companies, universities and grant-specific programs share this sample.

## Which records count

The Institute for Progress published redacted SEVIS records obtained from ICE. The “Student” worksheets include seven observed categories in FY2022, including Research Scholar and Specialist. The separate Academic Training files describe a different program. The data provider flags incomplete FY2023 coverage. We use the FY2019–21 files for history and the FY2022 file for testing. [Data documentation](https://github.com/Institute-for-Progress/OPT-observatory) · [Public source archive](https://drive.google.com/file/d/1hDejWebs4aXIf-72tLs85LKj0Fv5daN-/view)

Of 102,508 FY2022 worksheet rows, 60,408 were labeled Research Scholar and 2,401 Specialist. There were zero Short-Term Scholar rows. Of the 62,809 relevant rows, 25,562 had a recorded program start during federal FY2022. Of those, 10,792 had both a visa issue date and an entry date on or before September 30, 2022. We retained ACTIVE and INACTIVE cases with a primary site name, sponsor, person key and program number. Removing duplicate person/program/start/site/category combinations yielded 10,752 records. Exact normalized sponsor aliases linked 105 to the catalog. The other 10,647 do not count as failures. The extract is conditional on documented visas and entries. It omits some legitimate visa-exempt entrants and changes of status. A visa date and entry date establish recorded events and may predate the listed program. We have no case-level consular decision or completion certificate. [Annual inclusion counts](flow.json)

The sponsor is SPONSOR_NAME. The site is PRIMARY_SOA_NAME. Sites are compared as normalized labels, with punctuation and capitalization removed. Abbreviations, campuses, spelling variants and corporate suffixes can split one host. A site’s past appearance is determined using earlier records from all sponsors. The sponsor-history baseline uses only earlier records matched to a named sponsor. Each record gets equal weight. The result will weight a site with many participants more heavily. Independent applications, unique institutions, declined cases and optimal outreach order have different denominators.

## What goes into the model

The scoring code passes the recorded subject-field family when it maps clearly to one questionnaire answer (88 records) and a duration band calculated from the recorded program dates (87). The remaining field and duration answers are unknown. The field crosswalk deliberately leaves ambiguous CIP families unassigned. “Over 12 months” includes programs that exceeded the frozen model’s exact-number input range. A recorded end date can reflect an amendment after admission. Dropping duration gives 63/105 frozen and 62/105 revised. Neither the sponsor, the category, the site name, the visa outcome nor the history ranking is a model input. Funding amounts cannot establish how much the host was willing to spend, the sponsor is not necessarily the payer, and nationality restrictions changed after these placements.

All model revisions postdate the data. The model compares the 2026 catalog, which includes sponsors unavailable in 2022. Only the frequency benchmarks have a chronological training/test split. A low sponsor rank may reflect other viable options or the existence of a specific partnership that the questionnaire does not ask about. Frequencies establish a history of participation at recorded sites. They cannot establish that those sponsors were available to a new residential nonprofit. [Sponsor/category counts for the interface](sponsor-evidence.json) · [Grouping and scoring inputs](cohort.json)

## Two hosts with independently documented answers

Cub Creek Foundation, a ceramic-arts nonprofit where residents lived and worked on the grounds, appears as a primary site for **International Arts & Artists, Research Scholar**. A 2019 exhibition host documents Cub Creek’s 501(c)(3) status, its operating history, and its studios and separate lodgings. Those four host answers placed IA&A ninth of 13 sponsors in both revisions. The model selected the right category. We left staffing, pay, supervision and individual duties unknown. The historical record establishes a precedent for a residential arts organization with dedicated studios. [Hood College’s 2019 exhibit account](https://www.hood.edu/news/cub-creek-foundation-ceramics-exhibit)

Genentech appears twice as a primary site for **IIE, Research Scholar**. Its 2010 corporate account establishes that it was a long-operating US biotech company conducting its own research. Using its legal form, field, research and operating history, both models placed IIE tenth and displayed Specialist as its best category. Research Scholar remained open. These two host lookups were chosen after seeing site names to cover an arts residency and a commercial research site. Their three records are already in the 105. [Genentech’s 2010 account](https://www.gene.com/media/news-features/25th-anniversary-of-first-product-approval) · [Host inputs](host-facts.json) · [Matched records](host-matches.json)

## Reproduce

From the routes directory, run the following commands. The scoring step needs only Node, git and the committed aggregates. The optional extraction step uses the ignored public archive and verifies its checksum first.

```sh
node sevis/score.mjs 4d2483296cf59197588460eeea288f8a6fe5deff
node sevis/score.mjs
echo '922c4b0b14f0f80460d481180aaf651fe3bc92c068c878280af575dbfd1dfa7c  sevis/additional_J-1_files.zip' | shasum -a 256 -c -
uv run sevis/extract.py sevis/additional_J-1_files.zip
```

The first command compares the frozen commit `0666fe6` with `4d24832`, the revision in the table. The second compares it with the current checkout. Each run reconciles the case total against the inclusion counts and the per-sponsor evidence. Extraction uses individual keys only for deduplication and emits grouped records without identifiers or addresses.
