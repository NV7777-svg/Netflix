"""Reproduce the public-data analytical tables; not the artwork-enriched PBIX."""
import argparse
import csv
import hashlib
import io
import json
import os
from pathlib import Path
import tempfile
import urllib.request
from datetime import date, datetime

import duckdb
from openpyxl import load_workbook

URLS = {
    "h1": "https://assets.ctfassets.net/4cd45et68cgf/mplcXj5ulHDfbCPCr0f0I/5dbb6ec09f03df89706476e380e9b8bd/What_We_Watched_A_Netflix_Engagement_Report_2025Jan-Jun.xlsx",
    "h2": "https://assets.ctfassets.net/4cd45et68cgf/2vdDPGLKA0XX2cjF2APJFn/7f1c367b39ed73a6a588751d3c5d0252/What_We_Watched_A_Netflix_Engagement_Report_2025Jul-Dec__6_.xlsx",
    "markets": "https://www.netflix.com/tudum/top10/data/all-weeks-countries.tsv",
}
HEADERS = ("Title", "Available Globally?", "Release Date", "Hours Viewed", "Runtime", "Views")
FIELDS = ["kind", "title", "availability", "released", "hours", "runtime", "plays"]
MARKET_FIELDS = ["country_name", "country_iso2", "week", "category", "weekly_rank", "show_title", "season_title", "cumulative_weeks_in_top_10"]
SQL_DIR = Path(__file__).resolve().parent / "sql"
OTHER = {"Other Movies", "Other Shows"}


def get_input(name, local):
    if local:
        return Path(local).read_bytes(), "local override"
    request = urllib.request.Request(URLS[name], headers={"User-Agent": "EngagementStudy/1.0"})
    with urllib.request.urlopen(request, timeout=90) as response:
        # Bound downloads to avoid accidentally staging unbounded responses.
        data = response.read(100_000_001)
    if len(data) > 100_000_000:
        raise ValueError(f"{name}: download exceeds 100 MB")
    return data, URLS[name]


def read_engagement(data):
    wb = load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    try:
        rows = []
        for sheet, kind in (("Shows", "TV"), ("Movies", "Films")):
            if sheet not in wb.sheetnames:
                raise ValueError(f"Missing expected sheet {sheet}")
            positions = None
            before = len(rows)
            for row in wb[sheet].iter_rows(values_only=True):
                if positions is None:
                    if all(h in row for h in HEADERS):
                        positions = [row.index(h) for h in HEADERS]
                    continue
                title, availability, released, hours, runtime, views = (row[i] for i in positions)
                if title is None or (isinstance(title, str) and title.startswith("*") and hours is None):
                    continue
                title = str(title).strip()
                if not isinstance(hours, int) or isinstance(hours, bool) or hours < 0:
                    raise ValueError(f"{sheet}: unexpected hours for {title}")
                if title in OTHER:
                    views = None
                elif not isinstance(views, int) or isinstance(views, bool) or views < 0:
                    raise ValueError(f"{sheet}: unexpected views for {title}")
                if isinstance(released, (date, datetime)):
                    released = released.isoformat()[:10]
                if released in ("*", "", None):
                    released = None
                elif released:
                    date.fromisoformat(str(released))
                rows.append((kind, title, availability, released, hours, runtime, views))
            if positions is None or len(rows) == before:
                raise ValueError(f"{sheet}: no data or unknown schema")
        return rows
    finally:
        wb.close()


def read_markets(data):
    reader = csv.DictReader(io.StringIO(data.decode("utf-8-sig")), delimiter="\t")
    if not set(MARKET_FIELDS).issubset(reader.fieldnames or []):
        raise ValueError("Country Top 10 schema changed")
    result = []
    for row in reader:
        week = date.fromisoformat(row["week"])
        if date(2025, 7, 1) <= week <= date(2025, 12, 31):
            if not 1 <= int(row["weekly_rank"]) <= 10:
                raise ValueError("Country rank outside 1–10")
            result.append(tuple(row[field] for field in MARKET_FIELDS))
    if not result:
        raise ValueError("No country placements for H2 2025")
    return result


def write_table(path, columns, rows, delimiter=","):
    with path.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file, delimiter=delimiter, lineterminator="\n")
        writer.writerow(columns)
        writer.writerows(rows)


def reproduce(out, sources):
    """Write to a new output directory only after both SQL scripts finish."""
    out = Path(out).resolve()
    if out.exists():
        raise FileExistsError(f"{out} already exists; choose a new output directory")
    out.parent.mkdir(parents=True, exist_ok=True)
    inputs = {k: get_input(k, sources.get(k)) for k in URLS}
    h1 = read_engagement(inputs["h1"][0])
    h2 = read_engagement(inputs["h2"][0])
    markets = read_markets(inputs["markets"][0])
    with tempfile.TemporaryDirectory(prefix=".engagement-", dir=out.parent) as staging:
        path = Path(staging) / "result"
        path.mkdir()
        write_table(path / "source.csv", FIELDS, h2)
        write_table(path / "Prior.csv", ["kind", "title", "views"],
                    ((row[0], row[1], row[6]) for row in h1
                     if row[4] > 0 and row[6] and row[1] not in OTHER))
        write_table(path / "markets.tsv", MARKET_FIELDS, markets, "\t")
        old = Path.cwd()
        try:
            os.chdir(path)
            with duckdb.connect() as con:
                con.execute((SQL_DIR / "analysis.sql").read_text(encoding="utf-8"))
                # Minimal analytical Entries schema. No reportHtml, posters, grouping
                # or metadata from TVmaze/TMDB are reconstructed.
                con.execute("COPY (SELECT *, title AS entry, '' AS reportHtml FROM ranked ORDER BY kind,place) TO 'Entries.csv' (HEADER)")
                con.execute((SQL_DIR / "strategy.sql").read_text(encoding="utf-8"))
                summary = con.execute("SELECT kind,count(*) AS entries,sum(watched) AS hours,sum(views) AS views FROM ranked GROUP BY kind ORDER BY kind").fetchall()
                counts = con.execute("SELECT count(*),count(prior_views) FROM history").fetchone()
        finally:
            os.chdir(old)
        artifacts = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in path.iterdir()}
        manifest = {
            "scope": "Public H1/H2 2025 engagement and H2 country placements; analytical tables only",
            "input": {k: {"source": src, "sha256": hashlib.sha256(data).hexdigest(), "bytes": len(data)}
                      for k, (data, src) in inputs.items()},
            "row_counts": {"h1": len(h1), "h2": len(h2), "country_h2": len(markets), "history": counts[0], "matched": counts[1]},
            "ranked": [{"kind": kind, "entries": n, "hours": hours, "views": views} for kind, n, hours, views in summary],
            "sha256": artifacts,
        }
        (path / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        path.rename(out)
    return manifest


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=Path("staging/engagement-2025"))
    for key in URLS:
        parser.add_argument(f"--{key}", type=Path, help=f"Use a local source rather than download {key}")
    args = parser.parse_args()
    print(json.dumps(reproduce(args.out, {k: getattr(args, k) for k in URLS}), indent=2))


if __name__ == "__main__":
    main()
