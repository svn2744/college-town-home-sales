# Design round 3 validation

Tests used a local HTTP server with the repository under a subpath, Chromium driven by Playwright, and independent calculations against the read-only SQLite release. The existing `python3 scripts/validate.py` output matched the earlier baseline. Browser testing used temporary test scripts. The committed validator covers the fixed report and example selections.

## Analytical questions

All ten default sections rendered numerical answers and charts. The report uses sorted and grouped bars, a dumbbell rank plot, diverging bars, a line chart and a histogram. The baseline browser comparison checked 307 table values across Q1–Q8, all twelve Q9 counts and the Q10 histogram total.

| Requirement | Status | Test and result | Remaining issues |
| --- | --- | --- | --- |
| Q1 · City median | Passed | Davis, CA led at $889,000. Hover returned 941 sales. | None observed |
| Q2 · Unrestricted gap | Passed | Athens, GA had a $491,376.90 mean, $370,000 median and 32.80% gap. Its highest sale was $81,510,000. | None observed |
| Q3 · Rank changes | Passed | Athens 9 → 11, Madison 10 → 9, State College 11 → 10. | None observed |
| Q4 · Campus change | Passed | Illinois Urbana-Champaign +7.55%, UC Davis −1.67%, UNC Chapel Hill −4.63%. | None observed |
| Q5 · Days on market | Passed | Illinois, Michigan, Virginia and Wisconsin-Madison tied at 7 days. Georgia was slowest at 27. | None observed |
| Q6 · Tax burden | Passed | Illinois Urbana-Champaign 1.93% and Purdue 0.63% were the extremes. | None observed |
| Q7 · Exact bedrooms | Passed | Compared every city’s median and count for 2, 3 and 4 bedrooms. Lowest medians were Urbana $135,500, Champaign $215,000 and Urbana $270,000. | None observed |
| Q8 · Price bounds | Passed | Compared every city’s median and count. $200,000–$400,000 gave a three-way tie at 6 days. Exactly $300,000 gave Urbana 3.5 days. $0–$6,000,000 retained the valid scope and produced five winners at 7 days. | None observed |
| Q9 · Closing month | Passed | Compared all 12 months per case. Davis 2023 peaked in May at 40, Athens 2025 in May at 125 and Urbana 2026 in February at 28. | Partial years are labeled in the report |
| Q10 · Distance | Passed | Checked matching counts, medians and every histogram bin. Purdue ≤$400,000 and ≥3 beds gave 3,169 sales at 3.8 mi. Michigan ≤$600,000 and ≥2 gave 1,649 at 2.6 mi. Florida ≤$300,000 and ≥4 gave 227 at 3.1 mi. | None observed |

## Interactive features and supporting material

| Requirement | Status | Test and result | Remaining issues |
| --- | --- | --- | --- |
| 1 · Global filters | Passed | Individual and combined KPIs matched SQLite. Combined selection returned 427. Fixed answers and Q1–Q6 tables stayed unchanged during filter tests. | None observed |
| 2 · Map | Passed | Counted 18 markers. Clicked Davis and activated it by keyboard. Confirmed 941 sales and reset to 35,371. | Nearby cities require zoom |
| 3 · Distance | Passed | Dragged both handles and edited both inputs. Exact 6.5-mile endpoints included 304 sales. | None observed |
| 4 · Garage | Passed | Any 35,371, Yes 25,435, No 9,936, Unknown 0. Injecting a temporary blank in the browser produced one Unknown and left No unchanged. | No original blank in scope |
| 5 · URL sharing | Passed | Compared the clipboard URL with the active view, reloaded and checked filters, comparison selection and KPIs. | Clipboard access requires browser permission |
| 6 · Comparison | Passed | Checked 2025 Michigan and Florida numbers against SQLite with a different city selected. | None observed |
| 7 · Results | Passed | Sorted price, beds, days, distance and city in both directions. Checked pagination and empty results. Reviewed SVG and aria-sort states. | None observed |
| 8 · Responsive layout | Passed in Chromium | Captured 375, 768 and 1440 px views. Checked page width and adjacent tick spacing in both themes. | Wide charts and tables scroll inside their regions |
| 9 · Themes | Passed in Chromium | Toggled by keyboard and pointer, reloaded dark mode, checked chart styling, tooltips, map, controls, zero matches and resets. No final console errors in the six-view run. | No physical-device or cross-browser certification |
| 10 · Methods | Reviewed | Checked attribution, scope exceptions, dates, missing values, geography, tax, inclusive endpoints, unknown features and ties. | None identified |
| Insights | Passed | Counted 195 and 211 prose words. Checked P1 comparison numbers and P2’s 307-value reference. | None identified |
| Repository | Passed for existing main | README URL matched the Pages API. Compared datasets and workflow with the initial commit. Checked prior commits and the successful main deployment. | Round 3 will deploy after merge |

The tests sample interactions and check numerical outputs. They do not constitute a complete WCAG audit or screen-reader certification.
