// The news: Antigravity and OpenCode now work from your phone. Then the setup for each. Pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const CREAM = "#fff0d9", INK = "#0f2b2e", PINE = "#1d4f4f", CORAL = "#ff5233", LIME = "#c9f24b", SKY = "#7fd0f7", WHITE = "#ffffff", SAND = "#f1d7b0", GOLD = "#ffb62e", GREY = "#8aa3a1";
const tl = await (await fetch("/timeline.json")).json();
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(x => x.t)])), E = Object.fromEntries(tl.lines.map(l => [l.id, l.end])), END = tl.duration;
const w = (id, n) => S[id][n], env = await (await fetch("/env.json")).json(), amp = t => env[clamp(Math.round(t * 16000 / 266), 0, env.length - 1)] || 0;
const pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [wordmark, agLogo, AG0, AG1, AG6, OC0, OC1, OC3, PAG, POC, ENV, HERO] = await Promise.all(["wordmark", "ag-dark", "ag_ios0", "ag_ios1", "ag_ios6", "oc_ios0", "oc_ios1", "oc_ios3", "play_ag", "play_oc", "env", "hero"].map(n => pic(`/media/${n}.png`)));

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (t, a, d = .3) => 1 - (1 - clamp((t - a) / d)) ** 3, hit = (t, a, k = 8) => t > a ? Math.exp(-k * (t - a)) : 0;
const pop = (t, a) => { const u = t - a; return u <= 0 ? 0 : 1 - Math.exp(-11 * u) * Math.cos(16 * u); };
const rr = (x, y, W, H, r, f) => { c.beginPath(); c.roundRect(x, y, Math.max(0, W), Math.max(0, H), r); c.fillStyle = f; c.fill(); };
const dot = (x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = f; c.fill(); };
const ring = (x, y, r, f, lw) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.strokeStyle = f; c.lineWidth = Math.max(.01, lw); c.stroke(); };
const line = (pts, f, lw) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = f; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.stroke(); };
const at = (x, y, s, r, fn) => { if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); };
const clip = (x, y, W, H, r, fn) => { c.save(); c.beginPath(); c.roundRect(x, y, W, H, r); c.clip(); fn(); c.restore(); };
const font = (z, b = 1) => { c.font = b ? `800 ${z}px Bric` : `600 ${z}px Bric6`; c.letterSpacing = b ? `${-z * .025}px` : "0px"; };
const type = (s, x, y, z, f = INK, al = "center", b = 1) => { font(z, b); c.textAlign = al; c.textBaseline = "alphabetic"; c.fillStyle = f; c.fillText(s, x, y); };
const fill = f => { c.fillStyle = f; c.fillRect(-300, -300, 1700, 2600); };
const spots = (f, t) => { c.fillStyle = f; for (let i = 0; i < 24; i++) { const x = (i % 4) * 330 - 20 + (i / 4 & 1) * 165, y = (i / 4 | 0) * 330 + 60 + 14 * Math.sin(t * .8 + i); c.beginPath(); c.arc(x, y, 62, 0, 7); c.fill(); } };
const lift = fn => { c.save(); c.translate(540, 300); c.scale(.9, .9); c.translate(-540, -300); fn(); c.restore(); };   // room for two caption lines
const wipe = (x, y, k, f) => { if (k > 0) dot(x, y, 2100 * k, f); };

const cache = new Map();
async function frame(name, n) {
  const k = `${name}/${String(n).padStart(3, "0")}`;
  if (!cache.has(k)) { if (cache.size > 6) { const o = cache.keys().next().value; cache.get(o).close(); cache.delete(o); } cache.set(k, await createImageBitmap(await (await fetch(`/clips/${k}.jpg`)).blob())); }
  return cache.get(k);
}

