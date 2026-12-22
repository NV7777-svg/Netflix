# Download Content Strategy Studio

[Download the Power BI report](Netflix-Portfolio.pbix?raw=true) · Public · 40.2 MB

If GitHub shows the file page, choose **Download raw file**. If you downloaded the repository as a ZIP, extract it first.

Open Netflix-Portfolio.pbix in Power BI Desktop on Windows. Start on Studio and Ctrl+click a destination. The imported data works without refresh. A refresh will look for staging files on the author’s machine. Cancel it and reopen the saved snapshot if prompted for missing CSV files.

Internet access is needed for remote posters. If your environment blocks custom visuals, the [screenshots](../screenshots/) and [video](../video/netflix-demo.mp4) show the report in use.

## Verify your download

In PowerShell, run this command from the folder containing the downloaded report and compare the result with the digest below.

```powershell
Get-FileHash -Algorithm SHA256 -LiteralPath .\Netflix-Portfolio.pbix
```

Expected size is 40,203,076 bytes. The SHA-256 digest for this version is

`69e6138b1550bcc47aa88ed56dc9f63bf4faa5b64d2fc5549a098583d9aa6492`
