# Add Global Expert Fellowship landing page

URL: https://github.com/manifoldmarkets/mox-sf/pull/88
Retrieved: 2026-12-05
Fetched: exa-pp-cli contents (Exa cache/livecrawl; published None)

---

# Add Global Expert Fellowship landing page

- State: merged
- Author: carolinaollive
- Created: 2026-06-09T19:32:24Z
- Updated: 2026-06-17T14:50:49Z
- Repository: manifund/mox-sf
- Number: #88
- +1285 -0 in 3 files
- Merged: 2026-06-17T14:50:49Z
- Merge commit: 0c60a55a09874331954f553107a1d6831221716b

---

## Summary 
 
Adds a standalone /gef landing page for the Mox Global Expert Fellowship. 
 
The page preserves the designed standalone experience exactly in its own route: 
- custom GEF layout and copy 
- selected font trio: Instrument Sans, Fraunces, and IBM Plex Mono 
- Mox photos from existing /public/images 
- scroll-driven marquee and local interest form UI 
 
## Notes 
 
This intentionally does not adapt the page to the rest of the repository design system. The route is isolated under app/gef/ with CSS modules so it can be reviewed as its own landing page. 
 
## Validation 
 
- Started local Next dev server and checked GET /gef returns 200 OK. 
- Verified rendered HTML includes the GEF hero, marquee terms, form fields, metadata for https://moxsf.com/gef, and no immigration copy. 
- bun run lint is unavailable in this repo. 
- bunx tsc --noEmit did not complete locally and was stopped after hanging without output. 
 
Existing local env warnings appeared from portal/session health endpoints requiring env vars, not from the /gef route. 

## Timeline

- someone committed

**vercel[bot]** commented on 2026-06-09T19:32:28Z:

> Someone is attempting to deploy a commit to the **Manifund** Team on Vercel.
> 
> A member of the Team first needs to authorize it.
> 

- someone committed

- someone committed

**vercel[bot]** commented on 2026-06-11T21:31:38Z:

> [vc]: #gLvudhmZ1a/aHaoqcldV+P/0ETDdpwZhr5Nw5pXsUI8=:eyJpc01vbm9yZXBvIjp0cnVlLCJ0eXBlIjoiZ2l0aHViIiwicHJvamVjdHMiOlt7Im5hbWUiOiJtb3gtc2YiLCJwcm9qZWN0SWQiOiJwcmpfa3hRZkNFT1pBWFh5V1hrZkFLSkJVMWlGYTR0SCIsInYwIjpmYWxzZSwicm9vdERpcmVjdG9yeSI6bnVsbCwiaW5zcGVjdG9yVXJsIjoiaHR0cHM6Ly92ZXJjZWwuY29tL21hbmlmdW5kL21veC1zZi9DWnh6S0V2RGduQmp4cVZyRWN2RjRVdTJDejg0IiwicHJldmlld1VybCI6Im1veC1zZi1naXQtZm9yay1jYXJvbGluYW9sbGl2ZS1jb2RleC1nZWYtbGFuZGluZy1wYWdlLW1hbmlmdW5kLnZlcmNlbC5hcHAiLCJuZXh0Q29tbWl0U3RhdHVzIjoiREVQTE9ZRUQiLCJsaXZlRmVlZGJhY2siOnsicmVzb2x2ZWQiOjAsInVucmVzb2x2ZWQiOjAsInRvdGFsIjowLCJsaW5rIjoibW94LXNmLWdpdC1mb3JrLWNhcm9saW5hb2xsaXZlLWNvZGV4LWdlZi1sYW5kaW5nLXBhZ2UtbWFuaWZ1bmQudmVyY2VsLmFwcCJ9fV0sInJlcXVlc3RSZXZpZXdVcmwiOiJodHRwczovL3ZlcmNlbC5jb20vdmVyY2VsLWFnZW50L3JlcXVlc3QtcmV2aWV3P293bmVyPW1hbmlmb2xkbWFya2V0cyZyZXBvPW1veC1zZiZwcj04OCJ9
> The latest updates on your projects. Learn more about Vercel for GitHub.
> 
> | Project | Deployment | Actions | Updated (UTC) |
> | :--- | :----- | :------ | :------ |
> | mox-sf | Ready Ready | Preview, Comment | Jun 11, 2026 9:32pm |
> 
> 
> 

- vercel[bot] deployed

- wearsshoes ready_for_review

- carolinaollive merged

- carolinaollive closed