function bar(x, y, W, p, o = {}) {                          // the hero: "Your website 0%"
  const { col = LIME, back = INK, txt = WHITE, label = "Your AI's work", shake = 0 } = o;
  at(x + shake, y, 1, 0, () => { rr(-W / 2, -62, W, 124, 62, back); if (p > 0) clip(-W / 2 + 14, -48, W - 28, 96, 48, () => { rr(-W / 2 + 14, -48, (W - 28) * p, 96, 48, col); });
    if (label) type(label, -W / 2 + 48, 17, 50, p > .45 ? INK : txt, "left"); type(`${Math.round(p * 100)}%`, W / 2 - 44, 21, 62, p > .93 ? INK : txt, "right"); });
}
function laptop(x, y, s, r, scr, o = {}) {                  // screen is 760 x 500, drawn from its top left corner
  const { lid = 1, body = PINE } = o;
  at(x, y, s, r, () => {
    if (lid > .02) { c.save(); c.translate(0, 262); c.scale(1, lid); c.translate(0, -262); rr(-412, -292, 824, 560, 40, body); clip(-380, -262, 760, 500, 18, () => { c.translate(-380, -262); scr(); }); c.restore(); }
    c.beginPath(); c.roundRect(-520, 262, 1040, 52, [8, 8, 40, 40]); c.fillStyle = "#cfe0dc"; c.fill(); rr(-90, 262, 180, 18, 9, "#9fbab5"); });
}
function phone(x, y, s, r, scr) { at(x, y, s, r, () => { rr(-262, -470, 524, 940, 84, INK); clip(-238, -446, 476, 892, 64, scr); rr(-66, -424, 132, 34, 17, "#000"); }); }
const bolt = (x, y, s, f) => at(x, y, s, 0, () => { c.beginPath(); [[14, -60], [-34, 10], [-4, 10], [-14, 60], [34, -12], [4, -12]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = f; c.fill(); });
const cells = Array.from({ length: 289 }, (_, i) => { const x = i % 17, y = i / 17 | 0; for (const [a, b] of [[3, 3], [13, 3], [3, 13]]) { const d = Math.max(Math.abs(x - a), Math.abs(y - b)); if (d < 5) return d === 3 || d < 2 ? 1 : 0; } const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h) > .5 ? 1 : 0; }); // made-up pattern, never a pairing code
const qr = (z, blow = 0) => { rr(-z / 2 - 26, -z / 2 - 26, z + 52, z + 52, 36, WHITE); const q = z / 17; cells.forEach((v, i) => { if (!v) return; const x = i % 17 - 8.5, y = (i / 17 | 0) - 8.5; c.fillStyle = INK; c.fillRect(x * q * (1 + blow * 2.6), y * q * (1 + blow * 2.6) + blow * blow * 260 * (1 + (i % 5) / 3), q * 1.03 * (1 - blow * .7), q * 1.03 * (1 - blow * .7)); }); };
const burst = (x, y, t, a, n = 46) => { const u = t - a; if (u > 0 && u < 2) for (let i = 0; i < n; i++) { const g = i * 2.4, v = 520 + i % 9 * 100; at(x + Math.cos(g) * v * u, y + Math.sin(g) * v * u + 760 * u * u, 1, g + u * 8, () => i % 3 ? rr(-13, -20, 26, 40, 6, [CORAL, GOLD, SKY, LIME][i % 4]) : dot(0, 0, 15, [CORAL, GOLD, SKY, LIME][i % 4])); } };
const rays = (t, f, y = 640) => { c.save(); c.translate(540, y); c.rotate(t * .18); c.fillStyle = f; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-190, -1900); c.lineTo(190, -1900); c.closePath(); c.fill(); } c.restore(); };
const sticker = (x, y, k, r, s, bg, fg, z = 84) => at(x, y, k, r, () => { font(z); const W = c.measureText(s).width + 76; rr(-W / 2, -z * .78, W, z * 1.56, z * .78, bg); type(s, 0, z * .34, z, fg); });
const card = (img, v, x, y, W, k, r) => { const H = W * v[3] / v[2]; at(x, y, k, r, () => { rr(-W / 2 - 22, -H / 2 - 22, W + 44, H + 44, 70, INK); clip(-W / 2, -H / 2, W, H, 50, () => c.drawImage(img, ...v, -W / 2, -H / 2, W, H)); }); };
// ---------- one diagram for the whole video: laptop at home on the left, phone in your hand on the right, one link between
const VIO = "#5a45d6", VIO2 = "#6853e3", DEEP = "#1b1350", LILAC = "#b9a8ff";
const T = { oc0: w("hook", 6) - .06, prob: w("prob", 0) - .12, stuck: w("prob", 3) - .05, msg: w("msg", 0) - .12, type: w("msg", 2) - .05, sent: w("msg", 5) + .25, work: w("msg", 9) - .05, done: w("msg", 11) + .3,
  ag: w("ag", 0) - .12, agi: w("ag", 2), set: w("ag", 10) - .06, env: w("ag", 10) + .4, rc: w("ag", 14) - .1, on: w("ag", 15), agq: w("ag", 16) - .15, agok: w("ag", 19) - .06, oc: w("oc", 0) - .12, oci: w("oc", 2), ocs: w("oc", 6) - .1, ocp: w("oc", 12) - .06, ocq: w("oc", 13) - .15, ocok: w("oc", 16) - .06, cl: w("cloud", 0) - .12, shut: w("cloud", 2), sky: w("cloud", 5) - .1, pick: w("cloud", 12) - .1, chip: w("cloud", 14), keep: w("cloud", 18) - .1, ask: w("use", 0) - .12, tap: w("use", 5), wake: w("catch", 0) - .12, cta: w("cta", 0) - .1, key: w("cta", 1) - .05, dm: w("cta", 3) - .06, loop: END - .3 };
