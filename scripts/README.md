# Scripts

Scripts that make data files for the site go here. An example is a script that writes a small JSON summary from `data/college_town_home_sales.csv`, so the site doesn't have to load the full 9 MB file.

If the site reads a file that a script made, commit both the script and the file it makes. Say in the main README how to run the script, so anyone can rerun it and get the same file.

Unless you switch to a framework that needs a build step (and update `.github/workflows/pages.yml` to match), the site must work as committed: GitHub Pages publishes the files as they are.

## Independent report validation

Run `python3 scripts/validate.py` from the repository root with Python 3.9+.
This reads the SQLite copy in read-only mode using only the standard library.
It prints unrounded Q1 medians, Q2 means, medians, percentage gaps and top
three prices, Q3 ranks and gains, Q4 annual medians and percent changes,
Q5 median days and Q6 tax percentages. Q7 (three bedrooms) and Q8
($200,000–$400,000) show (median, count). Q9 lists January through December
for Ann Arbor in 2025. Q10 reports median miles and count for Purdue,
at most $400,000 and at least three bedrooms. The website independently
reads the CSV with Papa Parse and uses Chart.js. Both libraries are bundled
under vendor/ so publishing requires no installation or build.
