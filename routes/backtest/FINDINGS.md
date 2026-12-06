# Four historical J-1 placements

The model kept all four observed routes open. None appeared among its first three recommendations. Only one case tests a named sponsor. The Japanese School of New York hosted a principal through IIE’s Specialist program. IIE ranked eighth of 13 sponsors, exactly where it ranked with every host answer blank. The evidence does not establish that host-specific ranking improves on the defaults.

| Observed placement | Route scored | Documented answers | Rank of 24, frozen → working | Rank with all answers blank, frozen → working |
|---|---|---:|---:|---:|
| Japanese School of New York, 2025 | IIE Specialist | 3 | 8 → 8 | 8 → 8 |
| University of Kansas, 2022 | Other Specialist sponsor, actual sponsor Laurasian | 4 | 19 → 19 | 18 → 18 |
| The Galloway School, reported 2018 | Intern/Trainee, actual sponsor CIEE | 2 | 14 → 14 | 15 → 14 |
| Siemens Healthineers, 2018 | Intern/Trainee, actual sponsor Cultural Vistas | 2 | 14 → 14 | 15 → 14 |

The two internship reports expressly identify a J-1 intern. The model represents interns and trainees together. Its named CIEE and Cultural Vistas entries offer different categories, so neither internship counts toward the named-sponsor result. The Kansas Specialist program also sits outside the 13 named routes. These three tests measure whether the applicable generic route survives. The IIE and Laurasian cases link documented participation to program-specific visa evidence. No individual visa or consular decision was inspected.

**One concrete miss concerns duration.** Kansas received a grant to host its coordinator for two years. The frozen model rejects an exact 24-month answer and caps the generic Specialist stay at 12 months. Both runs use the available “over 12 months” band. The State Department identifies Laurasian and IIE program numbers with special permission for longer stays. These are program-specific exceptions. The Japanese ministry’s dispatch program also has an exclusive sponsor. Other schools cannot assume this program is open to a general applicant. [State Department Foreign Affairs Manual, Specialist](https://fam.state.gov/FAM/09FAM/09FAM040205.html) · [Kansas host report, pp. 4 and 23](https://ceas.ku.edu/sites/ceas/files/documents/Annual%20Reports/Annual%20Report%202022-23%20Final%20Accessible.pdf) · [Japanese ministry procurement record, row 2](https://www.mext.go.jp/content/20261125-mxt_kaikesou01-000053325_66.pdf)

## What the comparison measures

Run `node backtest/run.mjs` from the routes directory. It evaluates the engine and both data files at git commit `0666fe6ff0cbff74ac1822caaeb19e39121dab54`, then the files in the checkout. The table above records working model digest `d61eaa5955b2c3df2ba750e2f71f962002db653438742c15d43a43d4557bee1f`. The runner prints a fresh digest, the observed variant’s status, and the host-specific and blank-input ranks. Rank follows the engine’s exploration order. An untried higher-ranked option could also have worked.

The four rows are a convenience sample of public success reports from host and sponsor searches. There are four distinct hosts and three route IDs. Searches found no matched failed applications or records of every sponsor approached. No success probability, false-positive rate, or optimal outreach order can be estimated. The two Specialist cases concern Japanese government-supported programs with duration exceptions. No exact Research Scholar or Short-Term Scholar case qualified. No case tested a new, zero-staff residential nonprofit.

Only facts established independently of an individual's observed visa route enter the questionnaire. In particular, program-specific sponsorship rules, post-placement recollections of pay or supervision, and nationalities guessed from names supplied no answers. Kansas’s intended duration was already set by the program. The New York assignment at the operator’s all-day school supports the dedicated-workplace inference. [Case coding and evidence by answer](cases.json) · [Public source URLs](sources.json)

The host facts predate the placements or are historical IRS ruling dates. Several source copies or later outcome confirmations were published afterwards. The 2026 frozen model also postdates every placement. It ranks today’s catalog, including routes unavailable then. This is retrospective retrieval, with no point-in-time reconstruction of the earlier candidate set. Existing project research already covered Laurasian and JOI. The individual placements were selected with their outcomes visible, though those outcomes were withheld from the scorer.

The Fulbright Visiting Scholar form lets institutions choose Research Scholar or Professor. A host biography alone could not resolve that choice. Cenet’s Industry Research Bridge announcement identifies a sponsor and category but describes planned places without naming a host that admitted a participant. Cultural Vistas’ own New York office is a self-hosting case. None enters the four-host denominator. [Fulbright host form, p. 3](https://fulbrightscholars.org/system/files/private-documents/FY24%20IRF%20Template.pdf) · [Cenet program announcement](https://www.cenet.org/impact/advancing-global-industry-research-collaboration)

Source snapshots include extracted web text and selected PDF pages. The old Laurasian FAQ returned HTTP 404 on direct download. Its two short indexed passages are preserved and the Kansas award report independently confirms the intended stay.

**Follow-up on the Kansas finding.** The revised questionnaire accepts an exact 24-month stay. A host with a confirmed Laurasian P-3-05588 or IIE P-3-14039 Japanese-language Specialist placement can select that program to score its three-year allowance. Generic Specialist enquiries still use the ordinary 12-month limit. The retrospective ranking withholds the known sponsor from the inputs. The program-specific check is a regression test of the correction, not independent evidence that the ranking improved.