const CUTS = [T.prob, T.msg, T.ag, T.oc, T.ask, T.wake, T.cl, T.sky, T.pick, T.keep, T.cta, T.loop];
const tick = (x, y, k, r = 60) => at(x, y, k, 0, () => { dot(0, 0, r, LIME); line([[-r * .42, r * .04], [-r * .1, r * .36], [r * .46, -r * .34]], INK, r * .26); });
const logo = (x, y, k, ag, W = 330) => at(x, y, k, 0, () => { const i = ag ? agLogo : wordmark, h = W * i.height / i.width; rr(-W / 2 - 30, -46, W + 60, 92, 46, WHITE); c.drawImage(i, -W / 2, -h / 2, W, h); });
const mark = (x, y, z) => { const h = agLogo.height; c.drawImage(agLogo, 0, 0, h * 1.02, h, x - z * .51, y - z / 2, z * 1.02, z); };           // the logo's own symbol
const droid = (x, y, s, r, scr) => at(x, y, s, r, () => { rr(-252, -470, 504, 940, 62, INK); clip(-232, -450, 464, 900, 46, () => { c.fillStyle = "#f4f1ff"; c.fillRect(-232, -450, 464, 900); scr(); }); dot(0, -418, 13, INK); rr(-60, 428, 120, 8, 4, "#8d86ad"); });   // screen: x -232..232, y -450..450
const lap = (x, y, s, r, scr, o = {}) => laptop(x, y, s, r, () => { c.fillStyle = DEEP; c.fillRect(0, 0, 760, 500); scr && scr(); }, { body: INK, ...o });
const code = (k, t) => { const L = [300, 460, 380, 520, 240, 430, 350]; L.forEach((W, i) => { const u = clamp(k * 7 - i); if (u > 0) rr(60 + (i % 3) * 40, 110 + i * 52, W * u, 24, 12, [LILAC, LIME, SKY][i % 3]); }); };
const bubble = (s, y, k, me) => at(me ? 205 : -205, y, k, 0, () => { font(48); const L = s.split("|"), W = Math.max(...L.map(x => c.measureText(x).width)) + 56, H = L.length * 58 + 40; rr(me ? -W : 0, -H / 2, W, H, 34, me ? VIO : "#dcd5fb"); L.forEach((x, i) => type(x, me ? -W + 28 : 28, -H / 2 + 66 + i * 58, 48, me ? WHITE : INK, "left")); });
const head = () => { mark(-150, -345, 60); type("My laptop", -95, -325, 50, INK, "left"); dot(175, -342, 14, "#22b573"); rr(-232, -290, 464, 4, 0, "#dcd5fb"); };
const LX = 335, LY = 640, PX = 832, PY = 655;
const L = (t, scr, k = 1) => lap(LX, LY, .6 * k, 0, scr), D = (t, scr, k = 1) => droid(PX, PY, .7 * k, 0, scr);
const wire = (k, f = LIME) => { const a = [[655, 945], [LX, 945], [LX, 835]], u = clamp(k); line([a[0], [lerp(655, LX, clamp(u * 1.5)), 945], ...(u > .67 ? [[LX, lerp(945, 835, (u - .67) * 3)]] : [])], f, 16); };
const packet = (u, back) => { if (u <= 0 || u >= 1) return; const v = back ? 1 - u : u, p = v < .67 ? [lerp(655, LX, v * 1.5), 945] : [LX, lerp(945, 835, (v - .67) * 3)]; dot(...p, 34, WHITE); dot(...p, 20, CORAL); };
const scanner = (t, a, ok) => { if (ok) { c.fillStyle = "#22b573"; c.fillRect(-232, -450, 464, 900); tick(0, -60, pop(t, a), 120); type("Linked", 0, 165, 96, WHITE); return; } c.fillStyle = INK; c.fillRect(-232, -450, 464, 900); at(0, 0, 1, 0, () => qr(270)); const v = 160 * Math.sin((t - a) * 9); line([[-180, v], [180, v]], CORAL, 16); };
const idle = () => { c.fillStyle = "#2a1f6e"; c.fillRect(-232, -450, 464, 900); };
// ---------- real screens: v = [x, y, w, h] inside the source picture, "over" draws in source pixels
const snap = (img, v, x, y, W, k, r = 0, over, R = 50) => { const z = W / v[2], H = v[3] * z; at(x, y, k, r, () => { rr(-W / 2 - 14, -H / 2 - 14, W + 28, H + 28, R + 14, INK); clip(-W / 2, -H / 2, W, H, R, () => { c.drawImage(img, ...v, -W / 2, -H / 2, W, H); if (over) { c.translate(-W / 2, -H / 2); c.scale(z, z); c.translate(-v[0], -v[1]); over(1 / z); } }); }); };
const cam = (t, ks) => { let v = ks[0][1]; for (const [a, q] of ks.slice(1)) { const u = ease(t, a, .45); v = v.map((x, i) => lerp(x, q[i], u)); } return v; };
const mBox = (x, y, W, H, r, k, u) => { if (k <= 0) return; const p = (1 - k) * 60 * u; c.beginPath(); c.roundRect(x - p, y - p, W + 2 * p, H + 2 * p, r); c.strokeStyle = LIME; c.lineWidth = 11 * u; c.stroke(); };
const tapAt = (x, y, t, a, u) => { const d = t - a; if (d < -.35 || d > .6) return; if (d < 0) return ring(x, y, (46 - d * 90) * u, LIME, 9 * u); c.globalAlpha = 1 - d / .6; ring(x, y, (46 + 260 * d) * u, LIME, 16 * u); c.globalAlpha = 1; };
const sweep = (x, y, W, H, t, a, u) => { const v = y + H * (.5 + .5 * Math.sin((t - a) * 8)); line([[x, v], [x + W, v]], CORAL, 11 * u); };
const PH = { ag: [198, 777, 887, 1888], oc: [114, 472, 1066, 2253] };
const film = async (n, a, z, u) => frame(n, a + Math.round((z - a) * clamp(u)));
const step = (t, L4) => { const x = L4.findLast(x => t >= x[0]); if (x) sticker(540, 285, pop(t, x[0]), 0, x[1], LIME, INK, 64); };
const real = (x, y, s, o) => lap(x, y, s, 0, () => c.drawImage(HERO, 0, 0, 1722, 1133, 0, 0, 760, 500), o);
function hook(t) {                                          // both real apps, side by side, from frame 0
  fill(VIO); rays(t, VIO2); const z = hit(t, T.oc0, 5), h = hit(t, .02, 5), b = 8 * Math.sin(t * 4);
  snap(AG0, PH.ag, 292, 720 + b, 420, 1 + .06 * h, -.05, 0, 62); snap(OC0, PH.oc, 788, 720 - b, 420, 1 + .1 * z, .05, 0, 62);
  logo(285, 285, 1 + .08 * h, 1, 380); logo(795, 285, 1 + .14 * z, 0, 380); sticker(540, 905, 1 + .06 * Math.sin(t * 9), -.08, "NEW", CORAL, WHITE, 150);
}
function prob(t) { fill(GOLD); spots("#ffc658", t); const k = pop(t, T.prob); real(540, 640, .92 * k); if (t > T.stuck) sticker(540, 610, pop(t, T.stuck), -.08, "STUCK HERE", CORAL, WHITE, 130); }
async function msg(t) {                                     // real typing on the phone, then the real app on the laptop
  fill(VIO); spots(VIO2, t); const g = ease(t, T.work - .15, .35), ty = await film("type", 0, 95, (t - T.type + .3) / (T.work - T.type + .3)), da = await film("dash", 0, 74, (t - T.done + .2) / 2.4), dn = t > T.done - .2;
  if (g > 0) real(lerp(-500, 370, g), 640, .66); const im = dn ? da : ty;
  const y0 = lerp(640, 0, g); snap(im, [0, y0, im.width, lerp(880, im.height, g)], lerp(540, 845, g), lerp(690, 660, g), lerp(570, 340, g), pop(t, T.msg), 0, 0, lerp(60, 46, g));   // close on the text box first
  if (t < T.work) sticker(540, 285, pop(t, T.type), 0, "you type here", LIME, INK, 64); else sticker(370, 375, pop(t, T.work), 0, "it works here", LIME, INK, 58);
  if (dn) tick(1000, 330, pop(t, T.done), 58);
}
async function anti(t) {                                    // Play Store page, the real Settings page, then the app with the laptop listed
  fill(VIO); spots(VIO2, t);
  if (t < T.set - .3) snap(PAG, [40, 330, 1120, 859], 540, 690, 900, pop(t, T.ag), 0, u => { tapAt(600, 896, t, T.agi + .45, u); });
  else if (t < T.agok) snap(ENV, cam(t, [[0, [0, 0, 1502, 1152]], [T.env - .2, [0, 640, 668, 512]], [T.rc, [1240, 250, 660, 506]], [T.agq, [1560, 398, 380, 291]]]), 540, 690, 900, pop(t, T.set - .3), 0, u => {
    if (t < T.rc) mBox(14, 854, 420, 60, 18, ease(t, T.env), u); tapAt(1802, 352, t, T.on + .1, u); if (t > T.agq + .3) sweep(1664, 436, 172, 168, t, T.agq, u); });
  else { const f = await film("ag-dev", 64, 78, (t - T.agok) / .8); snap(f, [0, 0, f.width, f.height], 540, 930, 520, pop(t, T.agok), 0, 0, 70); tick(800, 470, pop(t, T.agok + .1), 80); }
  step(t, [[T.ag, "Google Antigravity"], [T.agi, "1. Install"], [T.set - .3, "2. Settings"], [T.rc, "3. Turn it on"], [T.agq, "4. Scan"], [T.agok, "Connected"]]);
}
function open(t) {                                          // same steps for OpenCode, from its own store screens
  fill(PINE); spots("#256060", t);
  if (t < T.ocs) snap(POC, [40, 330, 1120, 859], 540, 690, 900, pop(t, T.oc), 0, u => tapAt(600, 896, t, T.oci + .45, u));
  else if (t < T.ocok) snap(OC1, cam(t, [[0, [140, 900, 1000, 767]], [T.ocq, [150, 1455, 1000, 767]]]), 540, 690, 900, pop(t, T.ocs), 0, u => { const k = ease(t, w("oc", 10)), q = ease(t, T.ocp); if (k > 0) line([[540, 1305], [lerp(540, 705, k), 1305]], LIME, 12 * u); if (q > 0) line([[772, 1305], [lerp(772, 968, q), 1305]], LIME, 12 * u); if (t > T.ocq + .3) sweep(835, 1722, 205, 215, t, T.ocq, u); });
  else { snap(OC3, PH.oc, 540, 930, 520, pop(t, T.ocok), 0, 0, 70); tick(800, 470, pop(t, T.ocok + .1), 80); }
  step(t, [[T.oc, "OpenCode"], [T.oci, "1. Install"], [T.ocs, "2. Settings"], [T.ocp, "3. Pairing"], [T.ocq, "4. Scan"], [T.ocok, "Connected"]]);
}
function cloud(t) {                                         // second hook: shut the laptop, the cloud carries on
  if (t < T.sky) { fill(CORAL); spots("#ff6a4e", t); return real(540, 640, .92, { lid: 1 - ease(t, T.shut, .55) }); }
  fill("#2f7df0"); spots("#4a8ff5", t);
  if (t < T.pick) return snap(AG6, cam(t, [[0, [50, 90, 1000, 700]], [T.sky + .1, [70, 100, 880, 640]]]), 540, 660, 900, pop(t, T.sky), 0, u => { const k = ease(t, w("cloud", 8), .5); if (k > 0) line([[100, 712], [lerp(100, 780, k), 712]], CORAL, 11 * u); });
  if (t < T.keep) return snap(AG1, cam(t, [[0, [150, 1150, 990, 760]], [T.pick + .1, [165, 1440, 640, 491]]]), 540, 660, 900, pop(t, T.pick), 0, u => { mBox(196, 1586, 212, 84, 42, ease(t, T.chip - .1), u); tapAt(302, 1628, t, T.chip + .1, u); });
  snap(AG6, [405, 1165, 590, 260], 540, 660, 900, pop(t, T.keep), 0); tick(900, 440, pop(t, w("cloud", 21)), 84);
}
async function tap(t) {                                     // both official approval screens, one tap each
  fill(INK); spots("#143639", t); const k = pop(t, T.ask), o = await frame("mobile-2", 34), g = await frame("ag-ask", 10);
  card(o, [0, 590, 1600, 390], 540, 510, 900, k, 0); card(g, [20, 1045, 700, 375], 540, 850, 640, pop(t, T.ask + .07), 0); logo(265, 372, k, 0, 270); logo(300, 668, pop(t, T.ask + .07), 1, 270);
  for (const [x, y, d] of [[316, 543, 0], [714, 956, .12]]) { const u = t - T.tap - d; if (u < 0) { ring(x, y, 62 + 8 * Math.sin(t * 9), LIME, 9); continue; } c.globalAlpha = clamp(1.5 - u * 2.2); ring(x, y, 60 + 500 * u, LIME, 34); c.globalAlpha = 1; at(x, y, pop(t, T.tap + d), 0, () => { rr(-165, -54, 330, 108, 46, LIME); type("Allowed", 0, 25, 72); }); }
}
function awake(t) { fill(GOLD); spots("#ffc658", t); real(540, 690, .96); sticker(300, 350, pop(t, w("catch", 4) - .05), -.06, "ON", LIME, INK, 110); at(860, 360, pop(t, w("catch", 6) - .05), 0, () => { dot(0, 0, 105, INK); bolt(0, 0, 1.2, LIME); }); }
function cta(t) {
  fill(LIME); spots("#d6f771", t); const g = ease(t, T.dm, .3), n = Math.ceil(6 * clamp((t - T.key) / .38)), f = t > w("cta", 1) + .42;
  at(540, lerp(660, 440, g), lerp(1, .84, g), 0, () => { type("Comment", 0, -150, 130); rr(-470, -100, 940, 230, 115, WHITE); type("REMOTE".slice(0, n), -395, 72, 168, INK, "left"); at(345, 15, f ? 1 + .25 * hit(t, w("cta", 1) + .42) : .9, 0, () => { dot(0, 0, 86, f ? CORAL : GREY); line([[0, 38], [0, -36]], WHITE, 20); line([[-32, -6], [0, -38], [32, -6]], WHITE, 20); }); });
  [1, 0].forEach((a, j) => at(540, 740 + j * 180, pop(t, w("cta", 6 + j) - .06), 0, () => { rr(-440, -76, 880, 152, 60, INK); tick(-355, 0, 1, 46); logo(-80, 0, 1, a, 340); type("setup", 170, 24, 72, WHITE, "left"); }));
}
async function scene(t) { await [[T.loop, () => hook(0)], [T.cta, () => cta(t)], [T.cl, () => cloud(t)], [T.wake, () => awake(t)], [T.ask, () => tap(t)], [T.oc, () => open(t)], [T.ag, () => anti(t)], [T.msg, () => msg(t)], [T.prob, () => prob(t)], [-1, () => hook(t)]].find(x => t >= x[0])[1](); }

