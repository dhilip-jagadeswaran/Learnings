#!/usr/bin/env python3
"""Setup steps for the REMOTE DM -> ../deliverables/REMOTE/antigravity-opencode-phone-setup.pdf (official screens, cropped)."""
import base64, io, re
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parent; M = R / "media"
def crop(f, x, y, w, h, *boxes):                       # boxes: what to tap, in source pixels
    i = Image.open(M / f).convert("RGB").crop((x, y, x + w, y + h)); k = 1400 / w; i = i.resize((1400, round(h * k)), Image.LANCZOS)
    for p, q, W, H in boxes: ImageDraw.Draw(i).rounded_rectangle([(p - x) * k, (q - y) * k, (p + W - x) * k, (q + H - y) * k], 26, outline="#c9f24b", width=12)
    b = io.BytesIO(); i.save(b, "JPEG", quality=88); return "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
uri = lambda f: "data:image/png;base64," + base64.b64encode((M / f).read_bytes()).decode()
fonts = re.sub(r"url\([\"']?/?(fonts/[^\"')]+)[\"']?\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode((R / m[1]).read_bytes()).decode() + ")", "".join(re.findall(r"@font-face\s*\{.*?\}", (R / "index.html").read_text(), re.S)))
link = lambda u, t=None: f'<a href="https://{u}">{t or u}</a>'
AG = [("Install Antigravity on both", f"Download it on your laptop and your phone: {link('antigravity.google/download')}", crop("play_ag.png", 40, 380, 1120, 580, (56, 846, 1088, 100))),
  ("Sign in on the phone", "Use the same Google account as on your laptop.", crop("welcome.jpg", 1056, 700, 350, 190, (1155, 818, 152, 42))),
  ("Open Settings on the laptop", "Open Antigravity. Settings is at the bottom left.", crop("hero.png", 0, 915, 420, 218, (12, 1080, 136, 44))),
  ("Click Environments", "In versions before 2.42, click Application instead.", crop("env.png", 0, 720, 620, 320, (14, 854, 420, 60))),
  ("Turn on Remote Control", "Your QR code shows up below the switch. The code in this picture is only an example.", crop("env.png", 1240, 270, 660, 342, (1746, 314, 112, 76))),
  ("Tap Connect a Computer", "On the phone, tap All devices at the top. Then tap Connect a Computer.", crop("devices.jpg", 1225, 660, 362, 200, (1249, 799, 314, 43))),
  ("Scan the QR code", "Point your phone at the code on your laptop. Unlock with your fingerprint, face or passcode if it asks. Your laptop then says Connected.", crop("devices.jpg", 1225, 575, 362, 150, (1249, 597, 313, 54))),
  ("Send your first message", "Pick your laptop and a project, type what you want, and send. If it asks for permission, read it, then tap Allow.", crop("ag_ios3.png", 160, 1330, 970, 500, (912, 1676, 150, 92)))]
OC = [("Install OpenCode on both", f"Laptop: {link('opencode.ai')}<br>Phone: {link('opencode.ai/mobile')}", crop("play_oc.png", 40, 380, 1120, 580, (56, 846, 1088, 100))),
  ("Open Settings on the laptop", "Open the OpenCode app on your laptop and go to Settings.", crop("oc_ios1.png", 200, 1110, 880, 260)),
  ("Click Pairing", "Your QR code shows up. It works once and expires in 5 minutes. The code in this picture is only an example.", crop("oc_ios1.png", 215, 1650, 520, 310, (280, 1853, 168, 40))),
  ("Tap Scan Pairing Code", "Open OpenCode on your phone and tap the button.", crop("oc_ios1.png", 150, 2300, 980, 330, (190, 2378, 906, 132))),
  ("Scan the QR code", "Point your phone at the code on your laptop. Your recent chats then open on your phone.", crop("oc_ios3.png", 130, 620, 1040, 560)),
  ("Send your first message", "Open a chat, type what you want, and send. If it asks for permission, read the change, then tap Allow Once.", crop("oc_allow.jpg", 0, 540, 1600, 440, (36, 748, 752, 220)))]
def pages(L, col, logo, name):
    out = ""
    for i in range(0, len(L), 2):
        out += f'<section style="--c:{col}"><header><img src="{uri(logo)}"><b>{name}</b></header>' + "".join(f'<div class="s"><div class="h"><i>{i + j + 1}</i><h2>{a}</h2></div><p>{t}</p><img src="{p}"></div>' for j, (a, t, p) in enumerate(L[i:i + 2])) + "</section>"
    return out
