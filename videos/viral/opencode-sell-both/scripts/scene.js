// OpenCode, the answer: the problem first, then the product. The progress bar is carried through the whole video. Pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const CREAM = "#fff0d9", INK = "#0f2b2e", PINE = "#1d4f4f", CORAL = "#ff5233", LIME = "#c9f24b", SKY = "#7fd0f7", WHITE = "#ffffff", SAND = "#f1d7b0", GOLD = "#ffb62e", GREY = "#8aa3a1";
const tl = await (await fetch("/timeline.json")).json();
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(x => x.t)])), E = Object.fromEntries(tl.lines.map(l => [l.id, l.end])), END = tl.duration;
const w = (id, n) => S[id][n], env = await (await fetch("/env.json")).json(), amp = t => env[clamp(Math.round(t * 16000 / 266), 0, env.length - 1)] || 0;
const pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, [wordmark, github] = await Promise.all(["/media/wordmark.png", "/media/github.png"].map(pic));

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

// ---------- cuts, all on spoken words
const T = { zero: w("hook", 4) - .2, prob: w("prob", 0) - .1, one: w("prob", 2) - .05, note: w("prob", 8) - .05, name: w("name", 0) - .12, logo: w("name", 6) - .06, what: w("what", 0) - .1, code: w("what", 4) - .05, free: w("what", 10) - .06, open: w("what", 12) - .06,
  git: w("git", 0) - .1, stars: w("git", 4) - .06, best: w("best", 0) - .12, fly: w("best", 3) + .1, pocket: w("best", 8) - .12, link: w("link", 0) - .1, scan: w("link", 3) - .05, linked: w("link", 10) - .05, allow: w("allow", 0) - .1, tap: w("allow", 6) + .02,
  call: w("call", 0) - .1, ring: w("call", 4) - .08, ai: w("ai", 0) - .3, yes: w("yes", 0) - .08, done: w("done", 0) - .1, risk: w("risk", 0) - .12, code2: w("risk", 6) - .08, dies: w("risk", 11) - .04, catch: w("catch", 0) - .1, sleep: w("catch", 6) + .35, cta: w("cta", 0) - .1, key: w("cta", 1) - .05, dm: w("cta", 3) - .06, send: w("send", 0) - .1, wait: w("send", 5) - .05, loop: END - .3 };
const CUTS = [T.prob, T.name, T.what, T.git, T.best, T.link, T.allow, T.call, T.ring, T.ai, T.yes, T.done, T.risk, T.code2, T.catch, T.cta, T.send, T.loop];