// ---------- captions
const P = "plate", CH = [["hook", 0, "You can now use Antigravity", P], ["hook", 5, "and OpenCode on your phone!", P], ["prob", 0, "Before, you were stuck", P], ["prob", 4, "at your laptop.", P], ["msg", 0, "Now you type on the phone,", P], ["msg", 6, "and the laptop does the work.", P],
  ["ag", 0, "For Antigravity,", P], ["ag", 2, "install the phone app.", P], ["ag", 6, "On your laptop, open Settings,", P], ["ag", 11, "and turn on Remote Control.", P], ["ag", 16, "Scan the code.", P], ["ag", 19, "Done!", P], ["oc", 0, "For OpenCode,", P], ["oc", 2, "install the phone app.", P], ["oc", 6, "On your laptop, open Settings,", P], ["oc", 11, "then Pairing.", P], ["oc", 13, "Scan the code.", P], ["oc", 16, "Done!", P],
  ["use", 0, "If it asks,", P], ["use", 3, "just tap allow.", P], ["catch", 0, "Just keep the laptop on", P], ["catch", 5, "and awake.", P], ["cloud", 0, "Want to close your laptop?", P], ["cloud", 5, "Antigravity can also run", P], ["cloud", 9, "in the cloud.", P], ["cloud", 12, "Just pick Cloud in the app,", P], ["cloud", 18, "and it keeps working.", P], ["cta", 0, "Comment \"REMOTE\",", P], ["cta", 2, "and I'll send you both setups.", P]]
  .map(([id, n, s, st, m]) => ({ st, ws: s.split(" "), ts: s.split(" ").map((_, j) => w(id, m ? m[j] : n + j) - .06), t: w(id, n) - .07 }));
