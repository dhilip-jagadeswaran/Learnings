// The news: Antigravity and OpenCode now work from your phone. Then the setup for each. Pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const CREAM = "#fff0d9", INK = "#0f2b2e", PINE = "#1d4f4f", CORAL = "#ff5233", LIME = "#c9f24b", SKY = "#7fd0f7", WHITE = "#ffffff", SAND = "#f1d7b0", GOLD = "#ffb62e", GREY = "#8aa3a1";
const tl = await (await fetch("/timeline.json")).json();
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(x => x.t)])), E = Object.fromEntries(tl.lines.map(l => [l.id, l.end])), END = tl.duration;
const w = (id, n) => S[id][n], env = await (await fetch("/env.json")).json(), amp = t => env[clamp(Math.round(t * 16000 / 266), 0, env.length - 1)] || 0;
const pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [wordmark, agLogo, AG0, AG1, AG6, OC0, OC1, OC3, PAG, POC, ENV, HERO, DEV] = await Promise.all(["wordmark", "ag-dark", "ag_ios0", "ag_ios1", "ag_ios6", "oc_ios0", "oc_ios1", "oc_ios3", "play_ag", "play_oc", "env", "hero"].map(n => pic(`/media/${n}.png`)).concat(pic("/media/devices.jpg")));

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
  ...Object.fromEntries(["a1", "a2", "a3", "a4", "a5", "a6", "o1", "o2", "o3", "o4", "o5"].map(k => [k, w(k, 0) - .12])), cl: w("cloud", 0) - .12, shut: w("cloud", 2), sky: w("cloud", 5) - .1, pick: w("cloud", 12) - .1, chip: w("cloud", 14), keep: w("cloud", 18) - .1, wake: w("catch", 0) - .12, cta: w("cta", 0) - .1, key: w("cta", 1) - .05, dm: w("cta", 5) - .06, loop: END - .3 };
for (const k in T) if (!Number.isFinite(T[k])) throw new Error(`bad time ${k}`);
const CUTS = [T.prob, T.msg, T.a1, T.a2, T.a3, T.a4, T.a5, T.a6, T.o1, T.o2, T.o3, T.o4, T.o5, T.wake, T.cl, T.sky, T.pick, T.keep, T.cta, T.loop];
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
// ---------- the walkthrough: one real screen per step, a mouse on the laptop, a fingertip on the phone
const top = (t, a, ag, s) => { logo(540, 285, 1, ag, 330); sticker(540, 402, pop(t, a), 0, s, LIME, INK, 56); };
const CX = 540, CY = 752, CW = 900, CR = 900 / 556;        // every step card has the same place and size
const step = (img, v, t, a, over) => snap(img, v, CX, CY, CW, a < 0 ? 1 : pop(t, a), 0, over);
const box = (x, y, W) => [x, y, W, W / CR];
const mouse = (t, from, to, a, hitT, u) => { const k = ease(t, a, Math.max(.2, hitT - a - .08)), x = lerp(from[0], to[0], k), y = lerp(from[1], to[1], k), d = t - hitT; if (d > 0 && d < .5) { c.globalAlpha = 1 - d / .5; ring(...to, (20 + 190 * d) * u, LIME, 14 * u); c.globalAlpha = 1; }
  at(x, y, u * (Math.abs(d) < .09 ? .82 : 1) * 1.5, 0, () => { c.beginPath(); [[0, 0], [0, 50], [12, 39], [21, 59], [31, 54], [22, 35], [38, 34]].forEach(([p, q], i) => i ? c.lineTo(p, q) : c.moveTo(p, q)); c.closePath(); c.fillStyle = WHITE; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = "round"; c.stroke(); }); };
