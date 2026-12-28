"""Guide markdown -> PDF. Needs: markdown, playwright."""
from pathlib import Path
import markdown
from playwright.sync_api import sync_playwright
D = Path(__file__).resolve().parents[1] / "deliverables/LINUX"
import re
md = re.sub(r"(?<![(<])(https://[^\s)]+)", r"<\1>", (D / "linux-without-usb-guide.md").read_text())
css = "body{font:15px/1.5 sans-serif;color:#15171c}h1{font-size:36px;line-height:1.1;background:#ffc72c;padding:26px;border-radius:16px;margin-top:0}h2{font-size:21px;margin-top:26px;break-after:avoid}table{border-collapse:collapse;width:100%;break-inside:avoid}td,th{border:1px solid #cfd3db;padding:7px 10px;text-align:left}th{background:#f1f3f7}code{background:#f1f3f7;padding:2px 5px;border-radius:4px}a{color:#1746c9;overflow-wrap:anywhere}li{margin:4px 0}"
with sync_playwright() as p:
    pg = p.chromium.launch(channel="chromium").new_page()
    pg.set_content(f"<title>Install Linux without a USB stick</title><style>{css}</style>" + markdown.markdown(md, extensions=["tables", "sane_lists"]))
    pg.pdf(path=str(D / "linux-without-usb-guide.pdf"), format="A4", print_background=True, margin=dict(top="14mm", bottom="14mm", left="15mm", right="15mm"))