// ---------- shared objects
function bar(x, y, W, p, o = {}) {                          // the hero: "Your website 0%"
  const { col = LIME, back = INK, txt = WHITE, label = "Your AI's work", shake = 0 } = o;
  at(x + shake, y, 1, 0, () => { rr(-W / 2, -62, W, 124, 62, back); if (p > 0) clip(-W / 2 + 14, -48, W - 28, 96, 48, () => { rr(-W / 2 + 14, -48, (W - 28) * p, 96, 48, col); });
    if (label) type(label, -W / 2 + 48, 17, 50, p > .45 ? INK : txt, "left"); type(`${Math.round(p * 100)}%`, W / 2 - 44, 21, 62, p > .93 ? INK : txt, "right"); });
}
const parts = 9;                                            // how many pieces the website is made of
function site(W, H, p, dark = 1, t = 0, from = 0) {         // drawn from its top left corner
  const bg = dark ? "#0b2022" : "#fffaf1", fg = dark ? WHITE : INK, mut = dark ? "#2c5555" : "#e8dcc6";
  c.fillStyle = bg; c.fillRect(0, 0, W, H); const u = W / 760, n = p * parts;
  const part = (i, x, y, ww, hh, fn) => { const k = clamp(n - i); if (k <= 0) return; const e = 1 - (1 - k) ** 3, a = i * 2.4; c.save(); c.translate((x + ww / 2) * u + Math.cos(a) * from * (1 - e), (y + hh / 2) * u + Math.sin(a) * from * (1 - e) + 60 * u * (1 - e)); c.scale(u * (.5 + .5 * e), u * (.5 + .5 * e)); c.rotate((1 - e) * .7 * (i % 2 ? 1 : -1)); c.translate(-ww / 2, -hh / 2); fn(ww, hh); c.restore(); };
  part(0, 0, 0, 760, 66, (a, b) => { rr(0, 0, a, b, 0, dark ? "#153a3b" : SAND); dot(44, 33, 15, CORAL); });
  part(1, 440, 22, 280, 22, (a, b) => { for (let i = 0; i < 3; i++) rr(i * 98, 0, 76, b, 11, i ? mut : LIME); });
  part(2, 40, 112, 400, 70, () => type("Hi, I'm Asha", 0, 58, 72, fg, "left"));
  part(3, 40, 204, 350, 56, () => { rr(0, 0, 350, 20, 10, mut); rr(0, 36, 260, 20, 10, mut); });
  part(4, 40, 284, 210, 66, (a, b) => { rr(0, 0, a, b, 33, LIME); type("My work", a / 2, 45, 36, INK); });
  part(5, 480, 98, 236, 252, () => { dot(118, 126, 122, CORAL); clip(-4, 4, 244, 244, 122, () => { dot(118, 250, 98, SKY); rr(52, 46, 132, 150, 60, "#3a2118"); dot(118, 116, 55, "#c98a5c"); rr(62, 48, 112, 40, 20, "#3a2118"); }); });
  for (let i = 0; i < 3; i++) part(6 + i, 40 + i * 232, 384, 216, 120, (a, b) => { rr(0, 0, a, b, 22, [GOLD, SKY, "#ff9e86"][i]); rr(18, 80, 110, 18, 9, "rgba(15,43,46,.45)"); });
}
function laptop(x, y, s, r, scr, o = {}) {                  // screen is 760 x 500, drawn from its top left corner
  const { lid = 1, body = PINE } = o;
  at(x, y, s, r, () => {
    if (lid > .02) { c.save(); c.translate(0, 262); c.scale(1, lid); c.translate(0, -262); rr(-412, -292, 824, 560, 40, body); clip(-380, -262, 760, 500, 18, () => { c.translate(-380, -262); scr(); }); c.restore(); }
    c.beginPath(); c.roundRect(-520, 262, 1040, 52, [8, 8, 40, 40]); c.fillStyle = "#cfe0dc"; c.fill(); rr(-90, 262, 180, 18, 9, "#9fbab5"); });
}
function phone(x, y, s, r, scr) { at(x, y, s, r, () => { rr(-262, -470, 524, 940, 84, INK); clip(-238, -446, 476, 892, 64, scr); rr(-66, -424, 132, 34, 17, "#000"); }); }
const moon = (x, y, r, f, bg) => { dot(x, y, r, f); dot(x + r * .45, y - r * .28, r * .86, bg); };
const sun = (x, y, r, f, t) => { at(x, y, 1, t * .7, () => { for (let i = 0; i < 10; i++) { c.rotate(Math.PI / 5); rr(-r * .11, -r * 1.75, r * .22, r * .46, r * .11, f); } dot(0, 0, r, f); }); };
function plate(x, y, s, eaten, t) {                         // a pizza from above; slices go one by one
  at(x, y, s, 0, () => { dot(0, 12, 300, "rgba(15,43,46,.18)"); dot(0, 0, 300, WHITE); ring(0, 0, 236, "#e3e9e6", 10);
    for (let i = 0; i < 6; i++) { const g = clamp(eaten * 6 - i); if (g >= 1) continue; const a = i * Math.PI / 3 - Math.PI / 2, m = a + Math.PI / 6; c.save(); c.translate(Math.cos(m) * 300 * g * g, Math.sin(m) * 300 * g * g - 200 * g * g); c.globalAlpha *= 1 - g ** 3;
      const wedge = (r, f) => { c.beginPath(); c.moveTo(Math.cos(m) * 7, Math.sin(m) * 7); c.arc(0, 0, r, a + .035, a + Math.PI / 3 - .035); c.closePath(); c.fillStyle = f; c.fill(); }; wedge(222, "#d98032"); wedge(194, "#ffc845");
      for (const [q, d] of [[-.24, 140], [.2, 158], [0, 86]]) dot(Math.cos(m + q) * d, Math.sin(m + q) * d, 22, CORAL); c.restore(); } });
}
function clock(x, y, s, mins, face, hand, num) {            // one full turn of the hand is 60 minutes; the wedge is lost time
  at(x, y, s, 0, () => { dot(0, 16, 330, "rgba(15,43,46,.2)"); dot(0, 0, 330, INK); dot(0, 0, 296, face); const a = -Math.PI / 2, b = a + mins / 60 * Math.PI * 2;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 296, a, b); c.closePath(); c.fillStyle = hand; c.fill(); for (let i = 0; i < 12; i++) at(0, 0, 1, i * Math.PI / 6, () => rr(-7, -282, 14, i % 3 ? 26 : 46, 7, INK));
    line([[0, 0], [Math.cos(b) * 262, Math.sin(b) * 262]], INK, 20); dot(0, 0, 168, INK); type(Math.round(mins), 0, 42, 190, WHITE); type("MIN", 0, 104, 52, num); });
}
const thumb = (x, y, s) => at(x, y, s, -.32, () => { rr(-66, -40, 132, 700, 66, "#b8744a"); rr(-42, -22, 84, 74, 38, "#f0c3a2"); });
const bolt = (x, y, s, f) => at(x, y, s, 0, () => { c.beginPath(); [[14, -60], [-34, 10], [-4, 10], [-14, 60], [34, -12], [4, -12]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); c.fillStyle = f; c.fill(); });