const finger = (t, x, y, hitT, u) => { const d = t - hitT; if (d < -.5) return; if (d < 0) { c.globalAlpha = .85; dot(x, y, (34 - d * 60) * u, "rgba(201,242,75,.75)"); c.globalAlpha = 1; } else if (d < .5) { c.globalAlpha = 1 - d / .5; ring(x, y, (34 + 230 * d) * u, LIME, 18 * u); dot(x, y, 34 * u, LIME); c.globalAlpha = 1; } };
const finder = (t, a, q, u) => { const [x, y, W, H] = q, g = 16 * u + 60 * u * (1 - ease(t, a, .35)), L = W * .24; for (const [p, r, i, k] of [[x - g, y - g, 1, 1], [x + W + g, y - g, -1, 1], [x - g, y + H + g, 1, -1], [x + W + g, y + H + g, -1, -1]]) line([[p + i * L, r], [p, r], [p, r + k * L]], LIME, 13 * u); if (t > a + .15) { const v = y + H * (.5 - .5 * Math.cos((t - a) * 7)); line([[x - g / 2, v], [x + W + g / 2, v]], CORAL, 9 * u); } };
async function anti(t) {
  fill(VIO); spots(VIO2, t);
  if (t < T.a2) { step(PAG, box(40, 330, 1120), t, T.a1, u => finger(t, 600, 896, w("a1", 5) + .35, u)); return top(t, T.a1, 1, "1. Install the app"); }
  if (t < T.a3) { const h = w("a2", 7); step(HERO, cam(t, [[0, box(0, 8, 1820)], [w("a2", 4), box(0, 870, 420)]]), t, T.a2, u => { mBox(12, 1080, 136, 44, 14, ease(t, h - .1), u); mouse(t, [330, 930], [126, 1106], w("a2", 4) + .1, h, u); }); return top(t, T.a2, 1, "2. Open Settings"); }
  if (t < T.a4) { const h = w("a3", 1); step(ENV, cam(t, [[0, box(0, 225, 1500)], [T.a3 + .1, box(0, 700, 640)]]), t, T.a3, u => { mBox(14, 854, 420, 60, 18, ease(t, h - .1), u); mouse(t, [560, 760], [350, 890], T.a3 + .1, h, u); }); top(t, T.a3, 1, "3. Click Environments"); if (t > w("a3", 2) - .05) sticker(540, 985, pop(t, w("a3", 2) - .05), 0, "Older version? Click Application", CORAL, WHITE, 48); return; }
  if (t < T.a5) {                                           // the settings row and its code, same pixels, moved close together so a phone can read them
    const h = w("a4", 1), on = ease(t, h + .03, .16), q = pop(t, w("a4", 6) - .1); at(CX, CY, pop(t, T.a4), 0, () => { rr(-464, -292, 928, 584, 64, INK); rr(-450, -278, 900, 556, 50, "#050505"); c.drawImage(ENV, 644, 312, 304, 46, -410, -236, 578, 87);
      if (on >= 1) c.drawImage(ENV, 1754, 324, 96, 56, 215, -246, 188, 110); else { rr(223, -238, 172, 94, 47, "#3a3a3c"); dot(lerp(270, 348, on), -191, 32, WHITE); }
      if (q > 0) at(0, 72, q, 0, () => { c.drawImage(ENV, 1664, 434, 172, 172, -180, -180, 360, 360); }); mouse(t, [120, 160], [310, -180], T.a4 + .1, h, 1); });
    return top(t, T.a4, 1, "4. Turn on Remote Control"); }
  if (t < T.a6) { const sc = w("a5", 7) - .05; if (t < sc) step(DEV, cam(t, [[0, box(1175, 520, 460)], [w("a5", 3) - .1, box(1225, 670, 360)]]), t, T.a5, u => { mBox(1249, 799, 314, 43, 14, ease(t, w("a5", 4) - .1), u); finger(t, 1520, 821, w("a5", 4), u); });
    else step(ENV, box(1540, 400, 420), t, sc, u => finder(t, sc + .1, [1672, 442, 156, 156], u)); return top(t, T.a5, 1, t < sc ? "5. Tap Connect a Computer" : "5. Scan the code"); }
  const f = await film("ag-dev", 64, 78, (t - T.a6) / .8); step(f, box(0, 40, 740), t, T.a6); tick(940, 500, pop(t, T.a6 + .12), 76); top(t, T.a6, 1, "Connected!");
}
function open(t) {
  fill(PINE); spots("#256060", t);
  if (t < T.o2) { step(POC, box(40, 330, 1120), t, T.o1, u => finger(t, 600, 896, w("o1", 2) + .35, u)); return top(t, T.o1, 0, "1. Install the app"); }
  if (t < T.o3) { const h = w("o2", 9), z = w("o2", 8) - .1, k = ease(t, w("o2", 7)); step(OC1, cam(t, [[0, box(140, 930, 1000)], [z, box(215, 1650, 480)]]), t, T.o2, u => { if (k > 0 && t < z + .2) line([[540, 1305], [lerp(540, 705, k), 1305]], LIME, 12 * u); mBox(280, 1853, 168, 40, 12, ease(t, h - .1), u); if (t > z) mouse(t, [560, 1700], [420, 1876], z, h, u); }); return top(t, T.o2, 0, t < z ? "2. Open Settings" : "3. Click Pairing"); }
  if (t < T.o4) { step(OC1, cam(t, [[0, box(215, 1650, 480)], [T.o3 + .05, box(425, 1745, 365)]]), t, -1, u => mBox(512, 1762, 188, 188, 14, ease(t, w("o3", 1) - .1), u)); return top(t, T.o3, 0, "4. Get the QR code"); }
  if (t < T.o5) { const sc = w("o4", 7) - .05; if (t < sc) step(OC1, cam(t, [[0, box(140, 2060, 1000)], [w("o4", 3) - .1, box(170, 2180, 930)]]), t, T.o4, u => finger(t, 960, 2444, w("o4", 4), u)); else step(OC1, box(425, 1745, 365), t, sc, u => finder(t, sc + .1, [526, 1775, 161, 161], u)); return top(t, T.o4, 0, t < sc ? "5. Tap Scan Pairing Code" : "5. Scan the code"); }
  step(OC3, box(130, 620, 1040), t, T.o5); tick(940, 500, pop(t, T.o5 + .12), 76); top(t, T.o5, 0, "Connected!");
}
function cloud(t) {                                         // second hook: shut the laptop, the cloud carries on
  if (t < T.sky) { fill(CORAL); spots("#ff6a4e", t); return real(540, 640, .92, { lid: 1 - ease(t, T.shut, .55) }); }
  fill("#2f7df0"); spots("#4a8ff5", t);
  if (t < T.pick) return snap(AG6, cam(t, [[0, [50, 90, 1000, 700]], [T.sky + .1, [70, 100, 880, 640]]]), 540, 660, 900, pop(t, T.sky), 0, u => { const k = ease(t, w("cloud", 8), .5); if (k > 0) line([[100, 712], [lerp(100, 780, k), 712]], CORAL, 11 * u); });
  if (t < T.keep) return snap(AG1, cam(t, [[0, [150, 1150, 990, 760]], [T.pick + .1, [165, 1440, 640, 491]]]), 540, 660, 900, pop(t, T.pick), 0, u => { mBox(196, 1586, 212, 84, 42, ease(t, T.chip - .1), u); tapAt(302, 1628, t, T.chip + .1, u); });
  snap(AG6, [405, 1165, 590, 260], 540, 660, 900, pop(t, T.keep), 0); tick(900, 440, pop(t, w("cloud", 21)), 84);
}
function awake(t) { fill(GOLD); spots("#ffc658", t); real(540, 690, .96); sticker(300, 350, pop(t, w("catch", 4) - .05), -.06, "ON", LIME, INK, 110); at(860, 360, pop(t, w("catch", 6) - .05), 0, () => { dot(0, 0, 105, INK); bolt(0, 0, 1.2, LIME); }); }
function cta(t) {
  fill(LIME); spots("#d6f771", t); const g = ease(t, T.dm, .3), n = Math.ceil(6 * clamp((t - T.key) / .38)), f = t > w("cta", 1) + .42;
  at(540, lerp(660, 440, g), lerp(1, .84, g), 0, () => { type("Comment", 0, -150, 130); rr(-470, -100, 940, 230, 115, WHITE); type("REMOTE".slice(0, n), -395, 72, 168, INK, "left"); at(345, 15, f ? 1 + .25 * hit(t, w("cta", 1) + .42) : .9, 0, () => { dot(0, 0, 86, f ? CORAL : GREY); line([[0, 38], [0, -36]], WHITE, 20); line([[-32, -6], [0, -38], [32, -6]], WHITE, 20); }); });
  [1, 0].forEach((a, j) => at(540, 740 + j * 180, pop(t, w("cta", 9 + j) - .06), 0, () => { rr(-440, -76, 880, 152, 60, INK); tick(-355, 0, 1, 46); logo(-80, 0, 1, a, 340); type("setup", 170, 24, 72, WHITE, "left"); }));
}
async function scene(t) { await [[T.loop, () => hook(0)], [T.cta, () => cta(t)], [T.cl, () => cloud(t)], [T.wake, () => awake(t)], [T.o1, () => open(t)], [T.a1, () => anti(t)], [T.msg, () => msg(t)], [T.prob, () => prob(t)], [-1, () => hook(t)]].find(x => t >= x[0])[1](); }

