# Agent log

Dates follow the repository’s local commit dates. Quoted lines are excerpts from the project requests. This log covers the recorded Part 2 sessions. Part 1 was already present in commit `9bf8f0a`.

## 2026-12-14 · Core report

- **Asked** “Compute all results from the actual dataset. Never hardcode answers or invent values.”
- **Codex produced** the Q1–Q10 report, independent controls for Q7–Q10, exact-value tables and a Python validator using the SQLite release. Commit `b5a3207` followed the existing static Pages workflow.
- **Checks and correction** Codex compared 307 displayed values with independent calculations and checked Q9 monthly counts and Q10 histogram totals. A Chromium hover test over Davis returned Chapel Hill’s numbers because the tooltip selected the nearest bar center. Switching to the category index returned Davis at $889,000 and 941 sales. The rank chart also needed room for its end markers.

## 2026-12-14 · First publication

- **Asked** “Push the work branch to GitHub and create a pull request against main.”
- **Codex produced** [PR #1](https://github.com/svn2744/college-town-home-sales/pull/1) and checked its head and base. Merge `cf6e03f` preserved the report commit. The project owner confirmed deployment.

## 2026-12-14 · Design round 1

- **Asked** “Create a new section above Q1 titled "Market Explorer".”
- **Codex produced** the dashboard, filters, KPIs, city map, comparison, share links and sortable sale records in `58153af`, [PR #2](https://github.com/svn2744/college-town-home-sales/pull/2).
- **Checks and correction** The combined filter test returned 427 sales in both Chromium and SQLite. A slider check exposed 6.500000000000001 in place of 6.5. Reading the formatted handles fixed the boundary. Exactly 6.5 miles returned 304 sales. A temporary browser fixture checked blank garages without changing any dataset file.

## 2026-12-14 · Design round 2

- **Asked** “Analyze how applying the $10,000–$5,000,000 price scope changes the mean sale price and city rankings.”
- **Codex produced** Insights, Data and Methods, revised navigation and typography, and a replacement README in `67808a6`, [PR #3](https://github.com/svn2744/college-town-home-sales/pull/3).
- **Checks** SQL confirmed the Athens mean fell from $491,376.90 to $455,638.72. Browser checks covered the comparison table, both word limits, navigation, the numerical regression suite and Explorer controls.

## 2026-12-14 · Design round 3

- **Asked** “Implement Design Improvement Round 3, focusing on final polish, accessibility, responsiveness, and comprehensive rubric compliance.”
- **Codex produced** persistent themes, keyboard support for city markers, focus and sorting improvements, responsive controls, chart styling, loading feedback, an SVG favicon and the [rubric audit](docs/round-3-audit.md). Work started from merge `0b74f21`.
- **Checks and correction** The first keyboard implementation tried to set marker attributes before Leaflet created the SVG elements. A browser exception exposed the timing issue. Moving initialization after map fitting restored the dashboard. Dark screenshots also exposed low contrast on the city bars. The revised colors were checked in both themes. Codex compared three input sets per interactive question against SQLite and tested the dashboard at 375, 768 and 1440 CSS pixels. These were local Chromium checks. The public deployment check covered the previously merged site.
