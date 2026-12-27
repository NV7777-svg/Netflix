# Public-data reproduction and refresh guide

Keep output folders under ignored `staging/` and do not commit source data or generated tables. The original PBIX is an imported snapshot and still opens without downloading anything. This new pipeline reproduces the **public analytical core**, not the complete artwork-enriched model, HTML measures, franchise exceptions, or report visuals. The original PBIX has not been modified.

## Quick start

Requires Python 3.12 and the pinned dependencies in [requirements-repro.txt](../requirements-repro.txt). From the repository root:

```sh
python -m venv .venv
# Activate the environment for your platform, then:
python -m pip install -r requirements-repro.txt
python -m unittest -v test_reproduce
python reproduce.py --out staging/engagement-2025
```

On Windows use `.venv\Scripts\activate`; on macOS/Linux use `source .venv/bin/activate`. The script downloads the official source files, checks workbook and TSV headers, preserves repeated title rows, stages only H2 2025 country placements, executes [analysis.sql](analysis.sql) and [strategy.sql](strategy.sql), and writes a JSON manifest with exact source hashes and row counts. An existing output directory is never overwritten. If source downloads fail, download directly from the official pages and provide all three files:

```sh
python reproduce.py --h1 path/to/h1.xlsx --h2 path/to/h2.xlsx --markets path/to/countries.tsv --out staging/replay
```

The fixture test creates entirely fictional workbooks and country rankings; it checks both SQL scripts, aggregate-row exclusion, history joins, repeatability, malformed inputs and non-overwrite behavior.

## Sources and material rights

| Input | Source and scope |
| --- | --- |
| H1 2025 workbook | [Netflix's first-half report](https://about.netflix.com/en/news/what-we-watched-the-first-half-of-2025), Shows and Movies sheets. |
| H2 2025 workbook | [Netflix's second-half report](https://about.netflix.com/en/news/what-we-watched-the-second-half-of-2025), Shows and Movies sheets. |
| Markets | [Netflix Country Top 10 TSV](https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv), weekly ranks for July through December 2025. The live file can evolve, so record its SHA-256 to reproduce the exact input. |

Public download access is not a blanket redistribution or commercial-use license. The pipeline does not ship the actual source files or outputs; download from the original publisher and review its terms for your intended use. No Netflix account, API key or third-party artwork is needed. TMDB artwork, TVmaze metadata, Netflix trademarks/screenshots and other report presentation assets have their own rights and are **not** required by this code. This guide grants no new license. No third-party datasets, logos, posters or generated analytical rows are committed by this change.

## Tables for Power BI or SQL exploration

| File | Grain / purpose |
| --- | --- |
| source.csv | H2 worksheet rows, including Other Movies and Other Shows residuals. |
| Titles.csv | Ranked H2 entries with cohort, ranks and peer metrics. |
| Cohorts.csv | Format × release cohort and format totals (two different grains). |
| Hours.csv | Format hours including separate Other totals. |
| Board.csv / Pairs.csv | Top-ten per format and ordered comparison pairs. |
| Entries.csv | **Analytical-only** adapter of Titles.csv; entry = title; reportHtml blank. |
| Prior.csv / History.csv | H1 rows and H2 rows with unique exact title/format match + opportunity score. |
| markets.tsv / Reach.csv | H2 placements and market × category × program chart presence. |
| Mix.csv | Format-level totals, concentration and history coverage. |

The analysis excludes aggregate residuals from ranked title metrics while retaining them for total hours. H1 has no Other residual. Views are rounded runtime-normalized measures, not unique viewers. Duplicate rows are preserved; exact-match history does not establish causation or ROI.

## Verified public-source run

On December 27, 2026, the offline test suite passed both tests, and the public-source CLI completed successfully. The run produced 16,468 ranked H2 entries (8,723 films and 7,745 TV entries), 95,450,600,000 ranked hours, 24,193,100,000 views, 13,409 exact historical matches, and 48,360 H2 country placements. The first four totals and historical matches reconcile to the original case-study counts (reported views round to 24.19 billion). The workbook inputs matched SHA-256 `7208fc0207818f961652748d19500221b1d3edce8999b83e0f954f27fb31e8dd` (H1) and `a06b0f510264336ad31f29a0ed4aaa51247374dcaa8aee780bbecf50227635cb` (H2); the live markets TSV was `368d088e69e8f55888aa7f038bec0935bd39573fc4caff64744f317703ce5c28`. These are input hashes, not a claim the entire enriched PBIX was recreated.

## Desktop refresh path (not a verified native PBIX refresh)

1. Download the PBIX and make a **copy**. Keep the existing imported snapshot intact.
2. Run the pipeline above, then open Power BI Desktop. For a new report, use Get Data → Text/CSV against the analytical tables above. Set date, whole-number and decimal types; verify totals against manifest.json. For the existing report, inspect Transform Data → Data Source Settings and the Advanced Editor for each query. Replace a staging-file source only after matching table grain, column names and types. The CSVs here deliberately do not recreate presentation-specific columns or artwork enrichment.
3. Keep unrelated or nonreproducible queries on the imported snapshot. Do not refresh the entire original PBIX blindly. If needed, rebuild a data-only report in a new PBIX; avoid joining overlapping rollups or title rows by a nonunique title.
4. Validate page filters, drill-through, measures and no-data behavior before publishing a refreshed copy. Desktop-specific enrichment, full native refresh, Service and mobile have not been tested by this pipeline.

The existing PBIX download, checksum, walkthrough and images are unchanged. A successful pipeline run verifies the data path, not the full report.
