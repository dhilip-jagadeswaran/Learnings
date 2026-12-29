// Dark or light: one unanswered question. The progress bar is carried through the whole video. Pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const CREAM = "#fff0d9", INK = "#0f2b2e", PINE = "#1d4f4f", CORAL = "#ff5233", LIME = "#c9f24b", SKY = "#7fd0f7", WHITE = "#ffffff", SAND = "#f1d7b0", GOLD = "#ffb62e", GREY = "#8aa3a1";
const tl = await (await fetch("/timeline.json")).json();
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(x => x.t)])), E = Object.fromEntries(tl.lines.map(l => [l.id, l.end])), END = tl.duration;
const w = (id, n) => S[id][n];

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
const T = { zero: w("hook", 6) - .05, said: w("said", 0) - .1, leave: w("said", 5) - .06, note: w("said", 9) - .05, ask: w("ask", 0) - .1, one: w("ask", 3) - .05, dark: w("ask", 5) - .06, light: w("ask", 6) - .02,
  chat: w("build", 0) - .12, crack: w("build", 5) - .02, builds: w("build", 6) - .04, lap: w("build", 8) - .05, again: w("again", 0) - .12, link: w("again", 3) - .06, linked: w("again", 7) - .04,
  buzz: w("buzz", 0) - .1, ring: w("buzz", 1) - .05, opts: w("buzz", 2) - .06, tap: w("buzz", 6), eat: w("eat", 0) - .08, make: w("eat", 2) - .05, back: w("back", 0) - .1, ready: w("back", 7) - .05,
  real: w("real", 0) - .12, call: w("real", 5) - .08, awake: w("awake", 0) - .12, stop: w("awake", 7) - .04, cta: w("cta", 0) - .12, key: w("cta", 4) - .08, dm: w("cta", 7) - .06, send: w("send", 0) - .1, only: w("send", 6) - .06, loop: END - .3 };
const CUTS = [T.said, T.ask, T.dark, T.chat, T.again, T.link, T.buzz, T.eat, T.back, T.real, T.call, T.awake, T.cta, T.key, T.send, T.loop];

