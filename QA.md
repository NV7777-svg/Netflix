# Report review

[View the page gallery](screenshots/) · [Verify the PBIX download](downloads/#verify-your-download)

## Workbook

19 pages inspected in Power BI Desktop. The PBIX passed ZIP integrity checks and contains an imported model. The Public edition has its own [SHA-256 checksum](downloads/). Studio is the opening page. All 159 internal button references point to existing pages. No visual containers were outside their page bounds. Three external trailer actions are present. External destinations and every individual button were not manually tested.

| Hidden reader tab | How to reach it |
| --- | --- |
| Chart detail | Compare → Chart detail |
| Title detail | Title index → right-click a native table row → Drill through |
| Presentation | Studio or Executive Briefing → Presentation |
| Behind the Dashboard | Studio → Behind the build |

Title index remains visible for discovery. Hidden tabs remain accessible to report authors. Poster interactions inside HTML update the current visual. Native cross-page drill-through uses the table.

## Checks performed

- Compared the 7,745 TV entries with the Franchise review list, including duplicate counts. All were represented across 4,859 groups, including 1,162 with multiple entries. Grouping is heuristic. A group can represent a limited series, special or a single installment.
- Checked the full 16,468-entry count and 95,450,600,000 ranked hours against staged history.
- Tested Stranger Things 5 drill-through, Bridgerton search and season selection, views versus hours, Brazil market selection, the TV catalog filter, simulated allocation changes, and entry points to secondary pages.
- Artwork references include 1,260 season images and 4,514 series images. Another 1,971 entries have title cards. Coverage counts reflect mappings. Some matches may be imperfect or URLs may expire. Only selected images were checked live.
- Native slider labels can have low contrast. Use the upper handles and read the resulting amounts in the main panel. The simulator is hypothetical.
- The 1080p walkthrough uses live Power BI Desktop recordings with edited pauses, click highlights, on-screen text and a narrated audio track. The MP4 passed a full decode check.

## Distribution

Power BI Desktop shows Public for the portfolio edition. The report contains an imported snapshot. The source files for refresh are excluded. No report was deployed to Power BI Service. Third-party images remain subject to their owners’ rights.

## Gallery production

The 19 gallery images are 2,720 × 1,600 PNG renders of the report’s HTML and SVG measures, evaluated in Power BI Desktop. Native navigation, slicers and charts are recreated for the static previews. Spacing, typography and filter lists can differ from Desktop. Linked artwork varies in resolution. See the [original Desktop captures](https://github.com/NV7777-svg/Netflix/tree/b953e601a21dc53eb11d61a4c330865b3e0f4a78/screenshots) for the exact interface.