const HOT = /^"?(Antigravity|OpenCode|phone|stuck|type|work|install|Settings|Environments|Remote|Control|Scan|Done|Pairing|close|cloud|Cloud|working|asks|allow|awake|REMOTE|both)\W*$/;
const LOOK = { ink: [INK, "#b8270c"], red: [WHITE, INK], white: [WHITE, LIME], plate: [WHITE, LIME, INK], ai: [INK, "#c62f12", WHITE] };
function words(t) {
  const n = t >= T.loop ? CH[0] : CH[Math.max(0, CH.findLastIndex(x => t >= x.t))], first = n === CH[0], [fg, hot, bg] = LOOK[n.st];
  let z = 110, rows; font(z); const all = n.ws.map(x => c.measureText(x).width), sp = z * .24, tot = a => a.reduce((x, y) => x + y, 0) + sp * (a.length - 1);
  if (tot(all) <= (bg ? 880 : 930)) rows = [[0, n.ws.length]]; else { let best = 1e9; for (let k = 1; k < n.ws.length; k++) { const m = Math.max(tot(all.slice(0, k)), tot(all.slice(k))); if (m < best) best = m, rows = [[0, k], [k, n.ws.length]]; } }
  const two = rows.length > 1, top = two ? 1146 : 1196, W = Math.max(...rows.map(([a, b]) => tot(all.slice(a, b)))) + 90;
  if (bg) at(540, two ? 1160 : 1161, .9 + .1 * pop(t, n.t), 0, () => rr(-W / 2, two ? -112 : -70, W, two ? 226 : 140, 46, bg));
  rows.forEach(([a, b], r) => { let x = 540 - tot(all.slice(a, b)) / 2; for (let j = a; j < b; j++) { const k = first ? 1 : .55 + .45 * pop(t, n.ts[j]); if (first || t >= n.ts[j]) { font(z); at(x + all[j] / 2, top + r * 100, k, 0, () => type(n.ws[j], 0, 0, z, HOT.test(n.ws[j]) ? hot : fg)); } x += all[j] + sp; } });
}
const NOTE = [[0, "Not affiliated with OpenCode or Google"], [T.msg, "Official app screens, sped up"], [T.ag, "Official screens. Needs Android 14+ or iOS 26+"], [T.set - .3, "In Environments. Older versions: in Application"], [T.agok, "Needs Android 14+ or iOS 26+"], [T.oc, "Android and iPhone. Official store screens"], [T.ask, "Official clips. They ask if set to ask"], [T.wake, "And connected to the internet"], [T.cl, "Runs on Google's computers. Free plan has limits"], [T.cta, "Antigravity phone app: not in EU, UK, Switzerland"], [T.loop, "Not affiliated with OpenCode or Google"]];
function note(t) { const s = NOTE.findLast(x => t >= x[0])[1]; font(32, 0); const W = c.measureText(s).width + 44; rr(540 - W / 2, 1300, W, 54, 27, "rgba(15,43,46,.88)"); type(s, 540, 1338, 32, WHITE, "center", 0); }
async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const cut = CUTS.findLast(x => t >= x), z = cut === undefined ? 1 : 1 + .06 * Math.exp(-10 * (t - cut));   // every cut lands with a small push
  c.save(); c.translate(540, 700); c.scale(z, z); c.translate(-540, -700); await scene(t); c.restore(); words(t); note(t);
}
window.renderAt = draw; window.cover = () => { CH[0].ws = ["Now", "on", "your", "phone!"]; return draw(0); };   // cover needs text that reads alone
await Promise.all(["800 90px Bric", "600 30px Bric6", "700 62px Mono"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
