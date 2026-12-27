# Netflix | Content Strategy Project

An independent Power BI portfolio project exploring where to invest in promotion, discovery and series development using Netflix’s 2025 public engagement data.

**Live preview:** [https://nv7777-svg.github.io/Netflix/](https://nv7777-svg.github.io/Netflix/) — published from the repository root after GitHub Pages is enabled.

## Narrated walkthrough (59 seconds)

![Netflix Content Strategy](video/netflix-demo-cover.png)

<details>
<summary><strong>Watch here on GitHub</strong></summary>

https://github.com/user-attachments/assets/7a31842b-e630-454d-8c45-46cb11d06dc2

</details>

[Open MP4](video/netflix-demo.mp4) · [Timed captions](video/netflix-demo.vtt) · [Walkthrough guide](video/)

<details><summary>View the dashboard screenshot</summary>

[![Choose a starting point](screenshots/01-studio.png)](screenshots/01-studio.png?raw=true)

</details>

[Read the case study](CASE-STUDY.md) · [Explore 19 high-resolution renders](screenshots/) · [Review the audit](QA.md)

## Where should the next campaign run?

Series accounted for **74.1% of ranked hours**, while films delivered **57.2% of views**. The [case study](CASE-STUDY.md) explains why the campaign objective changes the allocation. The [walkthrough guide](video/) shows where to test the assumptions.

## Try the report

**[Download Netflix-Portfolio.pbix](downloads/Netflix-Portfolio.pbix?raw=true)** · 40.2 MB · Public · [Download help and checksum](downloads/)

Open the downloaded file in Power BI Desktop for Windows. The data is embedded, so you can explore the report immediately without refreshing or signing in to a hosted report. Remote artwork needs internet access. Use Ctrl+click on navigation buttons in Desktop. Refresh requires local staging files. The new [public-data reproduction guide](sql/) rebuilds the analytical tables from official sources, without artwork; the original enriched PBIX is still a snapshot.

1. Start at **Studio → Briefing** for the decision, then open **Simulator** to challenge the budget assumptions.
2. Try **Franchise** and search for Bridgerton. Choose the series, click a season poster and switch views to hours.
3. Use **Title index** to find a title, then right-click its native row and choose Drill through → Title detail. Compare two entries in **Compare**.
4. Open **Global Intelligence** to investigate chart persistence across markets.

[![Browse the catalog](screenshots/02-home.png)](screenshots/02-home.png?raw=true)

## Build

[DuckDB SQL](sql/) covers source cleaning, ranking, sample pair comparisons, period matching and geography. [DAX samples](dax/) include a scenario measure and ordered HTML assembly. Run the [reproduction pipeline](sql/) to download, validate and stage the official public inputs and execute the analytical SQL with reproducible hashes. The fixture test runs offline. The report combines native filters and page actions with HTML, CSS and SVG.

## Sources and credits

[Netflix H1 2025](https://about.netflix.com/en/news/what-we-watched-the-first-half-of-2025) · [Netflix H2 2025](https://about.netflix.com/en/news/what-we-watched-the-second-half-of-2025) · [Country Top 10](https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv) · [TVmaze](https://www.tvmaze.com/api) (metadata under CC BY-SA, grouped and matched to report entries) · [Natural Earth](https://www.naturalearthdata.com/) · [TMDB](https://www.themoviedb.org/)

This product uses the TMDB API but is not endorsed or certified by TMDB. Netflix trademarks, posters and other third-party artwork belong to their respective owners. This project is unaffiliated with Netflix. No redistribution license for third-party artwork is supplied.

*Previews are high-resolution report renders with recreated native controls. [View the original Desktop captures](https://github.com/NV7777-svg/Netflix/tree/b953e601a21dc53eb11d61a4c330865b3e0f4a78/screenshots).*