// ---------- scenes
function hook(t) {
  const m = lerp(17, 45, clamp(t / (w("hook", 1) + .25)) ** .8), z = t > T.zero, h = hit(t, T.zero, 6);
  fill(CREAM); spots("#ffe5bf", t); wipe(540, 960, ease(t, T.zero, .3), CORAL);
  clock(540 + 18 * h * Math.sin(t * 90), 590, 1 + .06 * hit(t, w("hook", 1) + .25), m, z ? "#ffd9cf" : WHITE, z ? "#ffb3a2" : "#ffc4b5", GOLD);
  bar(540, 1010, 900, 0, { shake: 30 * h * Math.sin(t * 100) });
  if (t > w("hook", 7) - .05) at(735, 915, pop(t, w("hook", 7) - .05), -.09, () => { rr(-225, -62, 450, 124, 24, WHITE); type("NOTHING", 0, 34, 98, CORAL); });
}
const cells = Array.from({ length: 289 }, (_, i) => { const x = i % 17, y = i / 17 | 0; for (const [a, b] of [[3, 3], [13, 3], [3, 13]]) { const d = Math.max(Math.abs(x - a), Math.abs(y - b)); if (d < 5) return d === 3 || d < 2 ? 1 : 0; } const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h) > .5 ? 1 : 0; }); // made-up pattern, never a pairing code
const qr = (z, blow = 0) => { rr(-z / 2 - 26, -z / 2 - 26, z + 52, z + 52, 36, WHITE); const q = z / 17; cells.forEach((v, i) => { if (!v) return; const x = i % 17 - 8.5, y = (i / 17 | 0) - 8.5; c.fillStyle = INK; c.fillRect(x * q * (1 + blow * 2.6), y * q * (1 + blow * 2.6) + blow * blow * 260 * (1 + (i % 5) / 3), q * 1.03 * (1 - blow * .7), q * 1.03 * (1 - blow * .7)); }); };
const burst = (x, y, t, a, n = 46) => { const u = t - a; if (u > 0 && u < 2) for (let i = 0; i < n; i++) { const g = i * 2.4, v = 520 + i % 9 * 100; at(x + Math.cos(g) * v * u, y + Math.sin(g) * v * u + 760 * u * u, 1, g + u * 8, () => i % 3 ? rr(-13, -20, 26, 40, 6, [CORAL, GOLD, SKY, LIME][i % 4]) : dot(0, 0, 15, [CORAL, GOLD, SKY, LIME][i % 4])); } };
const rays = (t, f, y = 640) => { c.save(); c.translate(540, y); c.rotate(t * .18); c.fillStyle = f; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-190, -1900); c.lineTo(190, -1900); c.closePath(); c.fill(); } c.restore(); };
const sticker = (x, y, k, r, s, bg, fg, z = 84) => at(x, y, k, r, () => { font(z); const W = c.measureText(s).width + 76; rr(-W / 2, -z * .78, W, z * 1.56, z * .78, bg); type(s, 0, z * .34, z, fg); });
const cloth = () => { fill(GOLD); c.fillStyle = "#ffc658"; for (let i = -1; i < 5; i++) for (let j = -1; j < 9; j++) if ((i + j) & 1) c.fillRect(i * 270, j * 270 - 100, 270, 270); };
const card = (img, v, x, y, W, k, r) => { const H = W * v[3] / v[2]; at(x, y, k, r, () => { rr(-W / 2 - 22, -H / 2 - 22, W + 44, H + 44, 70, INK); clip(-W / 2, -H / 2, W, H, 50, () => c.drawImage(img, ...v, -W / 2, -H / 2, W, H)); }); };

