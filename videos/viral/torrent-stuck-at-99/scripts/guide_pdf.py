#!/usr/bin/env python3
"""The simple guide for the TORRENT DM -> ../deliverables/TORRENT/simple-torrent-guide.pdf"""
import base64, re
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent
fonts = re.sub(r"url\([\"']?/?(fonts/[^\"')]+)[\"']?\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode((R / m[1]).read_bytes()).decode() + ")", "".join(re.findall(r"@font-face\s*\{.*?\}", (R / "index.html").read_text(), re.S)))
link = lambda u: f'<a href="https://{u}">{u}</a>'
box = lambda t, *L: f'<div class="k"><h2>{t}</h2>' + "".join(f"<p>{x}</p>" for x in L) + "</div>"
steps = lambda *L: "".join(f'<div class="h"><i>{n}</i><div><h2>{a}</h2><p>{b}</p></div></div>' for n, (a, b) in enumerate(L, 1))
page = lambda col, title, body: f'<section style="background:{col}"><h1>{title}</h1>{body}</section>'
html = f'''<meta charset="utf-8"><title>The simple torrent guide</title><style>{fonts}
@page{{size:120mm 213mm;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font-family:Bric6,sans-serif;color:#0f2b2e;-webkit-print-color-adjust:exact}}
section{{width:120mm;height:213mm;padding:9mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;gap:5mm}}section:last-of-type{{break-after:auto}}
h1{{font:800 30pt/1.05 Bric;letter-spacing:-.02em;margin-bottom:2mm}}h2{{font:800 15pt/1.2 Bric;margin-bottom:1mm}}p{{font-size:12.5pt;line-height:1.38}}a{{color:#4a36c4}}
.k{{background:#fff;border-radius:5mm;padding:5mm}}.h{{display:flex;gap:4mm;background:#fff;border-radius:5mm;padding:4.5mm}}.h i{{flex:none;width:10mm;height:10mm;border-radius:50%;background:#5a45d6;color:#fff;font:800 15pt/10mm Bric;text-align:center}}.f{{font-size:9.5pt;margin-top:auto}}</style>
{page("#ffb62e", "How torrents work", box("The short version", "A normal download comes from a server. A torrent comes in small pieces, from many people at once.") + box("Torrent file", "A small list of the pieces. The real file is not inside.") + box("Leecher", "Someone still downloading. Also slang for people who never share back.") + box("Seeder", "Someone who has the full file and is sharing it.") + box("Tracker", "A server that helps your app find the other people. It doesn't have the file.") + '<p class="f">Made by @thelinuxdev. Not affiliated with Ubuntu or qBittorrent.</p>')}
{page("#7fd0f7", "Try it with Ubuntu", steps(("Install a torrent app", "qBittorrent is free and open source: " + link("www.qbittorrent.org/download")), ("Get the torrent file", "Open " + link("releases.ubuntu.com/26.04") + " and click the desktop file that ends in .iso.torrent."), ("Open it", "Pick a folder with at least 7 GB free, then start."), ("Watch it work", "Open the Peers tab to see who you're connected to."), ("Seed", "When it's done, leave the app open for a while.")))}
{page("#c9f24b", "Stuck at 99%?", steps(("Look at the seeders", "If there are 0, nobody may have your last piece. Leave it open, because someone may come back."), ("Force recheck", "In qBittorrent, right click the torrent and pick Force recheck. It checks the pieces you have."), ("Check your disk", "Make sure you have free space."), ("Find a newer torrent", "Old ones often have no seeders left. Use the official site.")))}
{page("#ff8bd0", "Stay safe", box("Is it legal?", "Torrents are legal. Only download and share files you're allowed to.") + box("People can see your IP address", "Everyone in the same torrent can see it.") + box("Fingerprints don't stop viruses", "They only prove you got the same file the torrent describes. If the torrent itself is bad, the file is bad too. Get torrents from official sites.") + box("Watch your data", "You upload too, so be careful on mobile data.") + '<p class="f">Checked on 30 December 2026.</p>')}'''
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium"); g = b.new_page(); g.set_content(html); g.emulate_media(media="print"); g.evaluate("document.fonts.ready"); g.wait_for_timeout(400)
    print("too tall:", g.evaluate("[...document.querySelectorAll('section')].map((s,i)=>[i+1,s.scrollHeight-s.clientHeight]).filter(x=>x[1]>0)"))
    g.pdf(path=str(R.parent / "deliverables/TORRENT/simple-torrent-guide.pdf"), prefer_css_page_size=True, print_background=True); b.close()
