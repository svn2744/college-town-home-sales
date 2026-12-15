# College Town Housing Insights

[Open the live dashboard](https://svn2744.github.io/college-town-home-sales/)

Compare home prices, time on market, taxes and distance to campus across 18 cities near 11 U.S. universities. The site describes completed sales in the dataset. It does not estimate current property values.

## Explore the markets

- **Market Explorer** filters by campus, city, closing year, exact bedrooms, garage, price and distance. Drag either distance handle or enter miles directly. Select a city marker to filter, zoom to separate nearby markers, or clear the map selection.
- **Results** include four summary measures, a price histogram, monthly closings and city medians. Select a column heading to sort the paginated sale records. Copy View Link shares the current filters and comparison choices through URL parameters.
- **Campus comparison** replaces the Explorer’s city and campus selections with two chosen campuses. Other filters still apply. Each pair of bars uses its own scale.
- **Housing report** contains ten questions with written answers, charts and expandable tables. Explorer changes never affect it. Q1–Q6 use fixed populations. Q7–Q10 each have independent controls.
- **Insights** examines extreme sale prices and reflects on using Codex. **Data and Methods** explains definitions, exceptions and limitations.

## Data and methods

The [College-town home sales dataset](data/college_town_home_sales.csv), version 1.0 (2026), contains 35,442 completed sales. The University of Illinois-Deloitte Foundation Center for Business Emerging Technologies collected public listing records in March 2026. See the [data description sheet](docs/data_description_sheet.md) for coverage, provenance and quality issues. The repository also preserves the original Excel, SQLite, DuckDB and Parquet releases.

Each listing ID represents one sale. Repeated addresses remain separate. A city combines city and state. Campus areas follow the university field. Map coordinates use each city’s median latitude and median longitude among in-range sales. Campus distance is straight-line mileage. All filter endpoints are inclusive. The default range of $10,000–$5,000,000 limits the influence of unusually low and high prices.

| Question | Calculation |
| --- | --- |
| Q1 | City median sale prices, highest first |
| Q2 | All prices, with gap equal to 100 × (mean − median) / median |
| Q3 | City mean ranks using all prices and then in-range prices, highest first |
| Q4 | Campus median price change from 2024 to 2025 as a percentage of the 2024 median |
| Q5 | Campus median days from listing to contract, requiring both dates |
| Q6 | 100 × total annual tax / total sale price, using the same in-range sales with tax strictly above zero and below 10% of price |
| Q7 | City median prices and counts for exactly the selected bedrooms |
| Q8 | City median days and counts for the selected price range intersected with the default range, requiring both dates |
| Q9 | Monthly closings for one city and year, including zero months and all prices with valid closing dates |
| Q10 | Matching sale count and median known distance within the selected campus, budget and minimum bedrooms |

Years and months use sale dates. Partial years can understate activity. Missing numbers are never set to zero. Same-day contracts count as zero days. Date availability varies by city. Blank garage flags count as Unknown. The analysis avoids unreliable home classifications and square-footage ratios. Comparisons use unrounded values and report all ties.

## Implementation and validation

Codex assisted with implementation and testing. Static HTML, CSS and JavaScript load the CSV through Papa Parse. Chart.js renders charts, Leaflet and TopoJSON render [US Atlas](https://github.com/topojson/us-atlas) boundaries, and noUiSlider provides the distance control. Inter and the browser libraries are bundled locally with their licenses.

For local development, serve the repository root over HTTP with `python3 -m http.server 8000` and visit [localhost](http://localhost:8000/). No build step or package installation is required.

Run `python3 scripts/validate.py` to independently recalculate Q1–Q6 and examples for Q7–Q10 using the read-only SQLite release and Python’s standard library. Compare the output with the expanded report tables. See [validation examples](scripts/README.md). Browser interactions were tested separately using Chromium and Playwright.

The [GitHub Pages workflow](.github/workflows/pages.yml) publishes the repository root on pushes to main. Keep paths relative and preserve the original datasets.

## Display and accessibility

Use the header button to switch themes. The choice stays in local browser storage when available. City markers support Enter and Space. On narrow screens, scroll wide charts and tables within their panels. Report charts also have expandable exact-value tables.

See the [round 3 testing summary](docs/round-3-audit.md) for the numerical checks, tested viewport widths and limitations.
