# Engagement analysis in DuckDB

[analysis.sql](analysis.sql) cleans source.csv, ranks entries within each format and summarizes viewing by release cohort. Compare Hours.csv with Titles.csv to see why the ranked analysis excludes aggregate rows. Pairs.csv covers a Top 10 sample for each format.

[strategy.sql](strategy.sql) joins Entries.csv to Prior.csv by format and title. History.csv holds the matched results and opportunity scores. Mix.csv summarizes concentration and viewing trends. A separate query converts markets.tsv into country chart points in Reach.csv.

These scripts document the analysis. They require staged files outside this repository. The [Power BI snapshot](../downloads/) already includes the data needed to explore the results.