box = lambda t, *L: f'<div class="b"><h2>{t}</h2>' + "".join(f"<p>{x}</p>" for x in L) + "</div>"
ul = lambda *L: "<ul>" + "".join(f"<li>{x}</li>" for x in L) + "</ul>"
html = f'''<meta charset="utf-8"><title>Antigravity and OpenCode on your phone</title><style>{fonts}
@page{{size:120mm 213mm;margin:0}}*{{box-sizing:border-box;margin:0}}body{{font-family:Bric6,sans-serif;color:#0f2b2e;-webkit-print-color-adjust:exact}}
section{{width:120mm;height:213mm;padding:8mm;overflow:hidden;break-after:page;display:flex;flex-direction:column;gap:7mm}}section:last-of-type{{break-after:auto}}
header{{background:var(--c);margin:-8mm -8mm 0;padding:5mm 8mm;color:#fff;display:flex;justify-content:space-between;align-items:center}}header img{{height:9mm;background:#fff;border-radius:6mm;padding:2mm 4mm}}header b{{font:800 12pt Bric}}
h1{{font:800 34pt/1.02 Bric;letter-spacing:-.02em}}h2{{font:800 16pt/1.15 Bric}}p,li{{font-size:12.5pt;line-height:1.38}}
.h{{display:flex;gap:3mm;align-items:center;margin-bottom:2mm}}.h i{{flex:none;width:10mm;height:10mm;border-radius:50%;background:#c9f24b;font:800 15pt/10mm Bric;text-align:center}}
.s img{{width:100%;border-radius:4mm;border:.3mm solid #c8d3d1;margin-top:3mm;display:block}}a{{color:#4a36c4}}ul,ol{{padding-left:5.5mm}}li{{margin:1.6mm 0}}.b h2{{margin-bottom:2mm}}.b p+p{{margin-top:2mm}}
.c{{background:#5a45d6;color:#fff;justify-content:space-between}}.c a{{color:#c9f24b}}.c .l{{display:flex;gap:4mm}}.c .l img{{height:12mm;background:#fff;border-radius:7mm;padding:2.8mm 4.5mm}}.k{{background:#fff;color:#0f2b2e;border-radius:5mm;padding:5mm}}
code{{font:700 13pt Mono;background:#0f2b2e;color:#c9f24b;padding:2mm 3.5mm;border-radius:2mm;display:inline-block}}.f{{font-size:9.5pt;color:#54706e;margin-top:auto}}.c .f{{color:#dcd5fb;margin:0}}</style>
<section class="c"><div><div class="l"><img src="{uri('ag-dark.png')}"><img src="{uri('wordmark.png')}"></div><h1 style="margin-top:9mm">Use both on your phone</h1><p style="margin-top:4mm;font-size:15pt">You type on the phone. Your laptop does the work.</p></div>
<div class="k"><h2>What you need</h2>{ul("A laptop that is on, awake and online", "An Android or iPhone", "For Antigravity: Android 14 or iOS 26 or newer, and one Google account")}</div>
<div class="k"><h2>What's inside</h2>{ul("Antigravity: 8 steps", "OpenCode: 6 steps", "Bonus: Antigravity with the laptop closed", "Fixes and safety")}</div>
<p class="f">Made by @thelinuxdev. Not affiliated with OpenCode or Google. App screens are from their official stores and websites. Green boxes show where to tap.</p></section>
{pages(AG, "#5a45d6", "ag-dark.png", "Setup")}{pages(OC, "#1d4f4f", "wordmark.png", "Setup")}
<section style="--c:#2f7df0"><header><img src="{uri('ag-dark.png')}"><b>Bonus: Cloud</b></header>
{box("Want to close the laptop?", "Antigravity can also run on Google's computers, so it keeps working when your laptop sleeps.")}
<div class="s"><img style="margin:0" src="{crop("ag_ios1.png", 160, 1560, 970, 350, (196, 1586, 212, 84))}"></div>
<ol><li>Tap the message box on the home screen.</li><li>Pick Cloud above it. It may say Remote.</li><li>Connect GitHub and pick your project, or start without one.</li><li>Set permissions to Request Review if you want it to ask first. By default it doesn't ask.</li><li>Type what you want and send.</li></ol>
<p>It works on the free plan, with limits. {link("antigravity.google/docs/remote-agents", "Read the official guide")}.</p></section>
<section style="--c:#0f2b2e"><header><b>Fixes and safety</b></header>
{box("Something not working?", ul("<b>No Remote Control:</b> look in Environments, or Application in older versions. Then update the app.", "<b>Antigravity isn't in your store:</b> the phone app isn't available in the EU/EEA, UK or Switzerland yet.", "<b>OpenCode code expired:</b> make a new one.", "<b>Laptop is offline:</b> wake it and check its internet."))}
{box("Use OpenCode in the terminal?", "Skip steps 2 and 3. Run this on the laptop:", "<code>opencode pair --remote</code>", "It prints the QR code. It also makes OpenCode on your laptop reachable from the internet, so keep the code private.")}
{box("Stay safe", ul("Never share your QR code or link.", "Lock your phone.", "Read each change before you allow it."))}
<p class="f">Official guides: {link("antigravity.google/docs/remote-control")} and {link("opencode.ai/mobile")}. Checked on 30 December 2026. Menus can change.</p></section>'''
with sync_playwright() as p:
    b = p.chromium.launch(channel="chromium"); g = b.new_page(); g.set_content(html); g.emulate_media(media="print"); print("too tall:", g.evaluate("[...document.querySelectorAll('section')].map((s,i)=>[i+1,s.scrollHeight-s.clientHeight]).filter(x=>x[1]>0)")); g.evaluate("document.fonts.ready"); g.wait_for_timeout(400)
    g.pdf(path=str(R.parent / "deliverables/REMOTE/antigravity-opencode-phone-setup.pdf"), prefer_css_page_size=True, print_background=True); b.close()
