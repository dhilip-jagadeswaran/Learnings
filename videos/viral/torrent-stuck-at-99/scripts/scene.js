// Why torrents get stuck at 99%: the missing piece, told with people. Pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const CREAM = "#fff0d9", INK = "#0f2b2e", PINE = "#1d4f4f", CORAL = "#ff5233", LIME = "#c9f24b", SKY = "#7fd0f7", WHITE = "#ffffff", SAND = "#f1d7b0", GOLD = "#ffb62e", GREY = "#8aa3a1";
const tl = await (await fetch("/timeline.json")).json();
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(x => x.t)])), E = Object.fromEntries(tl.lines.map(l => [l.id, l.end])), END = tl.duration;
const w = (id, n) => S[id][n], env = await (await fetch("/env.json")).json(), amp = t => env[clamp(Math.round(t * 16000 / 266), 0, env.length - 1)] || 0;
const pic = async u => { const i = new Image(); i.src = u; await i.decode(); return i; }, PAGE = await pic("/media/page.png");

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
const fill = f => { if (f === WHITE) { c.fillStyle = f; c.fillRect(-300, -300, 1700, 2600); return; } const g = c.createRadialGradient(540, 620, 60, 540, 620, 1150); g.addColorStop(0, f); g.addColorStop(.42, f + "a0"); g.addColorStop(1, f + "10"); c.fillStyle = "#12081f"; c.fillRect(-300, -300, 1700, 2600); c.globalAlpha *= .96; c.fillStyle = g; c.fillRect(-300, -300, 1700, 2600); c.globalAlpha = 1; };
const NODES = Array.from({ length: 30 }, (_, i) => [(i % 5) * 270 - 10 + 90 * Math.sin(i * 5.3), (i / 5 | 0) * 360 + 60 + 100 * Math.cos(i * 3.7), i]);
const net = t => { const q = NODES.map(([x, y, i]) => [x + 34 * Math.sin(t * .7 + i), y + 34 * Math.cos(t * .6 + i * 2)]); q.forEach((m, i) => { for (let j = i + 1; j < q.length; j++) { const n = q[j], d = Math.hypot(m[0] - n[0], m[1] - n[1]); if (d > 400) continue; line([m, n], `rgba(255,255,255,${.2 * (1 - d / 400) + .03})`, 4); const u = (t * .9 + i * .37 + j * .11) % 1; if ((i + j) % 3 === 0) dot(lerp(m[0], n[0], u), lerp(m[1], n[1], u), 7, "rgba(255,255,255,.6)"); } dot(...m, 9, "rgba(255,255,255,.32)"); }); };
const spots = (f, t) => net(t), rays = (t, f, y) => net(t);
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
const sticker = (x, y, k, r, s, bg, fg, z = 84) => at(x, y, k, r, () => { font(z); const W = c.measureText(s).width + 76; rr(-W / 2, -z * .78, W, z * 1.56, z * .78, bg); type(s, 0, z * .34, z, fg); });
const card = (img, v, x, y, W, k, r) => { const H = W * v[3] / v[2]; at(x, y, k, r, () => { rr(-W / 2 - 22, -H / 2 - 22, W + 44, H + 44, 70, INK); clip(-W / 2, -H / 2, W, H, 50, () => c.drawImage(img, ...v, -W / 2, -H / 2, W, H)); }); };
const ROW = [146, 4842, 470, 84];   // the .iso.torrent row in page.png
const VIO = "#5a45d6", VIO2 = "#6853e3", UB = "#e95420", RED = "#e3342f", NIGHT = "#141a3c", TEAL = "#0e8f86";
const cue = (id, n, d = 0) => w(id, n) + d, T = Object.fromEntries(tl.lines.map(l => [l.id, l.words[0].t - .12])); T.loop = END - .3;
const CUTS = [...tl.lines.slice(1).map(l => T[l.id]), cue("open", 8, -.05), cue("go", 11, -.05), cue("twist", 4), cue("fix", 6), T.loop];
const tick = (x, y, k, r = 60) => at(x, y, k, 0, () => { dot(0, 0, r, LIME); line([[-r * .42, r * .04], [-r * .1, r * .36], [r * .46, -r * .34]], INK, r * .26); });
const cross = (x, y, k, r = 60) => at(x, y, k, 0, () => { dot(0, 0, r, RED); for (const e of [-1, 1]) line([[-r * .38, -r * .38 * e], [r * .38, r * .38 * e]], WHITE, r * .26); });
// the Ubuntu file is one picture made of 25 tiles; every "piece" in the video is one of them
const N = 5, Q = 100, pal = ["#e95420", "#f0683a", "#d94a18", "#f47b4f"];
const tile = (i, x, y, s = 1, r = 0, dead) => at(x, y, s, r, () => { const a = i % N, b = i / N | 0; clip(-48, -48, 96, 96, 14, () => { c.fillStyle = dead ? "#7b3fb5" : pal[(a * 3 + b * 5) % 4]; c.fillRect(-50, -50, 100, 100); if (!dead) { c.translate(-(a - 2) * Q, -(b - 2) * Q); dot(0, -90, 118, "#ffffff"); dot(0, -90, 62, UB); type("Ubuntu", 0, 136, 104, WHITE); } else { type("?!", 0, 26, 74, WHITE); } }); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.roundRect(-48, -48, 96, 96, 14); c.stroke(); });
const spot = i => [(i % N - 2) * Q, ((i / N | 0) - 2) * Q];
const grid = (x, y, s, has, r = 0, bg = INK) => at(x, y, s, r, () => { rr(-272, -272, 544, 544, 44, bg); for (let i = 0; i < 25; i++) { const [a, b] = spot(i), k = has(i); rr(a - 48, b - 48, 96, 96, 14, "rgba(255,255,255,.09)"); if (k > 0) tile(i, a, b, k); } });
const order = [12, 7, 17, 11, 13, 6, 18, 8, 16, 2, 22, 10, 14, 1, 23, 3, 21, 5, 19, 9, 15, 0, 20, 4, 24], rank = order.reduce((o, v, i) => (o[v] = i, o), []);   // tile 24 always comes last
const bar99 = (x, y, W, p, col, t, shake = 0) => at(x + shake, y, 1, 0, () => { rr(-W / 2, -58, W, 116, 58, INK); clip(-W / 2 + 14, -44, W - 28, 88, 44, () => { rr(-W / 2 + 14, -44, (W - 28) * p, 88, 0, col); c.globalAlpha = .25; for (let i = -2; i < 14; i++) line([[-W / 2 + i * 90 + t * 60 % 90, 50], [-W / 2 + 50 + i * 90 + t * 60 % 90, -50]], WHITE, 18); c.globalAlpha = 1; }); type(`${Math.floor(p * 100)}%`, 0, 27, 78, p >= 1 ? INK : WHITE); });
// people: skin, hair colour, hair style, shirt
const PEOPLE = [["#c98a5c", "#2a1a12", 0, "#ffb62e"], ["#f3c9a5", "#d9742b", 1, "#1ba39c"], ["#8a5a3a", "#17100c", 2, "#ff5233"], ["#e8b48a", "#5b3a22", 4, "#7fd0f7"], ["#a9714a", "#111", 1, "#f062a6"], ["#f7d9bd", "#f1c84b", 0, "#5a45d6"], ["#6b432b", "#0d0907", 5, "#c9f24b"], ["#d79b6e", "#3a2118", 3, "#e3342f"], ["#f0c39b", "#8c8c96", 4, "#2b8a3e"], ["#b87b50", "#1d120c", 2, "#ff8bd0"]];
const YOU = ["#c98a5c", "#1d120c", 6, "#ff5a1f"];
function guy(x, y, s, who, o = {}) {
  const [skin, , st, col] = who, { mood = "ok", t = 0, up = 0, hold = -1, look = 0, grey = 0, dead } = o, b = 8 * Math.sin(t * 6 + x), blink = Math.sin(t * 1.7 + x * .3) > .985, bad = skin === "#9ad17c";
  const kind = bad ? "crt" : ["pc", "laptop", "crt", "phone", "crt", "pc", "laptop"][st], face = bad ? "#7dff6a" : grey ? "#8b93a8" : "#eafcff", lit = grey ? "#1a1d29" : bad ? "#0c2412" : "#14182b";
  const [W, H] = kind === "phone" ? [210, 330] : kind === "laptop" ? [330, 236] : kind === "crt" ? [312, 270] : [330, 226];
  at(x, y + b, s, .03 * Math.sin(t * 5 + x), () => { if (grey) c.filter = "grayscale(1) brightness(.7)";
    for (const e of [-1, 1]) { const u = e === 1 ? up : up * .15, sx = e * (W / 2 - 6), hx = e * (W / 2 + lerp(34, 46, u)), hy = lerp(120, -130, u); line([[sx, 40], [e * (W / 2 + 40), lerp(90, 0, u)], [hx, hy]], INK, 34); line([[sx, 40], [e * (W / 2 + 40), lerp(90, 0, u)], [hx, hy]], col, 22); dot(hx, hy, 30, INK); dot(hx, hy, 24, WHITE); if (e === 1 && hold >= 0) tile(hold, hx, hy - 66, .95, .12 * Math.sin(t * 7), dead); }
    if (kind === "pc") { rr(-34, 90, 68, 70, 8, "#aab3c5"); rr(-116, 148, 232, 36, 18, "#cfd6e4"); } if (kind === "laptop") { c.beginPath(); c.moveTo(-160, 110); c.lineTo(160, 110); c.lineTo(212, 178); c.lineTo(-212, 178); c.closePath(); c.fillStyle = "#cfd6e4"; c.fill(); rr(-216, 166, 432, 24, 12, "#98a2b8"); for (let i = 0; i < 3; i++) rr(-128 - i * 11, 121 + i * 14, 256 + i * 22, 8, 4, "#7d879e"); } if (kind === "crt") { rr(-90, 124, 180, 40, 8, "#aab3c5"); rr(-140, 154, 280, 32, 16, "#cfd6e4"); if (bad) for (const e of [-1, 1]) { c.beginPath(); c.moveTo(e * 130, -130); c.lineTo(e * 150, -215); c.lineTo(e * 60, -136); c.closePath(); c.fillStyle = RED; c.fill(); } else { line([[0, -140], [-58, -205]], "#cfd6e4", 9); line([[0, -140], [58, -205]], "#cfd6e4", 9); dot(-58, -205, 14, col); dot(58, -205, 14, col); } }
    const cy = kind === "phone" ? 10 : -14; c.save(); c.shadowColor = grey ? "transparent" : col; c.shadowBlur = 46; rr(-W / 2, cy - H / 2, W, H, kind === "crt" ? 56 : 34, col); c.restore(); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.roundRect(-W / 2, cy - H / 2, W, H, kind === "crt" ? 56 : 34); c.stroke();
    const m = kind === "phone" ? 18 : 22; rr(-W / 2 + m, cy - H / 2 + m, W - 2 * m, H - 2 * m, kind === "crt" ? 44 : 18, lit); c.globalAlpha *= .1; line([[-W / 2 + 60, cy + H / 2 - 40], [-W / 2 + 130, cy - H / 2 + 40]], WHITE, 26); c.globalAlpha = 1;
    if (st === 6) { c.beginPath(); c.arc(0, cy - 40, 186, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = WHITE; c.lineWidth = 20; c.stroke(); for (const e of [-1, 1]) rr(e * 178 - 26, cy - 60, 52, 110, 24, WHITE); }
    const g = kind === "phone" ? 40 : 58, ey = cy - 24, eh = mood === "wow" ? 72 : 54; for (const e of [-1, 1]) { const ex = e * g + look * 12; if (mood === "zzz" || blink) { rr(ex - 24, ey, 48, 11, 5, face); continue; } rr(ex - 20, ey - eh / 2, 40, eh, 20, face); if (mood === "mad" || mood === "evil") { c.beginPath(); c.moveTo(ex - e * 34, ey - 6); c.lineTo(ex + e * 34, ey - 42); c.lineTo(ex, ey - 62); c.closePath(); c.fillStyle = lit; c.fill(); line([[ex - e * 26, ey - 12], [ex + e * 28, ey - 40]], mood === "mad" ? "#ff6a4e" : face, 11); } if (mood === "sad") line([[ex - e * 20, ey - 46], [ex + e * 24, ey - 32]], face, 9); }
    if (mood === "sad" && !grey) { const u = (t * .9) % 1; dot(-g + look * 12, ey + 34 + 44 * u, 11 * (1 - .4 * u), SKY); }
    const my = cy + 42; c.beginPath(); if (mood === "wow") { c.ellipse(look * 12, my + 6, 20, 26, 0, 0, 7); c.fillStyle = face; c.fill(); } else if (mood === "zzz") rr(-14, my, 28, 9, 4, face); else if (mood === "ok" || mood === "evil") { c.moveTo(-36 + look * 12, my - 8); c.quadraticCurveTo(look * 12, my + 62, 36 + look * 12, my - 8); c.closePath(); c.fillStyle = face; c.fill(); } else { c.moveTo(-32 + look * 12, my + 20); c.quadraticCurveTo(look * 12, my - 18, 32 + look * 12, my + 20); c.strokeStyle = face; c.lineWidth = 11; c.lineCap = "round"; c.stroke(); } c.filter = "none"; });
}
const say = (x, y, k, s, z = 60, bg = WHITE, fg = INK) => at(x, y, k, 0, () => { font(z); const W = c.measureText(s).width + 60; rr(-W / 2, -z * .85, W, z * 1.6, 34, bg); c.beginPath(); c.moveTo(-22, z * .7); c.lineTo(22, z * .7); c.lineTo(0, z * 1.15); c.closePath(); c.fillStyle = bg; c.fill(); type(s, 0, z * .3, z, fg); });
const fly = (t, a, d, A, B, i, h = 160, dead) => { const u = (t - a) / d; if (u <= 0 || u >= 1) return; const e = u * u * (3 - 2 * u); tile(i, lerp(A[0], B[0], e), lerp(A[1], B[1], e) - h * Math.sin(Math.PI * u), .95, u * 5, dead); };
const shake = (t, a, m = 26) => m * hit(t, a, 7) * Math.sin(t * 70);
const mouse = (x, y, s) => at(x, y, s, 0, () => { c.beginPath(); [[0, 0], [0, 50], [12, 39], [21, 59], [31, 54], [22, 35], [38, 34]].forEach(([p, q], i) => i ? c.lineTo(p, q) : c.moveTo(p, q)); c.closePath(); c.fillStyle = WHITE; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); });
const hole = (x, y, s, t) => at(x, y, s, 0, () => { const [a, b] = spot(24), k = 1 + .07 * Math.sin(t * 9); at(a, b, k, 0, () => { rr(-48, -48, 96, 96, 14, INK); c.setLineDash([16, 10]); c.lineDashOffset = -t * 50; c.strokeStyle = LIME; c.lineWidth = 9; c.beginPath(); c.roundRect(-46, -46, 92, 92, 14); c.stroke(); c.setLineDash([]); type("?", 0, 28, 80, LIME); }); });
// ---------- the screen: real Ubuntu page, then an example torrent app
const WALL = t => { fill("#8a2f7d"); net(t); };
const win = (x, y, W, H, s, title, fn) => at(x, y, s, 0, () => { c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 60; c.shadowOffsetY = 24; rr(-W / 2, -H / 2, W, H, 34, WHITE); c.restore(); clip(-W / 2, -H / 2, W, H, 34, () => { c.fillStyle = "#24282f"; c.fillRect(-W / 2, -H / 2, W, 84); [CORAL, GOLD, "#22b573"].forEach((f, i) => dot(-W / 2 + 46 + i * 44, -H / 2 + 42, 14, f)); type(title, 30, -H / 2 + 56, 40, WHITE, "center", 0); fn(-W / 2, -H / 2 + 84); }); });
const logo = (x, y, z) => at(x, y, z / 100, 0, () => { rr(-50, -50, 100, 100, 24, UB); ring(0, 0, 25, WHITE, 11); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; dot(36 * Math.cos(a), 36 * Math.sin(a), 11, UB); dot(35 * Math.cos(a), 35 * Math.sin(a), 8, WHITE); } });
const pbar = (x, y, W, H, p, col, t, s) => { rr(x, y, W, H, 22, "#dfe3ea"); clip(x, y, W, H, 22, () => { rr(x, y, W * p, H, 0, col); c.globalAlpha = .22; for (let i = -1; i < 14; i++) line([[x + i * 90 + t * 120 % 90, y + H], [x + i * 90 + 50 + t * 120 % 90, y]], WHITE, 16); c.globalAlpha = 1; }); type(s, x + W / 2, y + H / 2 + H * .26, H * .74, INK); };
const click = (x, y, t, h) => { const u = t - h; if (u > 0 && u < .5) { c.globalAlpha = 1 - u * 2; ring(x, y, 24 + 260 * u, CORAL, 16); c.globalAlpha = 1; } mouse(x, y, Math.abs(u) < .08 ? 1.5 : 1.95); };
const app = (x, y, H, s, t, o) => win(x, y, 960, H, s, "Torrent app", (X, Y) => {
  logo(X + 90, Y + 88, 100); type("ubuntu-26.04.1-desktop", X + 164, Y + 78, 56, INK, "left", 0); type("6.48 GB", X + 164, Y + 130, 42, "#6b7280", "left", 0);
  pbar(X + 40, Y + 168, 880, 104, o.p, o.col, t, `${Math.floor(o.p * 100)}%`); type(o.state, X + 44, Y + 340, 52, o.sc || INK, "left"); type(o.right, X + 916, Y + 340, 52, o.sc || INK, "right"); if (o.more) o.more(X, Y + 380); });