// ---------- captions
const P = "plate", CH = [["hook", 0, "You can now use Antigravity", P], ["hook", 5, "and OpenCode on your phone!", P], ["prob", 0, "Before, you were stuck", P], ["prob", 4, "at your laptop.", P], ["msg", 0, "Now you type on the phone,", P], ["msg", 6, "and the laptop does the work.", P],
  ["a1", 0, "Let's set up Antigravity.", P], ["a1", 4, "First, install the app", P], ["a1", 8, "on your phone.", P], ["a2", 0, "On your laptop,", P], ["a2", 3, "open Antigravity", P], ["a2", 5, "and click Settings.", P], ["a3", 0, "Click Environments.", P], ["a3", 2, "In older versions,", P], ["a3", 5, "it's under Application.", P],
  ["a4", 0, "Turn on Remote Control,", P], ["a4", 4, "and a QR code shows up.", P], ["a5", 0, "On your phone,", P], ["a5", 3, "tap Connect a Computer,", P], ["a5", 7, "and scan the code.", P], ["a6", 0, "Done!", P], ["a6", 1, "Your laptop is now", P], ["a6", 5, "on your phone.", P],
  ["o1", 0, "Now OpenCode.", P], ["o1", 2, "Install the app", P], ["o1", 5, "on your phone.", P], ["o2", 0, "On your laptop,", P], ["o2", 3, "open OpenCode,", P], ["o2", 5, "go to Settings,", P], ["o2", 8, "then Pairing.", P], ["o3", 0, "A QR code shows up.", P], ["o4", 0, "On your phone,", P], ["o4", 3, "tap Scan Pairing Code,", P], ["o4", 7, "and scan it.", P], ["o5", 0, "Done!", P], ["o5", 1, "Your chats are now", P], ["o5", 5, "on your phone.", P],
  ["catch", 0, "Just keep the laptop on", P], ["catch", 5, "and awake.", P], ["cloud", 0, "Want to close your laptop?", P], ["cloud", 5, "Antigravity can also run", P], ["cloud", 9, "in the cloud.", P], ["cloud", 12, "Just pick Cloud in the app,", P], ["cloud", 18, "and it keeps working.", P], ["cta", 0, "Comment \"REMOTE\"", P], ["cta", 2, "for more details,", P], ["cta", 5, "and I'll send you both setups.", P]]
  .map(([id, n, s, st, m]) => ({ st, ws: s.split(" "), ts: s.split(" ").map((_, j) => w(id, m ? m[j] : n + j) - .06), t: w(id, n) - .07 }));
