# J-1 sponsor list: method and coverage

Built 5 Dec 2026. `list.csv` has 1,096 sponsors designated for at least one of Specialist, Short-term Scholar, Research Scholar, Professor, Intern or Trainee: 124 marked `scan: full`, 972 `scan: light`. It is the input for a per-sponsor website scan. Nothing is filtered by field, host type or funding.

## Was the official list reachable?

No live copy. j1visa.state.gov returned HTTP 503 to every attempt from 19:28 to 19:48 GMT (four tries of the page; the AJAX call needs its nonce, so it was never reached). The fallback is better than expected. Wayback Machine copies of the sponsor-search page from mid-2024 to 23 Jan 2025 contain the **whole table rendered in HTML** (4,196 sponsor-category rows, 1,283 sponsors, with address, phone and website). After that State switched the page to server-side paging, so later snapshots hold only the first 100 rows. The newest full copy (`20250123214016`) is the backbone of the list.

Retry command (writes the full live table to `/tmp/j1-sponsors-raw/official-table45.json`; `build_list.py` picks it up automatically and tags rows `official`):

```
visa-options/sponsors/scripts/fetch_official.sh /tmp/j1-sponsors-raw && \
  (cd /tmp && python3 -I <repo>/visa-options/sponsors/scripts/build_list.py /tmp/j1-sponsors-raw <repo>/visa-options/sponsors)
```

The script reads the nonce from the `wdtNonceFrontendEdit_45` field and POSTs `length=-1` to `admin-ajax.php?action=get_wdtable&table_id=45`. It is untested against a live server; if State rejects the nonce name, try `wdtNonce` from the page's `wpDataTables` JS config.

## Sources and what each contributed

Tags in `sources` and in the per-category brackets of `categories`:

| Tag | Source | Sponsors in list | Only source for |
|---|---|---|---|
| `official-2025-01` | State's designated list, Wayback full copy of 23 Jan 2025 | 1,079 | 185 |
| `official-partial` | 2025-2026 Wayback page and AJAX copies plus Exa's 20 Nov 2026 cache, first ~100 rows each | 166 | 6 |
| `state2024` | State's 2024 sponsor-by-country list (sponsors with 2024 participants), `../../sources/sponsors/state-sponsor-by-country-2024.csv`; still the current edition in June 2026 | 856 | 0 |
| `crosena` | crosena.com directory, a third-party copy of the 2024 list with city and website, "checked against the official list on 28 September 2026" | 856 | 0 |
| `stem` | State's Early Career STEM Research Initiative page, 44 sponsors that asked to meet outside hosts (Exa copy) | 44 | 0 |
| `ice2024` | ICE SEVP Top 500 Program Sponsors of New Exchange Visitors, CY2024 (`newEV_2024`; all categories combined) | 415 | n/a |
| `compilation` | researcherusa.com, Alliance for International Exchange member list, IFP, AIC, Marriott, internationalstudent.us, chamber pages, sponsors' own pages | 82 | 8 |
| `manual` | type, website and notes set by hand in `scripts/manual.csv` | | |

Overlap: 854 sponsors are in both the Jan 2025 official list and the 2024 participant list. 225 designated sponsors had no 2024 participants and appear only through the official list (mostly small colleges). Every STEM-page sponsor is in the official list. Two 2024-list sponsors are missing from the Jan 2025 official list: Stanley Prep and Western New Mexico University (possibly de-designated).

The 2019 participant and sponsor totals and the category flyers give counts only, no sponsor names, so they add no rows.

## Counts

By type: university-college 788, umbrella-third-party 101, own-people-only 92, government-lab-or-agency 51, hospital-medical 41, other-unknown 23. `full` = umbrella + other-unknown.

By category (a sponsor counts once per category): Research Scholar 886, Short-term Scholar 851, Professor 775, Specialist 443, Intern 102, Trainee 102. Among `full` sponsors: Intern 78, Trainee 78, Research Scholar 30, Short-term Scholar 30, Specialist 27, Professor 18.

Every row has a website (full-scan gaps were filled by search); 1,086 have a phone; 1,089 a state.

## How types were set

Name rules first (university, hospital, government, known umbrella words), then 150 hand type overrides and 54 aliases in `scripts/manual.csv` for every `full` row and for names the rules got wrong. Sponsors that run their own fellowships (think tanks, museums, research institutes, companies) are `own-people-only`. "Our reading" in `notes` marks a type I inferred from what the organisation does, not from a statement about outside hosts. Some universities also run placement programmes for outside hosts (Rutgers, UConn, UGA, Ohio State's TOP, the STEM-page universities); they stay `light` except TOP, which has its own row.

## Known holes

- **Designations after 23 Jan 2025** are missing unless they show up in the 100-row fragments or a compilation. Six came only from 2025-2026 fragments (e.g. AMLOTUS, Interglobal San Diego, Fermi Forward Discovery Group). The live list would close this.
- **Categories added to an existing sponsor after Jan 2025** are missing for the same reason. Where a sponsor's own saved page claims them (SHRM, CENET, Cultural Vistas Professor) they are added with the tag `manual` and a note; other sponsors may have the same gap.
- **Compilation-only sponsors are unverified as designated**: Stage-Global (says it holds Research Scholar, Specialist and Short-term Scholar, but is not in the Jan 2025 list), Talent Connect (says newly designated), ICN Group, Teacher Lounge, United Work and Travel, Vanteo, SACC-SF and TOP.
- **Name matching** merges variants by normalised name plus hand aliases. A few separate designations of one organisation stay separate on purpose (AIFS Intern vs Trainee, the Intrax and Camp Counselors USA programmes, two Belgian-American chamber entries).
- **ICE counts**: 9 top-500 sponsors did not match an in-scope sponsor (most run only other categories). The CIEE count attaches to "CIEE, Inc." and Mass General Hospital's to Mass General Brigham, by name similarity. Earlier Top 500 editions (2017 exists at ice.gov) were not used.
- **Crosena** is a commercial site; its rows were used only where they agree with State's lists.

## Files

- `scripts/fetch_official.sh`: retry for the live table.
- `scripts/parse_crosena.py`: turns saved Crosena pages into a CSV.
- `scripts/build_list.py`: merges everything into `list.csv`. Raw downloads stay in `/tmp/j1-sponsors-raw/` (untrusted data, not committed).
- `scripts/manual.csv`: aliases, type overrides, websites and notes set by hand.
