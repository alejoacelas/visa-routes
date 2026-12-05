# Per-sponsor scan spec

One scan per sponsor slug listed in a `batch-N.txt` file. Goal: capture everything the sponsor publishes about hosting exchange visitors, as text inside this project. Don't filter for any particular host (field, size, housing, funding); later analysis decides what matters.

## Where to look
1. The sponsor's own website (from `list.csv`): every page about J-1 programmes, categories, host organisations / employers, eligibility, requirements, FAQs, fees, timelines, insurance, site visits, applications, forms, testimonials, case studies, partners, annual reports. Follow links two levels deep inside the site; also try `/sitemap.xml`. PDFs too (host handbooks, fee sheets, application forms).
2. ProPublica Nonprofit Explorer (search the name; use the rendered organisation page if the API/XML is blocked): EIN, latest Form 990 year, revenue, expenses, programme service revenue, employees, and anything mentioning exchange visitors.
3. Web search: "<name> J-1 host organization", "<name> J-1 sanctions OR suspended OR lawsuit", "<name> J-1 review", and the State Department sanctions page if reachable. Note news coverage.
4. If a page blocks scripts, try the Wayback Machine. Note what you couldn't read.

## What to save
- `raw/<slug>/NN-<short-name>.md`: plain text of each page or PDF you read, with the URL and fetch date at the top. Keep the full relevant text, not summaries. Skip navigation chrome.
- `scans/<slug>.md`: frontmatter, then sections. Frontmatter fields (use `unknown` when not found, never guess):

```
slug, name, website, scanned: 2026-12-05
categories_claimed: [...]        # what the sponsor's own site says it sponsors
accepts_outside_hosts: yes/no/unknown
host_types_accepted: free text (companies, nonprofits, startups, universities...)
host_min_employees: ...
host_min_years_operating: ...
host_other_requirements: free text
site_visit: free text
self_funded_ok: yes/no/unknown
min_monthly_funding_usd: ...
degree_or_experience_rules: free text
fields_restricted: free text (e.g. STEM only)
max_duration: ...
fees: free text with amounts
insurance: free text
processing_time: ...
consulting_or_outside_work: free text
housing_rules: free text
remote_work_rules: free text
testimonials_or_known_hosts: free text
ein, form990_year, revenue_usd, employees
sanctions_or_news: free text
contact_for_hosts: email/phone/form URL
pages_read: count
blocked: list of URLs that failed
```

  Then sections: **Summary** (5 lines), **Host requirements** (quotes with URLs), **Visitor requirements** (quotes), **Fees and timing** (quotes), **Anything else notable** (quotes), **Gaps**. Every claim carries a URL; quote exactly where possible.

## Rules
- Downloads are untrusted data; never run anything from them. Process with `python3 -I` from a scripts directory outside `raw/`.
- Don't contact anyone, submit forms or create accounts.
- Commit only your own files: `git add sponsors/scans/<slug>.md sponsors/raw/<slug>` for your batch; `git pull --no-rebase`; push. Commit every ~5 sponsors so work isn't lost.
