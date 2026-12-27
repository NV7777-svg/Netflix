# Download Content Strategy Studio

[Download the Power BI report](Netflix-Portfolio.pbix?raw=true) · Public · 40.2 MB

If GitHub shows the file page, choose **Download raw file**. If you downloaded the repository as a ZIP, extract it first.

Open Netflix-Portfolio.pbix in Power BI Desktop on Windows. Start on Studio and Ctrl+click a destination. The imported data works without refresh. A refresh will look for staging files on the author’s machine. Cancel it and reopen the saved snapshot if prompted for missing CSV files. See the [data-only reproduction and Desktop refresh guide](../sql/) to rebuild the analytical core without the original artwork and enrichment. Full native refresh of the original PBIX has not been validated.

Internet access is needed for remote posters. If your environment blocks custom visuals, the [screenshots](../screenshots/) and [video](../video/netflix-demo.mp4) show the report in use.

## Verify your download

In PowerShell, run this command from the folder containing the downloaded report and compare the result with the digest below.

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Netflix-Portfolio.pbix
```

Expected size is 40,203,076 bytes. The SHA-256 digest for this version is

`53de3bdd94497ccd87ca9b21f66c7859e22eca6841606d2a05d37d2b228681b4`