const HOT = /^"?(Antigravity|OpenCode|phone|stuck|type|work|install|Settings|Environments|Remote|Control|Scan|scan|Done|Application|Connect|Computer|QR|code|Code|details|Install|Pairing|close|cloud|Cloud|working|asks|allow|awake|REMOTE|both)\W*$/;
const LOOK = { ink: [INK, "#b8270c"], red: [WHITE, INK], white: [WHITE, LIME], plate: [WHITE, LIME, INK], ai: [INK, "#c62f12", WHITE] };
function words(t) {
  const n = t >= T.loop ? CH[0] : CH[Math.max(0, CH.findLastIndex(x => t >= x.t))], first = n === CH[0], [fg, hot, bg] = LOOK[n.st];
  let z = 110, rows; font(z); const all = n.ws.map(x => c.measureText(x).width), sp = z * .24, tot = a => a.reduce((x, y) => x + y, 0) + sp * (a.length - 1);
  if (tot(all) <= (bg ? 880 : 930)) rows = [[0, n.ws.length]]; else { let best = 1e9; for (let k = 1; k < n.ws.length; k++) { const m = Math.max(tot(all.slice(0, k)), tot(all.slice(k))); if (m < best) best = m, rows = [[0, k], [k, n.ws.length]]; } }
  const two = rows.length > 1, top = two ? 1146 : 1196, W = Math.max(...rows.map(([a, b]) => tot(all.slice(a, b)))) + 90;
  if (bg) at(540, two ? 1160 : 1161, .9 + .1 * pop(t, n.t), 0, () => rr(-W / 2, two ? -112 : -70, W, two ? 226 : 140, 46, bg));
  rows.forEach(([a, b], r) => { let x = 540 - tot(all.slice(a, b)) / 2; for (let j = a; j < b; j++) { const k = first ? 1 : .55 + .45 * pop(t, n.ts[j]); if (first || t >= n.ts[j]) { font(z); at(x + all[j] / 2, top + r * 100, k, 0, () => type(n.ws[j], 0, 0, z, HOT.test(n.ws[j]) ? hot : fg)); } x += all[j] + sp; } });
}
const NOTE = [[0, "Not affiliated with OpenCode or Google"], [T.msg, "Official app screens, sped up"], [T.a1, "Official screens. Needs Android 14+ or iOS 26+"], [T.a2, "Official screens. Same Google account on both"], [T.o1, "Official store screens. Works on Android and iPhone"], [T.wake, "And connected to the internet"], [T.cl, "Runs on Google's computers. Free plan has limits"], [T.cta, "Antigravity phone app: not in EU, UK, Switzerland"], [T.loop, "Not affiliated with OpenCode or Google"]];
function note(t) { const s = NOTE.findLast(x => t >= x[0])[1]; font(32, 0); const W = c.measureText(s).width + 44; rr(540 - W / 2, 1300, W, 54, 27, "rgba(15,43,46,.88)"); type(s, 540, 1338, 32, WHITE, "center", 0); }
async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const cut = CUTS.findLast(x => t >= x), z = cut === undefined ? 1 : 1 + .06 * Math.exp(-10 * (t - cut));   // every cut lands with a small push
  c.save(); c.translate(540, 700); c.scale(z, z); c.translate(-540, -700); await scene(t); c.restore(); words(t); note(t);
}
window.renderAt = draw; window.cover = () => { CH[0].ws = ["Now", "on", "your", "phone!"]; return draw(0); };   // cover needs text that reads alone
await Promise.all(["800 90px Bric", "600 30px Bric6", "700 62px Mono"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