function stuck(t, y, j = 0) { app(540 + j, y, 470, 1, t, { p: .99, col: t % .8 < .4 ? "#ff8a2b" : "#ffb62e", state: "Stuck", right: "0 KB/s", sc: RED }); }
function hook(t) {
  WALL(t); const j = shake(t, .02, 14) + shake(t, cue("hook", 4), 30) + shake(t, cue("hook", 6), 20); stuck(t, 510, j);
  guy(780, 915, .8, YOU, { mood: t > cue("hook", 4) ? "mad" : "sad", t, look: -1 }); at(300, 890, 1, -.06, () => { rr(-190, -100, 380, 200, 50, GOLD); type("time left", 0, -28, 50, INK, "center", 0); at(0, 34, 1.5, 0, () => { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832; c.lineTo(62 * Math.cos(a) / (1 + Math.sin(a) ** 2), 62 * Math.sin(a) * Math.cos(a) / (1 + Math.sin(a) ** 2)); } c.closePath(); c.strokeStyle = INK; c.lineWidth = 11; c.stroke(); }); });
}
function what(t) {                                          // for anyone who has never heard the word
  fill("#5a45d6"); net(t); const a = cue("what", 3, -.05), k = ease(t, a, .35), P = [[130, 640, 0], [950, 640, 4], [360, 560, 1], [720, 560, 2], [140, 890, 8], [940, 890, 5]], me = [540, lerp(720, 850, k)];
  if (k > 0) P.forEach(([x, y], i) => { const g = ease(t, a + i * .06, .3); line([[x, y], [lerp(x, me[0], g), lerp(y, me[1], g)]], "rgba(201,242,75,.65)", 9); });
  P.forEach(([x, y, p], i) => guy(x, y, .56 * pop(t, a + i * .06), PEOPLE[p], { t, up: .5 + .5 * Math.sin(t * 8 + i) }));
  if (t > a) for (let i = 0; i < 40; i++) { const q = P[i % 6]; fly(t, cue("what", 6) + i * .075, .5, [q[0], q[1]], me, order[i % 25], 70); }
  guy(me[0], me[1], lerp(1.15, .86, k), YOU, { t, mood: t > a ? "ok" : "wow" }); sticker(540, 330, pop(t, cue("what", 2, -.06)) * (1 + .03 * Math.sin(t * 6)), -.03, "TORRENT", LIME, INK, 150);
}
const W0 = 960, H0 = 740, VIEW = [ROW[0] - 60, ROW[1] - 210, 700, 700 * (H0 - 84) / W0];
const page = (x, y, s, z, over) => win(x, y, W0, H0, s, "releases.ubuntu.com", (X, Y) => { const v = [[0, 0, 1800, 1800 * (H0 - 84) / W0], VIEW].reduce((a, b) => a.map((q, i) => lerp(q, b[i], z))), k = W0 / v[2]; c.drawImage(PAGE, ...v, X, Y, W0, H0 - 84); over && over(X + (ROW[0] - v[0]) * k, Y + (ROW[1] - v[1]) * k, k); });
function dl(t) {                                            // find the torrent on the real page and click it
  WALL(t); const h = cue("dl", 6, .12), z = ease(t, cue("dl", 1), .8), m = ease(t, cue("dl", 3), .6);
  page(540, 640, (.9 + .1 * pop(t, T.dl)) * (1 + .06 * ease(t, h, .5)), z, (x, y, k) => { if (z > .7) { c.beginPath(); c.roundRect(x - 12, y - 10, ROW[2] * k + 24, ROW[3] * k + 20, 16); c.fillStyle = t > h ? "rgba(255,82,51,.25)" : "rgba(255,182,46,.22)"; c.fill(); c.strokeStyle = CORAL; c.lineWidth = 9; c.stroke(); } click(lerp(380, x + 470, m), lerp(300, y + 66, m), t, h); });
}
function open(t) {                                          // the small file lands, open it, the app asks, press Start
  WALL(t); const o = cue("open", 6, .1), a = cue("open", 8, -.05), st = cue("open", 16, .02), d = ease(t, T.open + .05, .75);
  if (t < a) { page(540, 640, 1, 1); c.fillStyle = "rgba(20,10,30,.45)"; c.fillRect(-300, -300, 1700, 2600); at(540, 600, pop(t, T.open), 0, () => { rr(-450, -190, 900, 380, 46, WHITE); type("Downloads", -400, -112, 54, INK, "left"); rr(-420, -80, 840, 230, 32, t > o ? "#ffd9cf" : "#eef1f6"); rr(-385, -40, 120, 150, 18, VIO); type("torrent", -325, 50, 34, WHITE); type("ubuntu-26.04.1.torrent", -235, 14, 58, INK, "left", 0); if (d < 1) { rr(-235, 56, 600, 34, 17, "#d3d9e4"); rr(-235, 56, 600 * d, 34, 17, "#22b573"); } else type("0.5 MB, done", -235, 88, 50, "#168a55", "left"); }); const m = ease(t, cue("open", 4, -.1), .45); click(lerp(900, 640, m), lerp(1000, 650, m), t, o); if (t > o) { c.globalAlpha = hit(t, o, 7); sticker(540, 330, 1, 0, "double click", LIME, INK, 70); c.globalAlpha = 1; } return; }
  win(540, 640, 940, 720, pop(t, a), "Torrent app", (X, Y) => { type("Add this torrent?", X + 50, Y + 100, 76, INK, "left"); [["Name", "ubuntu-26.04.1-desktop"], ["Size", "6.48 GB"], ["Save to", "Downloads"]].forEach(([k, v], i) => { const g = ease(t, a + .15 + i * .12); c.globalAlpha = g; rr(X + 40, Y + 142 + i * 108, 860, 92, 22, "#eef1f6"); type(k, X + 70, Y + 203 + i * 108, 46, "#6b7280", "left", 0); type(v, X + 260, Y + 203 + i * 108, 50, INK, "left", 0); c.globalAlpha = 1; }); const q = t > st ? .94 : 1 + .03 * Math.sin(t * 9); at(X + 690, Y + 550, q, 0, () => { rr(-210, -62, 420, 124, 40, t > st ? "#168a55" : "#22b573"); type("Start", 0, 25, 78, WHITE); }); });
  const m = ease(t, cue("open", 13, -.2), .45); click(lerp(300, 800, m), lerp(1000, 930, m), t, st);
}
function go(t) {                                            // it runs, and the list shows who is really sending it
  WALL(t); const no = cue("go", 6, -.05), st = cue("go", 11, -.05), v = t - T.go, p = .37 * (1 - Math.exp(-v * .45)), sp = ease(t, T.go, 1.2) * (11.8 + 1.6 * Math.sin(t * 5));
  app(540, 640, 750, .92 + .08 * pop(t, T.go), t, { p, col: "#3ddc8b", state: "Downloading", right: `${sp.toFixed(1)} MB/s`, sc: "#168a55", more: (X, Y) => { rr(X + 30, Y, 900, 262, 30, "#eef1f6"); type("Who's sending it?", X + 60, Y + 62, 52, INK, "left");
    if (t < st) { const k = pop(t, no); if (k > 0) at(X + 480, Y + 160, k, 0, () => { rr(-330, -58, 660, 116, 34, WHITE); type("a website", -30, 22, 72, "#6b7280"); cross(255, 0, pop(t, cue("go", 7)), 46); if (t > cue("go", 7)) line([[-210, 0], [150, 0]], RED, 12); }); else type("...", X + 480, Y + 180, 100, "#9aa3b2"); }
    else for (let i = 0; i < 5; i++) clip(X + 50 + i * 172, Y + 84, 160, 164, 28, () => { c.fillStyle = [VIO, TEAL, GOLD, SKY, "#ff8bd0"][i]; c.fillRect(X + 50 + i * 172, Y + 84, 160, 164); guy(X + 130 + i * 172, Y + 178, .5 * pop(t, st + i * .06), PEOPLE[i], { t }); }); } });
  if (t > cue("go", 3, -.05) && t < no) sticker(540, 940, pop(t, cue("go", 3, -.05)), -.05, "6 GB!", CORAL, WHITE, 130);
  if (t > st) for (let i = 0; i < 14; i++) fly(t, st + .1 + i * .09, .45, [170 + (i % 5) * 180, 880], [200 + 260 * p + i * 12, 540], order[i], 60);
}
function srv(t) {
  const hot = ease(t, cue("srv", 7), 1), bad = t > cue("srv", 12, -.05); fill(bad ? RED : TEAL); spots(bad ? "#ee4a45" : "#17a098", t); const j = bad ? 9 * Math.sin(t * 60) : 0;
  at(540 + j, 470, pop(t, T.srv), 0, () => { for (let i = 0; i < 3; i++) { rr(-230, -190 + i * 135, 460, 122, 26, INK); dot(-180, -129 + i * 135, 16, (t * 6 + i | 0) % 2 ? LIME : bad ? CORAL : "#4c6f70"); dot(-130, -129 + i * 135, 16, bad ? CORAL : LIME); } for (const e of [-1, 1]) { dot(e * 62 + 40, -10, 34, WHITE); dot(e * 62 + 40, bad ? -22 : -4, 17, INK); if (bad) line([[e * 100 + 40, -52], [e * 40 + 40, -68]], WHITE, 10); } c.beginPath(); c.moveTo(0, bad ? 70 : 46); c.quadraticCurveTo(40, bad ? 36 : 84, 80, bad ? 70 : 46); c.strokeStyle = WHITE; c.lineWidth = 12; c.stroke(); if (bad) for (let i = 0; i < 4; i++) { const u = (t * 1.4 + i / 4) % 1; c.globalAlpha = 1 - u; dot(-200 + i * 130, -200 - 160 * u, 26 + 40 * u, "#dfe8e7"); c.globalAlpha = 1; } });
  const n = 3 + Math.floor(12 * hot); for (let i = 0; i < Math.min(15, n); i++) { const a = i < 3 ? T.srv + .1 * i : cue("srv", 7) + (i - 3) * .09, col = i % 5, row = i / 5 | 0; guy(130 + col * 205 + row * 0, 790 + row * 105, .43 * pop(t, a), PEOPLE[(i * 3 + 1) % 10], { t, mood: bad ? "mad" : "ok", up: bad ? .8 : 0 }); }
  if (!bad) for (let i = 0; i < 24; i++) fly(t, cue("srv", 1) + i * .14, .5, [540, 560], [130 + (i % (t > cue("srv", 7) ? 5 : 3)) * 205, 760], order[i % 24], 60);
  if (bad) sticker(540, 330, pop(t, cue("srv", 12)), .06, "SO SLOW", GOLD, INK, 110);
}
function cut(t) {
  fill(PINE); rays(t, "#256060", 620); const a = cue("cut", 2), u = clamp((t - a) / .5), e = 1 - (1 - u) ** 3, d = t > a ? t - a : 0;
  at(540 + shake(t, a), 620, pop(t, T.cut), 0, () => { for (let i = 0; i < 25; i++) { const [x, y] = spot(i), g = 1 + e * .75; tile(i, x * g * 1.06, y * g * .92 + e * 12 * Math.sin(t * 4 + i), 1.12 - .12 * e, e * .3 * Math.sin(i * 7) + .08 * e * Math.sin(t * 3 + i)); } });
  if (t > a - .14 && t < a + .16) { const q = clamp((t - a + .14) / .24); c.save(); c.strokeStyle = WHITE; c.shadowColor = LIME; c.shadowBlur = 40; line([[60, 260], [lerp(60, 1020, q), lerp(260, 1000, q)]], WHITE, 26); c.restore(); }
  if (t > cue("cut", 7, -.1)) sticker(540, 920, pop(t, cue("cut", 7, -.1)), -.04, Math.round(24729 * ease(t, cue("cut", 7), .7)).toLocaleString("en-US") + " pieces", LIME, INK, 104);
}
function list(t) {
  fill("#c2378f"); spots("#ffc6de", t); const k = pop(t, T.list), n = cue("list", 5); at(540, 640, k, .015 * Math.sin(t * 4), () => { rr(-330, -350, 660, 700, 40, INK); rr(-314, -334, 628, 668, 28, WHITE); rr(-314, -334, 628, 120, 28, VIO); type("ubuntu.torrent", 0, -254, 66, WHITE); for (let i = 0; i < 5; i++) { const g = ease(t, cue("list", 11) + i * .1); rr(-270, -180 + i * 96, 70, 70, 14, "#e6e2fb"); if (g > 0) tile(i * 5 + 2, -235, -145 + i * 96, .72 * g); rr(-170, -164 + i * 96, 230 + (i * 67) % 160, 34, 17, "#dcd5fb"); } });
  if (t > n && t < cue("list", 9, .3)) sticker(540, 650, pop(t, n), -.1, "NO UBUNTU INSIDE", RED, WHITE, 100); if (t > cue("list", 11)) sticker(540, 968, pop(t, cue("list", 11)), .03, "just a list", LIME, INK, 84);
}
function ask(t) {
  fill(SKY); rays(t, "#93d9fa", 900); const a = cue("ask", 7), m = cue("ask", 13, -.05); [...Array(18).keys()].forEach(i => { const r = i / 6 | 0, x = 95 + (i % 6) * 178, y = 400 + r * 150, k = pop(t, a + ((i * 7) % 18) * .055); if (k > 0) guy(x, y, .42 * k, PEOPLE[(i * 7 + 2) % 10], { t, up: ease(t, m - .1 + (i % 5) * .03), mood: "ok" }); });
  guy(540, 850, .95, YOU, { t, mood: t > m ? "wow" : "ok" }); if (t > cue("ask", 4, -.05) && t < a + .2) say(540, 560, pop(t, cue("ask", 4, -.05)), "Who has these?", 100);
  if (t > cue("ask", 10, -.1)) sticker(540, 305, pop(t, cue("ask", 10, -.1)), 0, "1,034 sharing", INK, LIME, 80); if (t > m) [[180, 470, "me!"], [880, 500, "me!"], [330, 640, "ME!"], [770, 660, "me!"]].forEach(([x, y, s], i) => say(x, y, pop(t, m + i * .06), s, 78, LIME));
}
const ME = [540, 640];
function grab(t) {
  fill(VIO); rays(t, VIO2, 640); const A = cue("grab", 5, -.1), B = cue("grab", 8, -.1), G = cue("grab", 9, .05), d = .42; const st = i => { const r = rank[i]; return r === 0 ? A : r === 1 ? B : G + (r - 2) * .085; };
  const from = r => r === 0 ? [175, 600] : r === 1 ? [905, 600] : [[120, 380], [960, 380], [120, 860], [960, 860], [540, 200]][r % 5];
  guy(155, 640, .72 * pop(t, T.grab), PEOPLE[7], { t, up: hit(t, A, 3), look: 1 }); guy(925, 640, .72 * pop(t, T.grab + .08), PEOPLE[1], { t, up: hit(t, B, 3), look: -1 });
  [[150, 330, 3], [930, 330, 4], [150, 960, 6], [930, 960, 9]].forEach(([x, y, p], i) => guy(x, y, .5 * pop(t, G - .15 + i * .05), PEOPLE[p], { t, up: .6 + .4 * Math.sin(t * 9 + i) }));
  grid(ME[0], ME[1], .9, i => rank[i] > 21 ? 0 : t > st(i) + d ? pop(t, st(i) + d - .06) : 0); for (let i = 0; i < 25; i++) if (rank[i] < 22) { const [x, y] = spot(i); fly(t, st(i), d, from(rank[i]), [ME[0] + x * .9, ME[1] + y * .9], i, 110); }
  const p = order.filter(i => rank[i] < 22 && t > st(i) + d).length / 25; bar99(540, 985, 620, p, VIO === 0 ? LIME : "#22b573", t);
}
function twist(t) {
  const b = cue("twist", 4); if (t < b) { fill(INK); rays(t, "#17393c", 640); const s = 1 + .25 * ease(t, T.twist, 1.4); guy(540, 620, 1.25 * s, YOU, { t, mood: "wow" }); return; }
  fill("#ff7ac0"); rays(t, "#ff8fcb", 640); const P = [[150, 400, 0], [930, 400, 2], [130, 800, 5], [950, 800, 8], [540, 320, 4]]; P.forEach(([x, y, p], i) => guy(x, y, .55 * pop(t, b + .05 + i * .06), PEOPLE[p], { t, up: .5 + .5 * Math.sin(t * 8 + i) }));
  for (let i = 0; i < 26; i++) { const q = P[i % 5]; fly(t, b + .2 + i * .1, .5, [540, 720], [q[0], q[1]], order[i % 22], 90); } guy(540, 760, .95, YOU, { t, mood: "wow", up: .6 + .4 * Math.sin(t * 12) }); if (t > cue("twist", 5)) sticker(540, 962, pop(t, cue("twist", 5)), -.03, "you upload too", INK, LIME, 92);
}
function leech(t) {
  const b = cue("leech", 5, -.1), k = ease(t, b, .3); fill(GOLD); spots("#ffc658", t); if (k > 0) { c.fillStyle = "#0f7a55"; c.fillRect(lerp(1100, 540, k), -300, 1200, 2600); }
  const x1 = lerp(540, 270, k); guy(x1, 480, .95, PEOPLE[5], { t, mood: "ok", look: 1 }); grid(x1, 800, .5, i => rank[i] < 9 + 3 * Math.sin(t * 2) ? 1 : 0); if (t > cue("leech", 4, -.05)) sticker(x1, 1000 - 20, pop(t, cue("leech", 4, -.05)), -.04, "LEECHER", CORAL, WHITE, 88);
  if (k > 0) { const x2 = lerp(1400, 810, k); at(x2, 480, 1, 0, () => { if (t > cue("leech", 13, -.05)) { c.save(); c.rotate(t); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); rr(-10, -250, 20, 60, 10, GOLD); } c.restore(); } }); guy(x2, 480, .95, PEOPLE[2], { t, mood: "ok", up: .7 + .3 * Math.sin(t * 6), look: -1 }); grid(x2, 800, .5, () => 1); if (t > cue("leech", 13, -.05)) sticker(x2, 980, pop(t, cue("leech", 13, -.05)), .04, "SEEDER", LIME, INK, 88); }
}
function run(t) {                                           // takes the whole file and bolts
  fill("#ff8a2b"); const v = t - T.run; for (let i = 0; i < 9; i++) { const y = 330 + i * 80; line([[((i * 337 - v * 1900) % 1500 + 1500) % 1500 - 200, y], [((i * 337 - v * 1900) % 1500 + 1500) % 1500, y]], "#ffa354", 16); }
  const a = cue("run", 6, -.05), x = t < a ? lerp(-200, 560, ease(t, T.run, .5)) + 20 * Math.sin(t * 9) : lerp(560, 1500, ease(t, a, .45)), y = 600 - 34 * Math.abs(Math.sin(t * 14)); if (x < 1400) { at(x, y, 1, .12, () => { for (const e of [0, Math.PI]) { const q = Math.sin(t * 14 + e); line([[0, 180], [90 * q, 270], [150 * q - 20, 370 - 50 * Math.max(0, -q)]], WHITE, 34); } }); guy(x, y, 1, PEOPLE[7], { t: 0, mood: "evil", look: 1 }); grid(x + 250, y + 40, .5, () => 1, .1); for (let i = 0; i < 4; i++) { const u = (t * 3 + i / 4) % 1; c.globalAlpha = 1 - u; dot(x - 190 - 220 * u, 980 - 60 * u, 20 + 50 * u, WHITE); c.globalAlpha = 1; } }
  if (t > a) [0, 1, 2, 3, 4].forEach(i => guy(130 + i * 205, 620 + (i % 2) * 90, .62 * pop(t, a + .12 + i * .05), PEOPLE[[0, 1, 3, 4, 6][i]], { t: t * 1.6, mood: "mad", up: .7 + .3 * Math.sin(t * 13 + i), look: 1 }));
  sticker(540, 330, pop(t, cue("run", 3)), -.05, t < a ? "HIT AND RUN" : "BOOOO!", RED, WHITE, 112);
}
function fake(t) {
  fill(NIGHT); rays(t, "#1c2450", 600); const p = cue("fake", 6, -.1), x = cue("fake", 11, -.05), z = cue("fake", 13, -.05); if (t < p) { const q = cue("fake", 4); guy(290, 560, 1.1, ["#9ad17c", "#111", 3, "#6a4bb0"], { t, mood: "evil", up: 1, hold: t < q ? 3 : -1, dead: 1, look: 1 }); guy(840, 700, .85, YOU, { t, mood: t > q ? "wow" : "ok", look: -1 }); fly(t, q, .55, [495, 390], [840, 640], 3, 200, 1); if (t > q + .55) tile(3, 840, 850, 1.5 * pop(t, q + .5), .2, 1); return; }
  const f = clamp((t - z) / .4), sx = 540, sy = lerp(520, 905, f * f), print = (cx, col, w2) => { for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(cx, 600, 26 + i * 24, Math.PI * (1.05 - (w2 ? .18 * (i % 3) : 0)), Math.PI * (1.95 + (w2 ? .2 * ((i + 1) % 3) : .3))); c.strokeStyle = col; c.lineWidth = 11; c.lineCap = "round"; c.stroke(); } };
  if (t < z) { rr(70, 330, 440, 480, 50, WHITE); rr(570, 330, 440, 480, 50, WHITE); type("should be", 290, 404, 60); type("you got", 790, 404, 60); print(290, "#22b573"); print(790, t > x ? RED : VIO, 1); tile(12, 290, 742, 1); tile(3, 790, 742, 1, 0, 1); const v = 440 + 330 * (.5 - .5 * Math.cos((t - p) * 6)); line([[70, v], [1010, v]], CORAL, 12); if (t > x) cross(540, 570, pop(t, x), 130); }
  else { at(540, 900, 1 + .12 * hit(t, z + .35, 9), 0, () => { rr(-170, -110, 340, 250, 40, "#8aa3a1"); [-90, 0, 90].forEach(q => rr(q - 12, -70, 24, 170, 12, "#6d8583")); }); if (f < 1) tile(3, sx, sy - 60, 1.6 * (1 - .5 * f), f * 7, 1); at(540, 772 - 90 * (1 - f), 1, -.5 * (1 - f), () => { rr(-200, -26, 400, 52, 26, "#b9ccca"); rr(-50, -54, 100, 36, 16, "#b9ccca"); }); sticker(540, 480, pop(t, z), -.07, "TRASH!", CORAL, WHITE, 170); }
}
function end(t) {
  fill(NIGHT); spots("#1b2350", t); const n = cue("end", 5, -.1); if (t < n) { const j = shake(t, cue("end", 1), 20), s = 1.2 + .1 * ease(t, T.end, 1); stuck(t, 480, j); at(540, 880, 1 + .06 * Math.sin(t * 8), 0, () => { rr(-330, -120, 660, 240, 60, GOLD); type("1 piece missing", 0, -20, 74); }); hole(540 - 200 * .9, 935 - 200 * .9, .9, t); return; }
  [0, 1, 2, 3, 4, 5].forEach(i => { const x = 180 + (i % 3) * 360, y = 420 + (i / 3 | 0) * 300; guy(x, y, .72 * pop(t, n + i * .04), PEOPLE[i], { t: t * .3, mood: "zzz", grey: 1 }); const u = (t * .7 + i * .21) % 1; c.globalAlpha = 1 - u; type("z", x + 100 + 40 * u, y - 110 - 90 * u, 70 + 40 * u, SKY); c.globalAlpha = 1; }); if (t > cue("end", 9, -.1)) { at(540, 670, pop(t, cue("end", 9, -.1)), 0, () => { rr(-150, -150, 300, 300, 60, INK); }); hole(540 - 200 * 2.3, 670 - 200 * 2.3, 2.3, t); }
}
function fix(t) {
  const b = cue("fix", 6, -.02), a = cue("fix", 3, -.1); if (t < b) { fill(NIGHT); spots("#1b2350", t); const k = pop(t, a); if (k > 0) { c.fillStyle = "#2b3a78"; c.beginPath(); c.moveTo(830, 200); c.lineTo(560, 1120); c.lineTo(1120, 1120); c.fill(); } guy(lerp(1300, 820, ease(t, T.fix, .5)), 560, .95, PEOPLE[2], { t, mood: "ok", up: 1, hold: t < b - .42 ? 24 : -1, look: -1 }); grid(310, 620, .92, i => i < 24 ? 1 : 0); hole(310, 620, .92, t); fly(t, b - .42, .42, [1000, 420], [310 + 184, 620 + 184], 24, 180); if (k > 0) sticker(820, 960, k, -.04, "ONLINE", LIME, INK, 92); return; }
  fill("#22b573"); rays(t * 2, "#2cc582", 600); grid(540 + shake(t, b, 40), 590, 1.1 + .25 * hit(t, b, 6), () => 1, .04 * Math.sin(t * 7)); bar99(540, 960, 900, 1, LIME, t); for (const q of [250, 540, 830]) burst(q, 480, t, b + Math.abs(q - 540) / 3000); c.globalAlpha = hit(t, b, 9); fill(WHITE); c.globalAlpha = 1;
}
function cta(t) {
  const m = cue("cta", 4, -.08); if (t < m) { fill(VIO); rays(t, VIO2); guy(540, 600, 1.2, YOU, { t, mood: "ok", up: ease(t, cue("cta", 3, -.1)), hold: 12 }); if (t > cue("cta", 3, -.05)) sticker(540, 950, pop(t, cue("cta", 3, -.05)), -.05, "SEED!", CORAL, WHITE, 170); return; }
  fill("#f0561d"); spots("#d6f771", t); const n = Math.ceil(7 * clamp((t - cue("cta", 5) + .05) / .42)), f = t > cue("cta", 5, .48); type("Comment", 540, 450, 140, WHITE); rr(60, 500, 960, 220, 110, WHITE); type("TORRENT".slice(0, n), 130, 662, 146, INK, "left"); at(905, 610, f ? 1 + .25 * hit(t, cue("cta", 5, .48)) : .9, 0, () => { dot(0, 0, 80, f ? CORAL : GREY); line([[0, 36], [0, -34]], WHITE, 19); line([[-30, -6], [0, -36], [30, -6]], WHITE, 19); });
  guy(250, 900, .62, PEOPLE[1], { t, up: .6 + .4 * Math.sin(t * 8), hold: 6 }); guy(540, 900, .62, [...YOU.slice(0, 3), VIO], { t, up: .6 + .4 * Math.sin(t * 8 + 1), hold: 12 }); guy(830, 900, .62, PEOPLE[2], { t, up: .6 + .4 * Math.sin(t * 8 + 2), hold: 18 });
}
const SC = { hook, what, dl, open, go, srv, cut, list, ask, grab, twist, leech, run, fake, end, fix, cta };
async function scene(t) { if (t >= T.loop) return hook(0); SC[tl.lines.findLast(l => t >= T[l.id])?.id || "hook"](t); }

