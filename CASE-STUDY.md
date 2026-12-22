# Which titles deserve the next promotional dollar?

Netflix content strategy • July–December 2025 • Independent portfolio study

Start with the [executive briefing](screenshots/10-briefing.png), then test the allocation in the [Power BI report](downloads/). The [video guide](video/) covers the budget change at 0:36.

![Studio briefing](screenshots/10-briefing.png)

## The decision

A programming team has a hypothetical $100 million promotional budget. How much should go to series versus films, which titles merit a second look, and what would justify spending more?

I would start with **$70 million for series and $30 million for films as test ceilings**, reserve a control group in each market and release the next tranche only after measuring incremental starts. Historical popularity alone cannot establish a return.

## Three findings that change the plan

**Series lead on time. Films lead on views.** Of 95.45 billion ranked hours, series contributed 70.73 billion (74.1%). Films delivered 13.85 billion of 24.19 billion views (57.2%). Longer runtimes change the answer. Use hours to plan engagement campaigns and views to shortlist broad-reach titles. The ten leading films captured 8.95% of film views, versus 6.68% for the leading TV entries. Keep a discovery budget outside the headline row.

**Look again at the back catalog.** Of 13,409 entries matched across halves, 6,848 held or grew views (51.1%). Stranger Things season one rose from 14.3 million to 56.6 million views. Season five posted 93.5 million, compared with season four’s 43.0 million in the same half. Test a recap and a season-one placement alongside a related release. Measure seven-day follow-on starts against a randomized holdout. Aggregate views cannot tell us how many viewers progressed between seasons or whether the new release caused the lift.

![Season review](screenshots/15-franchise.png)

**Require a financial hurdle.** At an assumed $2 contribution per incremental start, the proposed split needs 35 million incremental TV starts and 15 million movie starts to break even. At $1, those hurdles double. Pilot in markets with repeat chart appearances, compare against similar markets, and stop expanding if incremental contribution falls short of spend. For renewals, obtain completion, rights, production costs and release-window evidence before approving a commitment.

![Budget test](screenshots/11-simulator.png)

## How the analysis works

- DuckDB SQL cleans the engagement tables, ranks by format, compares similar release cohorts and matches by exact title and format. The 16,468 ranked entries exclude aggregate residuals. Seasons count separately. Unmatched history remains missing.
- Netflix views are hours divided by runtime, rounded in the source. They do not count unique viewers, subscriptions or completions. Availability windows vary. Country Top 10 placements measure chart presence, with 10 points for first down to one for tenth. They cannot yield local audience totals.
- The opportunity score weights cohort-relative views at 45%, hours rank at 30% and capped half-over-half performance at 25%. Missing history gets half credit on that component. It prioritizes review and does not estimate ROI.
- Franchise groups use title patterns and selected exceptions. A renewal review generally requires at least twice the cohort median and 85% of the preceding installment’s same-half views. A severe decline triggers a hold. Older seasons suggest catalog tests. Limited series and selected concluded shows receive related-concept prompts. Verify lifecycle status independently.
- Report inputs are historical public records. Budgets, contribution assumptions and decisions are illustrative. No internal Netflix information was used.