function prob(t) {
  fill(INK); spots("#143639", t); const q = pop(t, T.one);
  laptop(540, 690, .98, 0, () => { c.fillStyle = "#fffaf1"; c.fillRect(0, 0, 760, 500); at(380, 250, .55 + .45 * q + .03 * Math.sin(t * 9), Math.sin(t * 7) * .04, () => type("?", 0, 165, 470, CORAL)); });
  if (t > T.note) at(560, 670, lerp(2.3, 1, ease(t, T.note, .16)), -.07, () => { rr(-250, -150, 500, 300, 14, "#fff08a"); type("OUT FOR", 0, -22, 96); type("LUNCH", 0, 88, 124, CORAL); });
  bar(540, 1065, 860, 0, { back: PINE });
}
async function name(t) {                                    // the product arrives: its own terminal, then its real logo
  const L = t > T.logo; fill(LIME); rays(t, "#d6f771"); const k = pop(t, T.name), img = await frame("terminal-portrait", Math.round(lerp(3, 34, clamp((t - T.name) / (T.what - T.name)))));
  const g = ease(t, T.logo, .22); if (g < 1) card(img, [0, 660, 1080, 420], 540, 640, 900, k * (1 - g * .3), -.02); if (!L) return;
  const u = t - T.logo; if (u < .8) ring(540, 620, 1300 * u, WHITE, 90 * (1 - u / .8));
  at(540, 620, lerp(1.9, 1, ease(t, T.logo, .18)), 0, () => { rr(-490, -190, 980, 380, 80, WHITE); c.drawImage(wordmark, -410, -74 + 0, 820, 820 * wordmark.height / wordmark.width); });
  sticker(540, 920, pop(t, T.logo + .28), -.03, "Open source coding agent", INK, LIME, 64);
}
async function what(t) {                                    // it writes and tests code, on this laptop
  fill(SKY); spots("#96dafa", t); const k = pop(t, T.what), b = t > T.code, img = await frame("terminal-portrait", Math.round(b ? lerp(112, 181, clamp((t - T.code) / (T.git - T.code))) : lerp(20, 54, clamp((t - T.what) / (T.code - T.what)))));
  laptop(540, 670, lerp(.8, .98, k), 0, () => c.drawImage(img, 0, b ? 30 : 400, 1080, 710, 0, 0, 760, 500));
  sticker(290, 345, pop(t, T.free), -.09, "FREE", CORAL, WHITE, 118); sticker(730, 1035, pop(t, T.open), .05, "OPEN SOURCE", INK, LIME, 88);
}
function git(t) {                                           // the real page, then the star count
  fill(PINE); spots("#256060", t); const k = pop(t, T.git), z = ease(t, T.stars - .15, .4), W = 900, H = 760, sc = lerp(W / 960, 2.05, z);
  at(540, 660 + 500 * (1 - k), k, lerp(-.02, 0, z), () => { rr(-W / 2 - 20, -H / 2 - 20, W + 40, H + 40, 64, INK); clip(-W / 2, -H / 2, W, H, 46, () => { c.fillStyle = WHITE; c.fillRect(-W / 2, -H / 2, W, H); const y = lerp(lerp(0, 330, ease(t, T.git + .35, .9)), 1057, z); c.save(); c.translate(-W / 2 - lerp(0, 8, z) * sc, z > 0 ? lerp(-H / 2, 130, z) : -H / 2); c.scale(sc, sc); c.translate(0, -y); if (z > .5) rr(20, 1057 - 34, 232, 68, 20, "#d9ff5c"); c.globalCompositeOperation = "multiply"; c.drawImage(github, 0, 0); c.restore(); }); });
  if (z > 0) { const n = Math.round(237 * ease(t, T.stars, .9)); at(540, 500, pop(t, T.stars), -.04, () => { rr(-400, -140, 800, 280, 70, LIME); at(-275, 0, 1, (t - T.stars) * 1.2, () => { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 38 : 88, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = CORAL; c.fill(); }); type(`${n},000+`, 85, 60, 158); }); }
}
function best(t) {                                          // the laptop's screen jumps into a phone, and the phone goes in a pocket
  fill(CORAL); spots("#ff6a4e", t); const f = ease(t, T.fly, .4), d = ease(t, T.pocket, .3), k = pop(t, T.best), y = lerp(620, 800, d);
  if (f > 0) phone(540, y + 900 * (1 - ease(t, T.fly - .1, .3)), .8, .04 * Math.sin(t * 6), () => { c.fillStyle = INK; c.fillRect(-238, -446, 476, 892); c.save(); c.filter = "invert(1)"; c.drawImage(wordmark, -200, -60, 400, 72); c.restore(); rr(-120, 80, 240, 90, 45, LIME); type("Ready", 0, 142, 58); });
  if (f < 1) { c.globalAlpha = 1 - f * .6; laptop(540, lerp(650, 600, f), k * lerp(.95, .3, f), f * .5, () => { c.fillStyle = INK; c.fillRect(0, 0, 760, 500); c.save(); c.filter = "invert(1)"; c.drawImage(wordmark, 100, 200, 560, 100); c.restore(); }); c.globalAlpha = 1; }
  const p = ease(t, w("best", 5) - .1, .3); if (p > 0) at(540, 1330 + 700 * (1 - p), 1, 0, () => { c.fillStyle = "#24508a"; c.fillRect(-900, -330 + 0, 1800, 1500); c.beginPath(); c.moveTo(-330, -400); c.lineTo(330, -400); c.lineTo(330, 60); c.lineTo(0, 190); c.lineTo(-330, 60); c.closePath(); c.fillStyle = "#2f66ad"; c.fill(); c.setLineDash([30, 20]); line([[-300, -350], [300, -350]], GOLD, 9); line([[-300, -330], [-300, 44], [0, 160], [300, 44], [300, -330]], GOLD, 9); c.setLineDash([]); });
}
function link(t) {
  fill(CREAM); spots("#ffe5bf", t); const s = "opencode pair --remote", n = Math.ceil(s.length * clamp((t - T.link - .08) / .75)), q = pop(t, T.scan), ok = t > T.linked;
  at(540, 440, pop(t, T.link), 0, () => { rr(-475, -130, 950, 250, 50, INK); for (let i = 0; i < 3; i++) dot(-415 + i * 44, -78, 13, [CORAL, GOLD, LIME][i]); c.font = "700 57px Mono"; c.letterSpacing = "0px"; c.textAlign = "left"; c.fillStyle = LIME; c.fillText("$ " + s.slice(0, n), -430, 52); });
  at(540, 830, q, .02, () => qr(330)); const g = ease(t, T.scan + .15, .3); if (g > 0) { const z = lerp(400, 232, g); for (const [X, Y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) line([[540 + X * z, 830 + Y * (z - 90)], [540 + X * z, 830 + Y * z], [540 + X * (z - 90), 830 + Y * z]], ok ? "#2fae6b" : CORAL, 22); if (!ok) { const y = 830 + 190 * Math.sin((t - T.scan) * 7); line([[340, y], [740, y]], CORAL, 12); } }
  if (ok) at(540, 830, pop(t, T.linked), 0, () => { dot(0, 0, 150, LIME); line([[-66, 4], [-18, 54], [72, -50]], INK, 34); });
}
async function allow(t) {                                   // official approval screen; the thumb is drawn
  fill(SKY); spots("#96dafa", t); const k = pop(t, T.allow), u = t - T.tap, img = await frame("mobile-2", Math.round(lerp(22, 50, clamp((t - T.allow) / (T.call - T.allow)))));
  card(img, [0, 0, 1600, 1000], 540, 660 + 500 * (1 - k), 960, k, 0); sticker(300, 335, pop(t, w("allow", 2) - .06), -.06, "It asks", CORAL, WHITE, 84);
  const x = 295, y = 878; if (u > 0) { c.globalAlpha = clamp(1.6 - u * 2); ring(x, y, 60 + 700 * u, LIME, 40); c.globalAlpha = 1; at(x, y, pop(t, T.tap), 0, () => { rr(-190, -62, 380, 124, 50, LIME); type("Allowed", 0, 28, 82); }); }
  const a = ease(t, w("allow", 4) - .1, T.tap - w("allow", 4) + .1), o = ease(t, T.tap + .22, .3); if (a > 0 && o < 1) thumb(lerp(900, x + 40, a) + 700 * o, lerp(1500, y + 34, a) + 600 * o, .95);
}
function slice(x, y, s, r) { at(x, y, s, r, () => { c.beginPath(); c.moveTo(0, 330); c.lineTo(-210, -170); c.lineTo(210, -170); c.closePath(); c.fillStyle = "#ffc845"; c.fill(); rr(-245, -250, 490, 110, 55, "#d98032"); for (const [a, b] of [[-90, -70], [80, -50], [0, 90]]) dot(a, b, 46, CORAL); for (const [a, l] of [[-120, 90], [-60, 190], [70, 130]]) rr(a - 15, 60 + Math.abs(a) * -.4, 30, l + 24 * Math.sin(x + a), 15, "#ffc845"); }); }
function call(t) {
  cloth(); const r = t > T.ring;
  if (!r) { const k = pop(t, T.call), b = Math.sin(t * 9) * .03; slice(540, 640, 1.18 * k, b); for (const e of [-1, 1]) at(540 + e * 330 * k, 520, 1, e * .55 + b, () => { rr(-75, -60, 150, 900, 75, "#b8744a"); rr(-48, -38, 96, 84, 42, "#f0c3a2"); dot(e * -20, 60, 24, "#ffc845"); dot(e * 22, 130, 17, CORAL); }); return; }
  slice(170, 430, .62, .3 + .03 * Math.sin(t * 8)); slice(930, 1000, .5, -.4); const k = pop(t, T.ring), u = t - w("call", 5), p = u > 0;
  for (let i = 0; i < 3; i++) { const v = (t * 1.3 + i / 3) % 1; c.globalAlpha = (1 - v) * (p ? 1 : .4); ring(560, 780, 130 + 420 * v, INK, 20); } c.globalAlpha = 1;
  phone(560, 660 + 900 * (1 - k), .84, .03 + .02 * Math.sin(t * 40) * (p ? 1 : 0), () => { c.fillStyle = PINE; c.fillRect(-238, -446, 476, 892); type("OpenCode", 0, -240, 92, WHITE); type(p ? "Calling..." : "Your laptop", 0, -165, 48, LIME, "center", 0); at(0, 150, p ? 1 - .16 * Math.exp(-9 * u) : 1 + .05 * Math.sin(t * 16), 0, () => { dot(0, 0, 135, LIME); c.beginPath(); c.arc(0, 62 * .82, 82, Math.PI * 1.2, Math.PI * 1.8); c.strokeStyle = INK; c.lineWidth = 28; c.lineCap = "butt"; c.stroke(); for (const e of [-1, 1]) at(e * 64, 5, .82, e * .55, () => rr(-28, -26, 56, 62, 14, INK)); }); });
}
async function talk(t) {                                    // the official call screen, with whoever is speaking shown big
  const you = t >= T.yes, a = amp(t); fill(you ? LIME : CORAL); rays(t, you ? "#d6f771" : "#ff6446"); const s = you ? T.yes : T.ai, k = you ? 1 : pop(t, T.ai), img = await frame("mobile-portrait", 90);
  card(img, you ? [70, 600, 950, 230] : [70, 600, 950, 140], 540, you ? 640 : 620, 960, k, 0); sticker(you ? 850 : 270, 420, pop(t, s + .06), you ? .06 : -.06, you ? "YOU" : "YOUR AI", INK, you ? LIME : WHITE, 84);
  for (let i = 0; i < 17; i++) { const h = 18 + 210 * a * Math.abs(Math.sin(i * 1.7 + t * 13)); rr(540 + (i - 8) * 50 - 14, 930 - h / 2, 28, h, 14, you ? INK : WHITE); }
}
async function done(t) {
  fill(INK); spots("#143639", t); const g = c.createRadialGradient(540, 640, 0, 540, 640, 820); g.addColorStop(0, "rgba(201,242,75,.45)"); g.addColorStop(1, "rgba(201,242,75,0)"); c.fillStyle = g; c.fillRect(-300, -300, 1700, 2600);
  const k = pop(t, T.done), p = ease(t, T.done, .9), img = await frame("mobile-2", Math.round(lerp(59, 74, clamp((t - T.done) / (T.risk - T.done))))); card(img, [0, 0, 1600, 1000], 540, 620, 920, k, 0); bar(540, 1030, 900, p, { back: PINE });
  if (t > T.done + .75) at(910, 340, pop(t, T.done + .75), .1, () => { dot(0, 0, 104, LIME); line([[-46, 4], [-12, 40], [52, -36]], INK, 28); }); burst(540, 620, t, T.done + .75);
}
function risk(t) {
  if (t < T.code2) {                                        // the stranger
    fill("#7d1420"); spots("#8f1d2a", t); const k = ease(t, T.risk, .35), x = Math.sin(t * 3.4) * 26; at(540, 720 + 500 * (1 - k), 1.12, 0, () => { rr(-300, 190, 600, 900, 220, "#1b1216"); dot(0, 0, 235, "#1b1216"); rr(-190, -70, 380, 130, 65, "#e6b48c"); for (const e of [-1, 1]) { dot(e * 88, -5, 50, WHITE); dot(e * 88 + x, -5, 24, INK); } }); return;
  }
  const d = t > T.dies, u = clamp((t - T.dies) / .55), secs = Math.max(0, Math.round(lerp(300, 0, clamp((t - T.code2) / (T.dies - T.code2 + .02))))); fill(CREAM); spots("#ffe5bf", t);
  at(540, 640, pop(t, T.code2), 0, () => { qr(400, u); ring(0, 0, 0, INK, 1); }); if (!d) { const f = secs / 300; c.beginPath(); c.arc(540, 640, 350, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * f); c.strokeStyle = CORAL; c.lineWidth = 34; c.lineCap = "round"; c.stroke(); }
  sticker(540, 1010, pop(t, T.code2 + .1), 0, d ? "0:00" : `${secs / 60 | 0}:${String(secs % 60).padStart(2, "0")}`, d ? CORAL : INK, WHITE, 88); if (d) at(540, 640, lerp(2.2, 1, ease(t, T.dies, .16)), -.1, () => { rr(-350, -110, 700, 220, 44, CORAL); type("EXPIRED", 0, 58, 168, WHITE); }); else sticker(790, 340, pop(t, w("risk", 9) - .05), .08, "1 use", LIME, INK, 88);
}
async function awake(t) {
  const s = t > T.sleep, k = ease(t, T.sleep, .2), p = lerp(.3, .62, clamp((t - T.catch) / (T.sleep - T.catch))), img = await frame("terminal-portrait", Math.round(lerp(112, 160, clamp((t - T.catch) / 2.4)))); fill(GOLD); spots("#ffc658", t); if (s) { c.globalAlpha = k; fill("#9db3b0"); c.globalAlpha = 1; }
  laptop(540, 670, .96, 0, () => c.drawImage(img, 0, 30, 1080, 710, 0, 0, 760, 500), { lid: 1 - .93 * k }); if (!s) at(870, 380, pop(t, w("catch", 3) - .05), 0, () => { dot(0, 0, 100, INK); bolt(0, 0, 1.15, LIME); }); else for (let i = 0; i < 3; i++) { const u = ((t - T.sleep) * .9 + i / 3) % 1; c.globalAlpha = (1 - u) * k; type("z", 600 + i * 50 + 90 * u, 810 - 330 * u, 110 + 100 * u, INK); } c.globalAlpha = 1;
  bar(540, 1050, 900, p, { col: s ? GREY : LIME });
}
function cta(t) {
  fill(LIME); spots("#d6f771", t); const g = ease(t, T.dm, .3), n = Math.ceil(6 * clamp((t - T.key) / .38)), f = t > w("cta", 1) + .42;
  at(540, lerp(660, 440, g), lerp(1, .84, g), 0, () => { type("Comment", 0, -150, 130); rr(-470, -100, 940, 230, 115, WHITE); type("POCKET".slice(0, n), -395, 72, 168, INK, "left"); at(345, 15, f ? 1 + .25 * hit(t, w("cta", 1) + .42) : .9, 0, () => { dot(0, 0, 86, f ? CORAL : GREY); line([[0, 38], [0, -36]], WHITE, 20); line([[-32, -6], [0, -38], [32, -6]], WHITE, 20); }); });
  [["GitHub link", 7], ["Setup + safety steps", 11]].forEach(([s, i], j) => at(540, 740 + j * 190, pop(t, w("cta", i) - .06), 0, () => { rr(-440, -80, 880, 160, 60, INK); dot(-350, 0, 48, CORAL); line([[-370, 0], [-355, 16], [-330, -16]], WHITE, 14); type(s, -270, 26, 74, j ? WHITE : LIME, "left"); }));
}
function send(t) {
  fill(SKY); spots("#96dafa", t); const o = ease(t, T.wait, .3), k = pop(t, w("send", 3) - .1);
  at(800, 740, k, 0, () => { rr(-190, 120, 380, 460, 150, CORAL); dot(0, 0, 150, "#c98a5c"); rr(-155, -160, 310, 130, 65, "#3a2118"); for (const e of [-1, 1]) dot(e * 52 - 12 * o, 6, 15, INK); line(o > .5 ? [[-40, 80], [-12, 62], [14, 78], [40, 60]] : [[-44, 58], [-16, 78], [16, 78], [44, 58]], INK, 13); });
  ["still 0%", "AI? hello?", "any minute..."].forEach((s, i) => at(320, 900 - i * 140, pop(t, T.wait + i * .14), 0, () => { font(72); const W = c.measureText(s).width + 80; rr(-W / 2, -58, W, 116, 58, i % 2 ? INK : WHITE); type(s, 0, 24, 72, i % 2 ? LIME : INK); }));
  bar(540, 365, 900 * pop(t, T.send), 0);
}
const lifted = { prob, what, done, awake };
async function scene(t) {
  const R = [[T.loop, () => hook(0)], [T.send, () => send(t)], [T.cta, () => cta(t)], [T.catch, () => awake(t), 1], [T.risk, () => risk(t), t >= T.code2], [T.done, () => done(t), 1], [T.ai, () => talk(t)], [T.call, () => call(t)], [T.allow, () => allow(t)], [T.link, () => link(t), 1], [T.best, () => best(t)], [T.git, () => git(t)], [T.what, () => what(t), 1], [T.name, () => name(t)], [T.prob, () => prob(t), 1], [-1, () => hook(t)]].find(x => t >= x[0]);
  if (R[2]) { c.save(); c.translate(540, 300); c.scale(.92, .92); c.translate(-540, -300); await R[1](); c.restore(); } else await R[1]();
}

// ---------- captions: [line, first word, text, look, spoken word of each token if not one to one]
const CH = [["hook", 0, "45 minutes gone.", "ink", [0, 2, 3]], ["hook", 4, "Your AI did nothing!", "red"], ["prob", 0, "It had 1 question,", "white"], ["prob", 4, "and you were at lunch.", "white"], ["name", 0, "So developers use this.", "ink"], ["name", 4, "It's called OpenCode.", "ink"], ["what", 0, "It's an AI that writes code,", "ink"], ["what", 6, "on your own laptop.", "ink"], ["what", 10, "Free, and open source.", "ink"],
  ["git", 0, "Look at its GitHub.", "white"], ["git", 4, "Over 200,000 stars.", "white", [4, 5, 8]], ["best", 0, "Now the fun part.", "red"], ["best", 4, "It fits in your pocket.", "plate"], ["link", 0, "Run 1 command,", "ink"], ["link", 3, "scan the code,", "ink"], ["link", 6, "and your phone is linked.", "ink"], ["allow", 0, "Now it asks,", "ink"], ["allow", 3, "and you just tap allow.", "ink"],
  ["call", 0, "Hands full of pizza?", "plate"], ["call", 4, "Just call it.", "plate"], ["ai", 0, "I want to change 1 file. Okay?", "ai"], ["yes", 0, "Yes. Allow it once.", "plate"], ["done", 0, "Done. All 15 tests pass.", "ai"], ["risk", 0, "But can a stranger get in?", "plate"], ["risk", 6, "The code works once,", "ink"], ["risk", 10, "and dies in 5 minutes.", "ink"],
  ["catch", 0, "One catch.", "ink"], ["catch", 2, "Your laptop must stay awake.", "ink"], ["cta", 0, "Comment POCKET,", "ink"], ["cta", 2, "and I'll send you the GitHub link", "ink"], ["cta", 9, "and the setup.", "ink"], ["send", 0, "Send this to a friend", "plate"], ["send", 5, "who codes with AI.", "plate"]]
  .map(([id, n, s, st, m]) => ({ st, ws: s.split(" "), ts: s.split(" ").map((_, j) => w(id, m ? m[j] : n + j) - .06), t: w(id, n) - .07 }));
const HOT = /^(45|nothing|1|question|lunch|developers|OpenCode|code|laptop|Free|open|GitHub|200,000|stars|fun|pocket|command|linked|asks|allow|pizza|call|file|Yes|once|Done|15|stranger|5|dies|catch|awake|POCKET|setup|friend|AI)\W*$/;
const LOOK = { ink: [INK, "#b8270c"], red: [WHITE, INK], white: [WHITE, LIME], plate: [WHITE, LIME, INK], ai: [INK, "#c62f12", WHITE] };
function words(t) {
  if (t >= T.ring && t >= E.call + .15 && t < w("ai", 0) - .07) return;
  const n = t >= T.loop ? CH[0] : CH[Math.max(0, CH.findLastIndex(x => t >= x.t))], first = n === CH[0], [fg, hot, bg] = LOOK[n.st];
  let z = 110, rows; font(z); const all = n.ws.map(x => c.measureText(x).width), sp = z * .24, tot = a => a.reduce((x, y) => x + y, 0) + sp * (a.length - 1);
  if (tot(all) <= (bg ? 880 : 930)) rows = [[0, n.ws.length]]; else { let best = 1e9; for (let k = 1; k < n.ws.length; k++) { const m = Math.max(tot(all.slice(0, k)), tot(all.slice(k))); if (m < best) best = m, rows = [[0, k], [k, n.ws.length]]; } }
  const two = rows.length > 1, top = two ? 1146 : 1196, W = Math.max(...rows.map(([a, b]) => tot(all.slice(a, b)))) + 90;
  if (bg) at(540, two ? 1160 : 1161, .9 + .1 * pop(t, n.t), 0, () => rr(-W / 2, two ? -112 : -70, W, two ? 226 : 140, 46, bg));
  rows.forEach(([a, b], r) => { let x = 540 - tot(all.slice(a, b)) / 2; for (let j = a; j < b; j++) { const k = first ? 1 : .55 + .45 * pop(t, n.ts[j]); if (first || t >= n.ts[j]) { font(z); at(x + all[j] / 2, top + r * 100, k, 0, () => type(n.ws[j], 0, 0, z, HOT.test(n.ws[j]) ? hot : fg)); } x += all[j] + sp; } });
}
const NOTE = [[0, "Acted story"], [T.name, "Official OpenCode clip"], [T.logo, "Not affiliated with OpenCode"], [T.what, "Official OpenCode clip"], [T.git, "github.com, 29 December 2026"], [T.best, "OpenCode Mobile, for iPhone and Android"], [T.link, "Example code. Install both apps first"], [T.allow, "Official clip. Asks if edits are set to ask"], [T.call, "Acted call"], [T.ai, "Official clip, our voices"], [T.done, "Official OpenCode clip"], [T.risk, "opencode.ai/mobile"], [T.catch, "Awake, online and plugged in"], [T.cta, "@thelinuxdev"], [T.loop, "Acted story"]];
function note(t) { const s = NOTE.findLast(x => t >= x[0])[1]; font(32, 0); const W = c.measureText(s).width + 44; rr(540 - W / 2, 1300, W, 54, 27, "rgba(15,43,46,.88)"); type(s, 540, 1338, 32, WHITE, "center", 0); }
async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const cut = CUTS.findLast(x => t >= x), z = cut === undefined ? 1 : 1 + .06 * Math.exp(-10 * (t - cut));   // every cut lands with a small push
  c.save(); c.translate(540, 700); c.scale(z, z); c.translate(-540, -700); await scene(t); c.restore(); words(t); note(t);
}
window.renderAt = draw; window.cover = () => draw(E.hook + .05);
await Promise.all(["800 90px Bric", "600 30px Bric6", "700 62px Mono"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