// ---------- captions
const P = "plate", CH = [["hook", 0, "Why is your download", P], ["hook", 4, "stuck at 99%?", P, [4, 5, 6]], ["what", 0, "It's a torrent.", P], ["what", 3, "It lets you", P], ["what", 6, "download big files", P], ["what", 9, "from other", P], ["what", 11, "people's computers.", P], ["dl", 0, "Watch.", P], ["dl", 1, "I want Ubuntu,", P], ["dl", 4, "so I click", P], ["dl", 7, "the torrent file.", P], ["open", 0, "It downloads", P], ["open", 2, "in a second.", P], ["open", 5, "I open it,", P], ["open", 8, "my torrent app", P], ["open", 11, "pops up,", P], ["open", 13, "and I hit start.", P], ["go", 0, "And it's downloading!", P], ["go", 3, "6 gigabytes.", P], ["go", 5, "But no website", P], ["go", 8, "is sending it.", P], ["go", 11, "Strangers are!", P], ["srv", 0, "Normally, one server", P], ["srv", 3, "sends it to everyone.", P], ["srv", 7, "Too many people,", P], ["srv", 10, "and it slows down.", P],
  ["cut", 0, "A torrent cuts that file", P], ["cut", 5, "into over 24,000", P, [5, 6, 7]], ["cut", 9, "tiny pieces.", P], ["list", 0, "The torrent file you click", P], ["list", 5, "has no Ubuntu inside.", P], ["list", 9, "It's just a list", P], ["list", 13, "of the pieces.", P], ["ask", 0, "So your app asks,", P], ["ask", 4, "who has these?", P], ["ask", 7, "And over a thousand", P], ["ask", 11, "strangers say, me!", P], ["grab", 0, "You grab one piece", P], ["grab", 4, "from him,", P], ["grab", 6, "one from her,", P], ["grab", 9, "and more from everyone,", P], ["grab", 13, "all at once.", P],
  ["twist", 0, "But here's the twist.", P], ["twist", 4, "You're sending pieces", P], ["twist", 7, "to other people too!", P], ["leech", 0, "Still downloading?", P], ["leech", 2, "You're a leecher.", P], ["leech", 5, "Got it all,", P], ["leech", 8, "and still sharing?", P], ["leech", 11, "You're a seeder.", P], ["run", 0, "And the guy who", P], ["run", 4, "downloads and runs?", P], ["run", 7, "Everybody hates him.", P], ["fake", 0, "What if a stranger", P], ["fake", 4, "sends junk?", P], ["fake", 6, "Every piece", P], ["fake", 8, "has a fingerprint.", P], ["fake", 11, "Wrong one?", P], ["fake", 13, "Trash!", P],
  ["end", 0, "So why 99%?", P, [0, 1, 2]], ["end", 4, "Usually, nobody online", P], ["end", 7, "has your last piece.", P], ["fix", 0, "Then one seeder", P], ["fix", 3, "comes back,", P], ["fix", 5, "and boom!", P], ["fix", 7, "Done.", P], ["cta", 0, "So don't run.", P], ["cta", 3, "Seed!", P], ["cta", 4, "Comment \"TORRENT\"", P], ["cta", 6, "and I'll send you", P], ["cta", 10, "the simple guide.", P]]
  .map(([id, n, s, st, m]) => ({ st, ws: s.split(" "), ts: s.split(" ").map((_, j) => w(id, m ? m[j] : n + j) - .06), t: w(id, n) - .07 }));
