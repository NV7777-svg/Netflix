import csv
from pathlib import Path
import tempfile
import unittest
from openpyxl import Workbook

from reproduce import reproduce, read_engagement


class PublicEngagementTests(unittest.TestCase):
    def make_input(self, directory, name, malformed=False):
        wb = Workbook()
        wb.remove(wb.active)
        for sheet in ("Shows", "Movies"):
            ws = wb.create_sheet(sheet)
            ws.append(["Workbook heading"])
            ws.append(["Title", "Available Globally?", "Release Date", "Hours Viewed", "Runtime", "Views"])
            ws.append(["Fictional One", "Yes", "2025-07-01", "bad" if malformed else 200, "2:00", 100])
            ws.append(["Fictional Two", "No", None, 120, "2:00", 60])
            ws.append(["Other Shows" if sheet == "Shows" else "Other Movies", "*", "*", 40, "*", "*"])
        p = directory / name
        wb.save(p)
        return p

    def test_full_offline_pipeline(self):
        with tempfile.TemporaryDirectory() as d:
            base = Path(d)
            h1 = self.make_input(base, "h1.xlsx")
            h2 = self.make_input(base, "h2.xlsx")
            m = base / "markets.tsv"
            m.write_text("country_name\tcountry_iso2\tweek\tcategory\tweekly_rank\tshow_title\tseason_title\tcumulative_weeks_in_top_10\n"
                         "Example\tEX\t2025-07-06\tTV\t1\tFictional One\tN/A\t1\n"
                         "Example\tEX\t2026-01-04\tTV\t1\tFictional One\tN/A\t1\n", encoding="utf-8")
            sources = {"h1": h1, "h2": h2, "markets": m}
            a = reproduce(base / "first", sources)
            b = reproduce(base / "second", sources)
            self.assertEqual(a, b)
            self.assertEqual(a["row_counts"], {"h1":6,"h2":6,"country_h2":1,"history":4,"matched":4})
            self.assertEqual(sum(x["hours"] for x in a["ranked"]), 640)
            with (base / "first" / "Hours.csv").open() as f:
                self.assertEqual(sum(int(r["total_hours"]) for r in csv.DictReader(f)), 720)
            self.assertTrue((base / "first" / "Mix.csv").exists())
            with self.assertRaises(FileExistsError):
                reproduce(base / "first", sources)

    def test_invalid_workbook_rejected(self):
        with tempfile.TemporaryDirectory() as d:
            file = self.make_input(Path(d), "bad.xlsx", malformed=True)
            with self.assertRaises(ValueError):
                read_engagement(file.read_bytes())


if __name__ == "__main__":
    unittest.main()