// ---------- shared objects
function bar(x, y, W, p, o = {}) {                          // the hero: "Your website 0%"
  const { col = LIME, back = INK, txt = WHITE, label = "Your website", shake = 0 } = o;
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
function said(t) {
  fill(SKY); spots("#96dafa", t); const k = pop(t, T.said), g = ease(t, T.leave, .5);
  c.fillStyle = GOLD; c.fillRect(-300, 1012, 1700, 1400); c.fillStyle = "#e89a10"; c.fillRect(-300, 1012, 1700, 16);
  laptop(540, 720, .9 * lerp(.8, 1, k), 0, () => { c.fillStyle = "#fffaf1"; c.fillRect(0, 0, 760, 500); const s = "Make my website", n = Math.ceil(s.length * clamp((t - w("said", 2) + .1) / .75));
    if (n > 0) { rr(60, 170, 640, 150, 75, INK); type(s.slice(0, n), 380, 268, 78, LIME); } if (t % .6 < .35 && t < T.leave) rr(n > 0 ? 40 : 372, 180, n > 0 ? 0 : 14, 120, 6, INK); });
  const x = lerp(0, 760, g ** 2);                           // you, from behind, getting up and going
  if (x < 750) at(540 + x, 900 - 60 * Math.sin(g * Math.PI), 1, .1 * g, () => { rr(-150, 40, 300, 420, 120, CORAL); dot(0, -40, 104, "#3a2118"); rr(-34, 30, 68, 60, 20, "#c98a5c"); });
  if (t > T.note) at(560, 690, lerp(2.2, 1, ease(t, T.note, .16)), -.07, () => { rr(-250, -150, 500, 300, 14, "#fff08a"); type("OUT FOR", 0, -22, 96); type("LUNCH", 0, 88, 124, CORAL); });
}
function ask(t) {
  if (t < T.dark) {                                         // it stops, with one thing to say
    fill(INK); spots("#143639", t); const q = pop(t, T.one), s = Math.sin(t * 7) * .04; laptop(540, 690, .98, 0, () => { c.fillStyle = "#fffaf1"; c.fillRect(0, 0, 760, 500); at(380, 250, .55 + .45 * q + .03 * Math.sin(t * 9), s, () => type("?", 0, 165, 470, CORAL)); });
    bar(540, 1085 - 20, 860, 0, { back: PINE }); return;
  }
  halves(t, ease(t, T.dark, .22), ease(t, T.light, .22)); const u = t - E.ask; if (u > 0) at(540, 690, pop(t, E.ask + .02), 0, () => { dot(0, 0, 116, CORAL); for (let i = 0; i < 3; i++) dot((i - 1) * 56, 0, 17 + 8 * Math.max(0, Math.sin(t * 12 - i)), WHITE); });
}
function halves(t, a, b) {
  fill(PINE); c.fillStyle = INK; c.fillRect(-300, -300, 840, 2600 * a); c.fillStyle = CREAM; c.fillRect(540, 2300 - 2600 * b, 860, 2600);
  if (a > 0) { moon(280, 590, 118 * pop(t, T.dark), LIME, INK); at(270, 910, pop(t, T.dark), 0, () => { rr(-205, -82, 410, 164, 82, LIME); type("DARK", 0, 38, 108); }); }
  if (b > 0) { sun(812, 590, 96 * pop(t, T.light), GOLD, t); at(810, 910, pop(t, T.light), 0, () => { rr(-205, -82, 410, 164, 82, INK); type("LIGHT", 0, 38, 108, CREAM); }); }
}
function build(t) {
  fill(LIME); spots("#d6f771", t); const k = pop(t, T.chat), cr = t - T.crack;
  if (t < T.builds) {                                       // a chat bubble, and it cracks
    at(540 + (cr > 0 ? 14 * Math.sin(t * 80) : 0), 660, k, .02 * Math.sin(t * 5), () => { c.beginPath(); c.moveTo(-220, 200); c.lineTo(-290, 350); c.lineTo(-60, 210); c.fillStyle = INK; c.fill(); rr(-420, -250, 840, 480, 110, INK); type("just chat", 0, 40, 170, CREAM); if (cr > 0) line([[-70, -250], [10, -120], [-60, -20], [50, 90], [-10, 230]].slice(0, 2 + Math.ceil(clamp(cr / .12) * 3)), LIME, 20); }); return;
  }
  const p = clamp((t - T.builds) / .95), L = ease(t, T.lap, .3), u = t - T.builds;
  for (const s of [-1, 1]) if (u < .6) at(540 + s * (260 + 1500 * u), 660 + 900 * u * u, 1, s * u * 3, () => rr(-200, -240, 400, 460, 100, INK));
  if (L < 1) { c.globalAlpha = 1 - L; clip(160, 398, 760, 500, 18, () => { c.translate(160, 398); site(760, 500, p, 0, t, 900); }); c.globalAlpha = 1; }
  if (L > 0) { c.globalAlpha = Math.min(1, L * 3); laptop(540, 660, lerp(1.25, 1, L), 0, () => site(760, 500, p, 0, t, 900)); c.globalAlpha = 1; }
}
function again(t) {
  if (t < T.link) {                                         // the clock runs backwards
    fill(CORAL); spots("#ff6a4e", t); const k = ease(t, T.again + .1, .85); clock(540, 610, 1, lerp(45, 0, k), WHITE, "#ffc4b5", GOLD); for (let i = 0; i < 2; i++) at(465 + i * 150 - 30 * Math.sin(t * 14), 1030, .75, 0, () => { c.beginPath(); c.moveTo(60, -58); c.lineTo(-50, 0); c.lineTo(60, 58); c.closePath(); c.fillStyle = WHITE; c.fill(); }); return;
  }
  fill(CREAM); spots("#ffe5bf", t); const k = pop(t, T.link), q = pop(t, T.linked), P = pop(t, w("again", 5) - .05);
  const curve = v => [lerp(385, 830, v), lerp(556, 470, v) - 150 * Math.sin(v * Math.PI)], n = ease(t, w("again", 5) + .1, .35); line(Array.from({ length: 30 }, (_, i) => curve(i / 29 * n)), q > 0 ? "#2fae6b" : INK, 20);
  if (q > 0) for (let i = 0; i < 4; i++) { const v = (t * 1.1 + i / 4) % 1; dot(...curve(v), 20, i % 2 ? LIME : GOLD); }
  laptop(385, 740, .62 * k, 0, () => { c.fillStyle = "#fffaf1"; c.fillRect(0, 0, 760, 500); type("On and awake", 380, 285, 104); }); line([[-20, 925], [40, 925], [66, 916]], INK, 16); at(385, 1010, k, 0, () => { rr(-185, -46, 370, 92, 46, INK); bolt(-132, 0, .58, LIME); type("Plugged in", 26, 17, 52, WHITE); });
  phone(840, 740 + 700 * (1 - P), .6, .04, () => { c.fillStyle = q > 0 ? LIME : WHITE; c.fillRect(-238, -446, 476, 892); at(0, 0, q || .001, 0, () => { dot(0, -60, 130, INK); line([[-56, -58], [-14, -14], [62, -104]], LIME, 32); type("Linked", 0, 190, 118); }); });
}
function buzz(t) {
  const tp = t > T.tap, u = t - T.tap, b = t > T.ring && t < T.opts ? 1 : 0;
  fill(GOLD); c.fillStyle = "#ffc658"; for (let i = -1; i < 5; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) c.fillRect(i * 270, j * 270 - 100, 270, 270);   // the tablecloth
  plate(130, 420, .82, 0, t);
  if (b) for (let i = 0; i < 3; i++) { const v = ((t - T.ring) * 2.2 + i / 3) % 1; c.globalAlpha = 1 - v; ring(590, 700, 420 + 260 * v, INK, 16); } c.globalAlpha = 1;
  const k = pop(t, T.buzz), o = pop(t, T.opts);
  phone(590 + b * 14 * Math.sin(t * 120), 675 + 900 * (1 - k), .86, .05 + b * .035 * Math.sin(t * 105), () => {
    c.fillStyle = PINE; c.fillRect(-238, -446, 476, 892); type("1:15", 0, -270, 120, WHITE); const n = pop(t, T.ring);
    at(0, -120, n, 0, () => { rr(-216, -88, 432, 176, 40, WHITE); dot(-160, 0, 36, CORAL); type("?", -160, 20, 56, WHITE); type("Your AI asks", -106, -14, 44, INK, "left"); type("Dark or light?", -106, 40, 44, CORAL, "left"); });
    at(0, 90, o, 0, () => { const p = tp ? 1 - .1 * Math.exp(-9 * u) : 1; at(0, 0, p, 0, () => { rr(-216, -66, 432, 132, 66, INK); type("DARK", 26, 28, 80, LIME); moon(-128, 0, 32, LIME, INK); }); });
    at(0, 250, o, 0, () => { rr(-216, -66, 432, 132, 66, CREAM); type("LIGHT", 26, 28, 80); sun(-128, 0, 20, "#e8940a", t); });
  });
  if (t > w("buzz", 5) - .1) { const a = ease(t, w("buzz", 5) - .1, T.tap - w("buzz", 5) + .1); thumb(lerp(1050, 655, a), lerp(1500, 785, a), .95); }
  if (tp) { ring(610, 752, 900 * u, LIME, 60 * Math.max(0, 1 - u * 1.8)); wipe(610, 752, ease(t, w("buzz", 7) + .08, .4) ** 2, INK); const m = pop(t, w("buzz", 7) + .2); if (m > 0) { moon(540, 640, 200 * m, LIME, INK); for (let i = 0; i < 9; i++) dot(130 + i * 211 % 830, 330 + i * 317 % 660, 11 * m * (1 + .4 * Math.sin(t * 9 + i)), CREAM); } }
}
const prog = t => clamp((t - T.make) / (T.back - T.make - .12)) ;
function eat(t) {
  const b = ease(t, T.make, .28); fill(GOLD); c.fillStyle = "#ffc658"; for (let i = -1; i < 5; i++) for (let j = -1; j < 9; j++) if ((i + j) & 1) c.fillRect(i * 270, j * 270 - 100, 270, 270);
  const e = clamp((t - w("eat", 1) + .15) / (T.back - w("eat", 1))); plate(540, lerp(660, 415, b), lerp(1.2, .62, b), e, t);
  if (b > 0) { const y = lerp(2000, 625, b); c.fillStyle = INK; c.fillRect(-300, y, 1700, 2000); laptop(540, y + 235, .66, 0, () => site(760, 500, prog(t), 1, t, 500)); bar(540, y + 425 + 45, 900, prog(t), { back: PINE }); }
}
function back(t) {
  fill(INK); spots("#143639", t); const k = pop(t, T.back), r = t > T.ready, q = pop(t, T.ready); c.save(); const g = c.createRadialGradient(540, 680, 0, 540, 680, 800); g.addColorStop(0, "rgba(201,242,75,.42)"); g.addColorStop(1, "rgba(201,242,75,0)"); c.fillStyle = g; c.fillRect(-300, -300, 1700, 2600); c.restore();
  laptop(540, 640 - 26 * hit(t, T.ready, 7), lerp(.66, 1.0, k), 0, () => { c.translate(0, 0); site(760, 500, 1, 1, t); });
  bar(540, 1045, 900, 1, { back: PINE });
  if (r) { at(890, 385, q, .1, () => { dot(0, 0, 104, LIME); line([[-46, 4], [-12, 40], [52, -36]], INK, 28); }); for (let i = 0; i < 46; i++) { const u = t - T.ready, a = i * 2.4, v = 520 + i % 9 * 100; at(540 + Math.cos(a) * v * u, 620 + Math.sin(a) * v * u + 760 * u * u, 1, a + u * 8, () => i % 3 ? rr(-13, -20, 26, 40, 6, [CORAL, GOLD, SKY, LIME][i % 4]) : dot(0, 0, 15, [CORAL, GOLD, SKY, LIME][i % 4])); } }
}
async function real(t) {                                    // the two official clips, unaltered apart from the crop
  const cl = t > T.call; fill(cl ? CORAL : SKY); spots(cl ? "#ff6a4e" : "#96dafa", t); const k = pop(t, cl ? T.call : T.real);
  const img = cl ? await frame("mobile-1", Math.round(lerp(4, 40, clamp((t - T.call) / (T.awake - T.call))))) : await frame("mobile-2", Math.round(lerp(24, 48, clamp((t - T.real) / (T.call - T.real)))));
  const v = cl ? [70, 0, 1460, 1000] : [0, 0, 1600, 1000], W = 940, H = W * v[3] / v[2];
  at(540, 690 + 500 * (1 - k), k, cl ? .015 : -.015, () => { rr(-W / 2 - 22, -H / 2 - 22, W + 44, H + 44, 76, INK); clip(-W / 2, -H / 2, W, H, 56, () => c.drawImage(img, ...v, -W / 2, -H / 2, W, H)); });
  if (cl) at(240, 345, pop(t, w("real", 8) - .06), -.07, () => { rr(-170, -66, 340, 132, 66, LIME); type("Call it", 0, 28, 88); }); else at(270, 345, pop(t, w("real", 3) - .06), -.07, () => { rr(-200, -66, 400, 132, 66, INK); type("Real app", 0, 28, 88, LIME); });
}
function awake(t) {
  const s = t > T.stop, k = ease(t, T.stop, .2), p = lerp(.3, .62, clamp((t - T.awake) / (T.stop - T.awake))); fill(CREAM); spots("#ffe5bf", t); if (s) { c.globalAlpha = k; fill("#9db3b0"); c.globalAlpha = 1; }
  laptop(540, 680 + 20 * hit(t, T.stop + .15, 9), .98, 0, () => { site(760, 500, p, 1, t); }, { lid: 1 - .93 * k });
  if (!s) at(860, 385, pop(t, w("awake", 4) - .05), 0, () => { dot(0, 0, 100, INK); bolt(0, 0, 1.15, LIME); }); else for (let i = 0; i < 3; i++) { const u = ((t - T.stop) * .8 + i / 3) % 1; c.globalAlpha = (1 - u) * k; type("z", 640 + i * 40 + 90 * u, 820 - 330 * u, 90 + 90 * u, INK); } c.globalAlpha = 1;
  bar(540, 1045, 900, p, { col: s ? GREY : LIME, shake: 20 * hit(t, T.stop, 8) * Math.sin(t * 100) });
}
function cta(t) {
  if (t < T.key) { fill(INK); spots("#143639", t); const L = "XKZQWMRB"; for (let i = 0; i < 8; i++) { const a = pop(t, T.cta + i * .04), done = t > w("cta", 3) - .05 + i * .03, x = 540 + (i % 4 - 1.5) * 218, y = 560 + (i / 4 | 0) * 240; at(x, y, a * (1 + .1 * hit(t, w("cta", 3) - .05 + i * .03)), .04 * Math.sin(t * 6 + i), () => { rr(-98, -108, 196, 216, 40, done ? LIME : CREAM); type(done ? "?" : L[(Math.floor(t * 18) + i * 3) % 8], 0, 56, 160); }); } return; }
  fill(LIME); spots("#d6f771", t); const g = ease(t, T.dm, .3), n = Math.ceil(6 * clamp((t - w("cta", 5) + .06) / .38));
  at(540, lerp(660, 490, g), lerp(1, .86, g), 0, () => { type("Comment", 0, -150, 130); rr(-470, -100, 940, 230, 115, WHITE); type("POCKET".slice(0, n), -395, 72, 168, INK, "left"); const f = t > w("cta", 5) + .4; at(345, 15, f ? 1 + .25 * hit(t, w("cta", 5) + .4) : .9, 0, () => { dot(0, 0, 86, f ? CORAL : GREY); line([[0, 38], [0, -36]], WHITE, 20); line([[-32, -6], [0, -38], [32, -6]], WHITE, 20); }); });
  if (g > 0) at(540, 860 + 500 * (1 - pop(t, T.dm)), 1, -.015, () => { rr(-440, -135, 880, 270, 60, INK); dot(-320, 0, 70, CORAL); line([[-346, 0], [-326, 22], [-292, -22]], WHITE, 18); type("App name + link", -215, -14, 76, LIME, "left"); type("Setup, step by step", -215, 66, 62, WHITE, "left"); });
}
function send(t) {
  fill(SKY); spots("#96dafa", t); const k = pop(t, T.send), o = ease(t, T.only, .3), f = ease(t, w("send", 1) - .05, .5);
  at(800, 740, pop(t, w("send", 4) - .1), 0, () => { rr(-190, 120, 380, 460, 150, CORAL); dot(0, 0, 150, "#c98a5c"); rr(-155, -160, 310, 130, 65, "#3a2118"); for (const e of [-1, 1]) dot(e * 52, 6, 15, INK); line(o > .5 ? [[-34, 72], [34, 72]] : [[-44, 58], [-16, 78], [16, 78], [44, 58]], INK, 13); });
  if (o > 0) { ["hi AI", "thanks AI", "ok AI"].forEach((s, i) => at(300, 830 + 0 - i * 128 + 60, pop(t, T.only + i * .12), 0, () => { font(74); const W = c.measureText(s).width + 80; rr(-W / 2, -56, W, 112, 56, i % 2 ? INK : WHITE); type(s, 0, 24, 74, i % 2 ? LIME : INK); })); }
  at(lerp(260, 560, f), lerp(520, 385, f), k * (1 - .15 * f), -.12 + .12 * f, () => { rr(-330, -90, 660, 180, 90, INK); type("Your website", -280, 20, 58, WHITE, "left"); type("0%", 275, 24, 70, LIME, "right"); });
}
async function scene(t) {
  if (t < T.said) return hook(t); if (t < T.ask) return lift(() => said(t)); if (t < T.dark) return lift(() => ask(t)); if (t < T.chat) return ask(t); if (t < T.again) return build(t); if (t < T.buzz) return again(t); if (t < T.eat) return buzz(t);
  if (t < T.back) return lift(() => eat(t)); if (t < T.real) return lift(() => back(t)); if (t < T.awake) return real(t); if (t < T.cta) return lift(() => awake(t)); if (t < T.send) return cta(t); if (t < T.loop) return send(t); return hook(0);
}

// ---------- captions: every word appears as it is spoken; [line, first word, text, word numbers if a token covers more than one word]
const CH = [["hook", 0, "45 minutes gone.", [0, 2, 3]], ["hook", 4, "Your AI did nothing!"], ["said", 0, "You said, make my website."], ["said", 5, "Then you went to lunch."], ["ask", 0, "But it had 1 question."], ["ask", 5, "Dark, or light?"], ["build", 0, "See, this AI doesn't just chat."], ["build", 6, "It builds, on your laptop."], ["again", 0, "Now, same lunch."], ["again", 3, "But your phone is linked."], ["buzz", 0, "It buzzes."], ["buzz", 2, "Dark, or light?"], ["buzz", 5, "You tap dark."], ["eat", 0, "You eat."], ["eat", 2, "It builds."], ["back", 0, "You walk back,"], ["back", 3, "and your website is ready to check."], ["real", 0, "This is the real app."], ["real", 5, "You can even call it, and talk."], ["awake", 0, "Just keep your laptop awake,"], ["awake", 5, "or it stops."], ["cta", 0, "So what's it called?"], ["cta", 4, "Comment POCKET,"], ["cta", 6, "and I'll send you the setup."], ["send", 0, "Send this to a friend"], ["send", 5, "who only chats with AI."]]
  .map(([id, n, s, m]) => ({ s, ws: s.split(" "), ts: s.split(" ").map((_, j) => w(id, m ? m[j] : n + j) - .06), t: w(id, n) - .07 }));
const HOT = /^(45|nothing|website|lunch|1|Dark|light|chat|builds|linked|buzzes|dark|ready|real|call|awake|stops|called|POCKET|setup|friend|only)\W*$/;
const DARKBG = [[T.zero, T.said], [T.ask, T.dark], [T.again, T.link], [w("buzz", 7) + .25, T.eat], [T.make + .12, T.real], [T.call, T.awake], [T.cta, T.key]];
function words(t) {
  const lo = t >= T.loop, i = Math.max(0, CH.findLastIndex(x => t >= x.t)), n = lo ? CH[0] : CH[i], first = n === CH[0], split = t >= T.dark && t < T.chat, dk = !lo && DARKBG.some(([a, b]) => t >= a && t < b);
  let z = 112, rows; const wd = s => c.measureText(s).width; // one line if it fits, else two even ones
  font(z); const all = n.ws.map(wd), sp = z * .24, tot = a => a.reduce((x, y) => x + y, 0) + sp * (a.length - 1);
  if (tot(all) <= 930) rows = [[0, n.ws.length]]; else { let best = 1e9; for (let k = 1; k < n.ws.length; k++) { const m = Math.max(tot(all.slice(0, k)), tot(all.slice(k))); if (m < best) best = m, rows = [[0, k], [k, n.ws.length]]; } }
  const top = rows.length > 1 ? 1158 : 1205; const plate2 = !lo && (t >= T.said && t < T.ask || t >= T.buzz && t < w("buzz", 7) + .22 || t >= T.send); if (split) rr(140, 1105, 800, 142, 71, CORAL);
  if (plate2) { const W = Math.max(...rows.map(([a, b]) => tot(all.slice(a, b)))) + 90, H = rows.length > 1 ? 224 : 136; at(540, rows.length > 1 ? 1172 : 1170, .9 + .1 * pop(t, n.t), 0, () => rr(-W / 2, -H / 2, W, H, 44, INK)); }
  rows.forEach(([a, b], r) => { let x = 540 - tot(all.slice(a, b)) / 2; for (let j = a; j < b; j++) { const k = first ? 1 : pop(t, n.ts[j]), hot = HOT.test(n.ws[j]); font(z);
    at(x + all[j] / 2, top + r * 104, k, 0, () => type(n.ws[j], 0, 0, z, split ? WHITE : plate2 ? (hot ? LIME : WHITE) : dk ? (hot ? (t >= T.zero && t < T.said ? INK : t >= T.again && t < T.link || t >= T.call && t < T.awake ? "#fff08a" : LIME) : WHITE) : hot ? (t >= T.chat && t < T.again || t >= T.key && t < T.send ? "#b32508" : "#c62f12") : INK)); x += all[j] + sp; } });
}
const NOTE = [[0, "Acted story"], [T.real, "Official app clips"], [T.awake, "Acted story"], [T.cta, "@thelinuxdev"], [T.loop, "Acted story"]];
function note(t) { const s = NOTE.findLast(x => t >= x[0])[1]; font(32, 0); const W = c.measureText(s).width + 44; rr(540 - W / 2, 1300, W, 54, 27, "rgba(15,43,46,.85)"); type(s, 540, 1338, 32, WHITE, "center", 0); }

async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const cut = CUTS.findLast(x => t >= x), z = cut === undefined ? 1 : 1 + .06 * Math.exp(-10 * (t - cut));   // every cut lands with a small push
  c.save(); c.translate(540, 700); c.scale(z, z); c.translate(-540, -700); await scene(t); c.restore(); words(t); note(t);
}
window.renderAt = draw; window.cover = () => draw(E.hook + .05);
await Promise.all(["800 90px Bric", "600 30px Bric6"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