const HOT = /^"?(download|computers|click|start|downloading|open|gigabytes|torrent|TORRENT|stuck|99%|Strangers|strangers|website|Ubuntu|6|GB|one|everyone|slows|cuts|24,000|pieces|no|list|who|thousand|me|him|her|once|twist|sending|leecher|seeder|sharing|runs|hates|junk|fingerprint|Trash|nobody|last|piece|boom|Done|run|Seed|guide)\W*$/;
const LOOK = { ink: [INK, "#b8270c"], red: [WHITE, INK], white: [WHITE, LIME], plate: [INK, "#d9360b", WHITE], ai: [INK, "#c62f12", WHITE] };
function words(t) {
  const n = t >= T.loop ? CH[0] : CH[Math.max(0, CH.findLastIndex(x => t >= x.t))], first = n === CH[0], [fg, hot, bg] = LOOK[n.st];
  let z = 110, rows; font(z); const all = n.ws.map(x => c.measureText(x).width), sp = z * .24, tot = a => a.reduce((x, y) => x + y, 0) + sp * (a.length - 1);
  if (tot(all) <= (bg ? 880 : 930)) rows = [[0, n.ws.length]]; else { let best = 1e9; for (let k = 1; k < n.ws.length; k++) { const m = Math.max(tot(all.slice(0, k)), tot(all.slice(k))); if (m < best) best = m, rows = [[0, k], [k, n.ws.length]]; } }
  const two = rows.length > 1, top = two ? 1146 : 1196, W = Math.max(...rows.map(([a, b]) => tot(all.slice(a, b)))) + 90;
  if (bg) at(540, two ? 1160 : 1161, .9 + .1 * pop(t, n.t), 0, () => rr(-W / 2, two ? -112 : -70, W, two ? 226 : 140, 46, bg));
  rows.forEach(([a, b], r) => { let x = 540 - tot(all.slice(a, b)) / 2; for (let j = a; j < b; j++) { const k = first ? 1 : .55 + .45 * pop(t, n.ts[j]); const on = first || t >= n.ts[j]; font(z); c.globalAlpha = on ? 1 : .28; at(x + all[j] / 2, top + r * 100, on ? .92 + .08 * k : .92, 0, () => type(n.ws[j], 0, 0, z, on && HOT.test(n.ws[j]) ? hot : fg)); c.globalAlpha = 1; x += all[j] + sp; } });
}
const NOTE = [[0, "Example download"], [T.what, "Torrent = many computers share one file"], [T.dl, "Ubuntu = a free system, like Windows"], [T.open, "Real page: releases.ubuntu.com"], [cue("open", 8, -.05), "Example torrent app, sped up"], [T.srv, "Example"], [T.cut, "Ubuntu 26.04.1 desktop: 24,729 pieces"], [T.list, "The real one is about 0.5 MB"], [T.ask, "Ubuntu tracker count, 30 Dec 2026"], [T.grab, "Example download"], [T.leech, "Seeder = has it all and shares it"], [T.run, "Slang: hit and run"], [T.fake, "This check is called a hash"], [T.end, "The most common reason, not the only one"], [T.fix, "Example download"], [T.cta, "Only download files you're allowed to share"], [T.loop, "Example download"]];
function note(t) { const s = NOTE.findLast(x => t >= x[0])[1]; font(32, 0); const W = c.measureText(s).width + 44; rr(540 - W / 2, 1300, W, 54, 27, "rgba(15,43,46,.88)"); type(s, 540, 1338, 32, WHITE, "center", 0); }
async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; const cut = CUTS.findLast(x => t >= x), z = cut === undefined ? 1 : 1 + .06 * Math.exp(-10 * (t - cut));   // every cut lands with a small push
  c.save(); c.translate(540, 700); c.scale(z, z); c.translate(-540, -700); await scene(t); c.restore(); words(t); note(t);
}
window.renderAt = draw; window.cover = () => { CH[0].ws = ["Stuck", "at", "99%?"]; return draw(0); };
await Promise.all(["800 90px Bric", "600 30px Bric6", "700 62px Mono"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
