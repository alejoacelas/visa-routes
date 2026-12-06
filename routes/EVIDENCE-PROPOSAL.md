# How host and sponsor records can ground the visa routes model

The organiser is deciding which routes deserve an enquiry and what to clarify with each sponsor. A documented placement answers a concrete part of that question: a particular sponsor served a particular host in a particular category and year. A current sponsor rule can establish whether the organiser faces the same conditions. Estimating how often an enquiry like theirs will succeed requires another kind of record.

## What we learned

The SEVIS release names the sponsor and the primary site separately. For FY2022 we restricted the test to Research Scholar and Specialist records with a program start that year, recorded visa and entry dates by year end, and a named site. After deduplication, 10,752 records qualified. Of these, 105 matched five of the 13 named sponsors in the tool. The file contained no Short-Term Scholar rows. Failure to match the catalog says nothing about a host’s eligibility. [Source release](https://github.com/Institute-for-Progress/OPT-observatory) · [Extraction and backtest](sevis/FINDINGS.md)

| How the three sponsors were chosen | Recorded sponsor in the first three, out of 105 |
|---|---:|
| Original model, questionnaire blank | 63 |
| Original model, available field and stay answers | 63 |
| Revised model, questionnaire blank | 62 |
| Revised model, available field and stay answers | 49 |
| Three most frequent sponsors in FY2019–21 | 101 |

The test rewards predicting whom the host actually used. CIEE alone accounted for 62 records. Neither model excluded an observed sponsor/category pair, but most host answers were unknown. A referral, an exclusive program or an existing relationship could explain a placement. We have no record of alternative offers, refusals, abandoned enquiries or hosts who never applied. The historical frequency result therefore gives us a strong comparison for predicting sponsor choice and little basis for predicting acceptance at a new small nonprofit. [Methods and limitations](sevis/FINDINGS.md)

Cub Creek Foundation illustrates what individual records add. International Arts & Artists sponsored a Research Scholar there. A 2019 account describes a ceramics nonprofit with studios and lodging on the grounds. The models ranked that sponsor ninth of thirteen. This is evidence that residential accommodation and a dedicated worksite coexisted in a real placement. The record does not establish who supervised the scholar, whether the host had paid staff, or whether working in a residence would qualify. In a separate test, researchers coded six hosts before seeing their sponsors. The revised model put none of the six recorded sponsors in its first three. Only two of those six records had active status. No verified case closely matches the zero-payroll residential nonprofit. [Cub Creek account](https://www.hood.edu/news/cub-creek-foundation-ceramics-exhibit) · [Six-host comparison](host-check/FINDINGS.md)

## Proposal for using the evidence

1. **Document the distinct hosts.** Link each recorded site to its organisation, retaining the original site name, year, category and sponsor. Hide the sponsor during research. Use dated independent sources for the host’s legal form, worksite, staffing, actual participant duties, supervision and funding. Distinguish facts about the organisation from facts about one placement. Record the source of each answer and leave missing facts unknown.
2. **Make similarity testable.** For each new host, retrieve precedents sharing facts that matter to the applicable category. Compare work and supervision arrangements before treating a shared label such as “residency” as meaningful. Record material differences and how many relevant facts were actually known. A single matching trait and five unknowns provide weak grounds for calling two hosts similar.
3. **Keep the scope of each conclusion explicit.** Test a hard exclusion against the exact current requirement, sponsor, category and affected participants. A published sponsor preference supports a directional concern and a question for that sponsor. Extending it across sponsors or assigning a numerical penalty requires additional evidence. An undocumented trait in past placements supplies no penalty. A conflict between a historical placement and a current rule calls for checking dates, program exceptions and host identity.
4. **Evaluate the match before relying on its order.** Freeze the matching method, hold whole organisations out, and test on a separate year using only information available beforehand. Compare with historical sponsor frequency and blank questionnaire answers. Count each host once, report results for comparable small nonprofits separately, and examine misses even when the overall score looks good. Test hard exclusions separately by checking whether they would have ruled out documented placements under the rules in force then.
5. **Calibrate only the outcome the data measures.** To estimate sponsor acceptance, seek existing enquiry records covering comparable hosts, including withdrawals, declines and pending cases. Separate an invitation to apply, sponsor approval, visa issuance and entry. Quantitative inputs can already be tested where the outcome is observable. For instance, forecasting the next year’s B-visa refusal rate using the prior rate for each nationality reduced mean absolute error from 19.1 to 5.5 percentage points across 192 reporting groups. That validates a group-level consular estimate for that comparison. [B-visa validation](validation/B-VISA.md)

## Where the current interface claims more than the evidence supports

- **Sponsor order and bars.** The route list orders opportunities by expected value divided by assumed enquiry effort, while the bar reports expected value. The detail multiplies a starting probability by penalties. Cenet’s materials give reasons to enquire and to ask about staffing. They do not measure the model’s 85% favorable-case probability or its 0.6 multiplier for zero payroll. The intended action is to contact every open route, so a small score difference can look more consequential than the underlying choice.
- **Question priority.** The queue estimates how much each answer would move expected values, summing across routes. One fact shared by many J-1 sponsors can outweigh a fact that changes which visa family is viable. In the blank questionnaire, counting each family once instead changed the first question from workplace to work for the host. This matters because choosing the next question is useful even when the estimated probabilities are weak. [Sensitivity test](AUDIT-2026-12-06.md)
- **Answer previews and blockers.** The preview orders factual answers by their modeled total and reports points against the “best” answer. Blockers use those points to say which answers are working for or against the host. The points combine rules, preferences, assumed cohort shares and the value assigned to partial stays. They can reflect how many similar routes the catalog contains. They have no measured interpretation as a rise or fall in acceptance.
- **Coverage and precedents.** Giving six months of a ten-month stay 60% of its value assumes a shorter placement is useful. In a tested profile, requiring the full stay reversed the first route. Historical counts on sponsor details establish prior activity, but counts alone do not establish similarity to this host. [Decision sensitivity](research-gaps/FINDINGS.md) · [Scoring engine](engine.js) · [Interface](app/app.js)

## Alejo’s words

**What the existing tool does that matters**

> “hard exclusions are like important because they're simplifier choices”

> “we currently use like the multiplier penalties as as a way of like ranking which questions are most important.”

> “we still want to say something about like, oh, this specific choice makes it less likely that you get accepted.”

**Where the interpretation feels weak**

> “the bar ranking of different sponsors is in a sense misleading, especially because kind of reaching like reach sounds like reaching to different sponsors is not that expensive”

> “does it makes it like less likely across the board? Does it makes makes it less likely for a specific sponsor?”

**What the evidence should help the organiser learn**

> “it looks like you're similar to this organization, and they went with this host, or something like that.”

> “what we most want is, I guess, to get a sense of. Of of kind of like things to keep in mind as you as you reach for a sponsor”
