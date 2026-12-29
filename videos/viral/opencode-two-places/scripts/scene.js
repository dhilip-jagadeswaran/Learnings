// Two places at once: home (orange) above, train (blue) below, one elastic ribbon between them. Every frame is a pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const INK = "#17130f", PAPER = "#fffaf0", ORANGE = "#ff8a2b", BLUE = "#6cc8ff", GREEN = "#2fd07f", DEEP = "#d94a00", SEA = "#0a62b5", SKIN = "#c98556";
const tl = await (await fetch("/timeline.json")).json();
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(w => w.t)])), END = tl.duration;
const w = (id, n) => S[id][n];

// ---------- maths
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (t, a, d = .3) => { const k = clamp((t - a) / d); return 1 - (1 - k) ** 3; };
const spring = u => u <= 0 ? 0 : 1 - Math.exp(-9 * u) * Math.cos(13 * u);
const keys = (t, k) => k.slice(1).reduce((v, [at, to], i) => v + (to - k[i][1]) * spring(t - at), k[0][1]);
const within = (t, a, b) => t >= a && t < b;
const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k)))})`; };

// ---------- drawing
const rr = (x, y, W, H, r, f, s, lw = 8) => { c.beginPath(); c.roundRect(x, y, W, H, r); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } };
const dot = (x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = f; c.fill(); };
const path = (pts, f, s, lw = 10) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.stroke(); } };
const type = (s, x, y, size, col = INK, align = "left", mono) => { c.font = mono ? `700 ${size}px Mono` : `800 ${size}px Bric`; c.letterSpacing = mono ? "0px" : `${-size * .025}px`; c.textAlign = align; c.textBaseline = "alphabetic"; c.fillStyle = col; c.fillText(s, x, y); return c.measureText(s).width; };
const at = (x, y, s, r, fn) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); };

// ---------- official clips, decoded when needed so eight workers stay small
const cache = new Map();
async function clip(name, n) {
  const k = `${name}/${String(n).padStart(3, "0")}`;
  if (!cache.has(k)) { if (cache.size > 6) { const o = cache.keys().next().value; cache.get(o).close(); cache.delete(o); } cache.set(k, await createImageBitmap(await (await fetch(`/clips/${k}.jpg`)).blob())); }
  return cache.get(k);
}
const load = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
const wordmark = await load("/media/wordmark.png");

// ---------- timing of the ribbon
const T = { drop: w("left", 6) - .06, name: w("alert", 0) - .05, fall: w("alert", 3), tap: w("tap", 5) + .06, home: w("tap", 7) - .06, type: w("type", 0) - .1, sent: w("type", 7) + .2, call: w("call", 0) - .08, ring: w("call", 2) - .05, talk: w("call", 4), how: w("how", 0) - .1, scan: w("how", 6) - .1, code: w("how", 4), bad: w("catch", 0) - .1, off: w("catch", 4), dead: w("catch", 9), cta: w("cta", 0) - .1, pocket: w("cta", 1), friend: w("cta", 8) - .08, loop: END - .85 };
const mid = t => keys(t, [[0, 1000], [w("left", 0) - .06, 1110], [T.drop, 560], [T.name, 640], [T.fall, 540], [w("tap", 0) - .1, 450], [T.home, 1090], [T.type, 500], [T.call, 640], [T.how, 1095], [T.bad, 660], [T.cta, 700], [T.friend, 600], [T.loop, 1000]]);
const thick = t => keys(t, [[0, 190], [T.name, 330], [T.fall, 180], [T.pocket - .1, 400], [T.friend, 190]]);
const homeCol = t => t > T.cta ? mix("#3a3430", ORANGE, ease(t, T.cta, .25)) : t > T.off ? mix(ORANGE, "#3a3430", ease(t, T.off, .12)) : t > T.type ? mix(GREEN, ORANGE, ease(t, T.type, .25)) : ORANGE;
const outCol = t => t > T.cta ? mix("#77818a", BLUE, ease(t, T.cta, .25)) : t > T.dead ? mix(BLUE, "#77818a", ease(t, T.dead, .2)) : BLUE;

function ribbon(t) {
  const L = mid(t), H = thick(t), v = (mid(t + .012) - mid(t - .012)) / .024, sag = clamp(-v * .035, -120, 120);
  const jolt = t < 1.3 ? Math.exp(-7 * Math.max(0, t - w("hook", 3))) * (t > w("hook", 3) ? 34 : 0) : 0;
  const talk = ease(t, T.talk - .1, .2) * (1 - ease(t, T.how - .2, .2));
  const edge = (x, s) => L + s * H / 2 + sag * Math.sin(Math.PI * x / 1080) + jolt * Math.sin(x / 60 + t * 90) + talk * (s < 0 ? 30 : 24) * Math.sin(x / 74 - t * 15 * s) * (.45 + .55 * Math.abs(Math.sin(t * 9 + x / 300)));
  return { L, H, top: x => edge(x, -1), bot: x => edge(x, 1) };
}
const line = f => Array.from({ length: 55 }, (_, i) => [i * 20, f(i * 20)]);

// ---------- home
function laptop(x, y, W, screen, on = 1) {   // y = desk height, W = screen width
  const H = W * .6;
  rr(x - W / 2 - 14, y - H - 44, W + 28, H + 26, 26, INK);
  c.save(); c.beginPath(); c.roundRect(x - W / 2, y - H - 30, W, H, 14); c.clip();
  c.fillStyle = on ? PAPER : "#0c0b0a"; c.fillRect(x - W / 2, y - H - 30, W, H);
  if (on) { c.translate(x - W / 2, y - H - 30); c.scale(W / 1000, W / 1000); screen(); }
  c.restore();
  path([[x - W / 2 - 60, y], [x - W / 2 - 14, y - 20], [x + W / 2 + 14, y - 20], [x + W / 2 + 60, y]], "#fff"); rr(x - W / 2 - 60, y - 6, W + 120, 12, 6, INK);
}
const button = (x, y, W, s, bg, fg, k = 1) => at(x + W / 2, y + 65, k, 0, () => { rr(-W / 2, -65, W, 130, 34, bg, INK, 7); type(s, 0, 24, 70, fg, "center"); });
const ask = t => () => {
  c.fillStyle = "#ffd9b5"; c.fillRect(0, 0, 1000, 118); type("AI coding agent", 44, 80, 54); const b = Math.sin(t * 9) > 0; dot(920, 60, 24, b ? DEEP : "#fff");
  type("Can I change", 54, 236, 92); type("price.ts?", 54, 336, 92, DEEP);
  button(54, 410, 420, "Allow", INK, "#fff", 1 + .05 * Math.max(0, Math.sin(t * 7))); button(520, 410, 420, "Reject", "#fff", INK);
};
const passed = t => () => {
  c.fillStyle = "#c9f5dd"; c.fillRect(0, 0, 1000, 600);
  const k = spring(t - w("tap", 9)); at(180, 300, k, 0, () => { dot(0, 0, 115, INK); path([[-50, 4], [-14, 42], [56, -36]], null, GREEN, 26); });
  type(`${Math.round(15 * ease(t, w("tap", 7), .75))} of 15`, 350, 295, 150); type("tests pass", 354, 395, 92, "#0c7a45");
};
const working = t => () => { type("Your session", 54, 120, 76); for (let i = 0; i < 4; i++) rr(54, 190 + i * 90, (300 + 420 * Math.abs(Math.sin(i * 2.1 + 1))) * ease(t % 1.6, i * .25, .3), 44, 22, i % 2 ? "#ffc48e" : INK); };
const steered = t => () => { working(t)(); if (t > T.sent) at(500, 380, spring(t - T.sent), 0, () => { rr(-440, -110, 880, 220, 60, SEA); type("Which tests cover VIP?", 0, 26, 78, "#fff", "center"); }); };

function lamp(x, y, s, on = 1) { at(x, y, s, 0, () => { rr(-70, -16, 140, 16, 8, INK); path([[0, -10], [-50, -190], [60, -330]], null, INK, 16); at(60, -330, 1, .5, () => { path([[-34, -30], [34, -30], [90, 70], [-90, 70]], on ? PAPER : "#5b534c", INK, 8); }); }); }
function plant(x, y, s, t) { at(x, y, s, 0, () => { for (const a of [-.7, -.25, .2, .65]) at(0, -100, 1, a + .04 * Math.sin(t * 2 + a), () => { c.beginPath(); c.ellipse(0, -100, 30, 105, 0, 0, 7); c.fillStyle = "#0f7f4d"; c.fill(); }); path([[-62, -112], [62, -112], [44, 0], [-44, 0]], DEEP, INK, 8); }); }

function home(t, R) {
  const y = R.top(540), on = !(t > T.off && t < T.cta);
  c.fillStyle = homeCol(t); c.fillRect(0, 0, 1080, 1920);
  if (within(t, T.home, T.type + .3)) { const k = ease(t, T.home, .45); dot(540, y - 300, 1500 * k, mix(GREEN, ORANGE, ease(t, T.type, .25))); }
  if (within(t, T.how, T.bad)) return pair(t, y);
  const W = keys(t, [[0, 720], [w("left", 0) - .06, 860], [T.drop, 420], [T.name, 400], [w("tap", 0) - .1, 330], [T.home, 880], [T.type, 420], [T.call, 440], [T.bad, 500], [T.cta, 400], [T.friend, 420], [T.loop, 720]]);
  const big = W / 720;
  if (t > T.drop && t < T.loop && !within(t, T.home, T.type)) { lamp(150, R.top(150), .85, on); plant(940, R.top(940), .85, t); }
  else if (!within(t, T.home, T.type)) { rr(110, y - W * .6 - 330, 250, 210, 18, on ? PAPER : "#5b534c", INK, 10); path([[235, y - W * .6 - 326], [235, y - W * .6 - 124]], null, INK, 8); at(870, y - W * .6 - 225, 1, 0, () => { dot(0, 0, 92, INK); dot(0, 0, 78, on ? PAPER : "#5b534c"); path([[0, 0], [0, -50]], null, INK, 9); path([[0, 0], [54 * Math.cos(t * 5), 54 * Math.sin(t * 5)]], null, DEEP, 7); }); }
  const scr = within(t, T.home, T.type) ? passed(t) : within(t, T.type, T.bad) ? steered(t) : within(t, T.bad, T.loop) ? working(t) : ask(t);
  const shake = within(t, w("hook", 3), w("hook", 3) + .45) ? 14 * Math.sin(t * 80) * (1 - (t - w("hook", 3)) / .45) : 0;
  at(540 + shake, y, 1, 0, () => laptop(0, 0, W, scr, on));
  if (within(t, w("tap", 9), T.type)) for (let i = 0; i < 34; i++) { const u = t - w("tap", 9), a = i * 2.4, v = 420 + i % 7 * 90; at(540 + Math.cos(a) * v * u * 1.3, y - 420 + Math.sin(a) * v * u + 620 * u * u, 1, a + u * 7, () => rr(-13, -20, 26, 40, 6, [PAPER, INK, ORANGE, "#ffd84d"][i % 4])); }
}

// a made-up pattern, never a pairing code
const cells = Array.from({ length: 17 * 17 }, (_, i) => { const x = i % 17, y = i / 17 | 0, f = (a, b) => { const d = Math.max(Math.abs(x - a), Math.abs(y - b)); return d < 5 ? (d === 3 || d < 2 ? 1 : 0) : -1; }; for (const [a, b] of [[3, 3], [13, 3], [3, 13]]) { const v = f(a, b); if (v >= 0 && Math.abs(x - a) < 4 && Math.abs(y - b) < 4) return v; } const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h) > .5 ? 1 : 0; });
function pair(t, y) {
  const k = spring(t - T.how), X = 80, Y = y - 760 * k, cmd = "opencode pair --remote", n = Math.round(cmd.length * clamp((t - w("how", 0) - .15) / 1));
  rr(X, Y, 920, 720, 34, INK); [ORANGE, "#ffd84d", GREEN].forEach((f, i) => dot(X + 52 + i * 44, Y + 48, 14, f)); type("Your computer", 940, Y + 62, 38, "#cfc6bb", "right");
  type("$ " + cmd.slice(0, n), X + 40, Y + 172, 57, "#fff", "left", 1);
  if (n < cmd.length || Math.sin(t * 12) > 0) rr(X + 46 + (n + 2) * 34.2, Y + 126, 26, 56, 3, ORANGE);
  const q = spring(t - T.code - .12), z = 20; if (q > 0) at(540, Y + 490, q, 0, () => { rr(-192, -192, 384, 384, 20, "#fff"); cells.forEach((v, i) => { if (v) { c.fillStyle = INK; c.fillRect(-170 + i % 17 * z, -170 + (i / 17 | 0) * z, z + .5, z + .5); } }); });
}

// ---------- outside
function person(x, y, s, t, mood = 0, shirt = "#ffd84d", hair = INK) {
  at(x, y, s, .02 * Math.sin(t * 6), () => {
    rr(-120, 78, 240, 260, 90, shirt); rr(-30, 40, 60, 70, 20, SKIN); dot(0, 0, 82, SKIN);
    c.beginPath(); c.arc(0, -14, 88, Math.PI, 0); c.quadraticCurveTo(50, -52, -88, -14); c.fillStyle = hair; c.fill();
    const b = t % 2.3 < .1 ? .15 : 1; for (const e of [-30, 32]) { c.beginPath(); c.ellipse(e, 10, 8, 11 * b, 0, 0, 7); c.fillStyle = INK; c.fill(); }
    path([[-44, -14 - mood * 4], [-18, -18 - mood * 12]], null, INK, 7); path([[18, -18 - mood * 12], [46, -14 - mood * 4]], null, INK, 7);
    c.beginPath(); mood ? c.arc(0, 60, 17, Math.PI, 0) : c.arc(0, 38, 22, .2, Math.PI - .2); c.strokeStyle = INK; c.lineWidth = 7; c.stroke();
  });
}
function train(x, y, s, t, mood, friend) {   // y = rail
  at(x, y + 3 * Math.sin(t * 21), s, 0, () => {
    for (const X of [-430, -270, 270, 430]) { dot(X, -34, 44, INK); at(X, -34, 1, t * 14, () => path([[-24, 0], [24, 0]], null, PAPER, 10)); }
    rr(-600, -470, 1200, 410, 60, PAPER, INK, 12); c.fillStyle = DEEP; c.fillRect(-594, -160, 1188, 44);
    [-430, -145, 145, 430].forEach((X, i) => {
      c.save(); c.beginPath(); c.roundRect(X - 115, -420, 230, 230, 34); c.fillStyle = "#bfe6ff"; c.fill(); c.clip();
      if (i === 1) person(X, -290, .92, t, mood); if (i === 2 && friend) at(X, -290, spring(t - T.friend - .1), 0, () => person(0, 0, .92, t + 1, 0, GREEN, "#6b2d12"));
      c.restore(); rr(X - 115, -420, 230, 230, 34, null, INK, 10);
    });
    type("@thelinuxdev", 0, -76, 44, INK, "center");
  });
}
function land(t, rail) {
  dot(860, rail - 560, 95, "#fff3b8");
  const hill = (sp, h, W, f) => { for (let i = -1; i < 4; i++) { const x = ((i * W - t * sp) % (W * 4) + W * 4) % (W * 4) - W; c.beginPath(); c.ellipse(x, rail, W * .75, h, 0, Math.PI, 0); c.fillStyle = f; c.fill(); } };
  hill(130, 330, 520, "#48aeea"); hill(330, 190, 430, "#2b92d4");
  c.fillStyle = "#1c6fae"; c.fillRect(0, rail, 1080, 1920); c.fillStyle = INK; c.fillRect(0, rail, 1080, 14);
  for (let i = 0; i < 12; i++) { const x = ((i * 110 - t * 900) % 1320 + 1320) % 1320 - 120; rr(x, rail + 14, 60, 22, 4, INK); }
}
const poles = (t, rail) => { const x = 1400 - (t * 1500) % 3000; c.fillStyle = INK; c.fillRect(x, rail - 900, 26, 1000); c.fillRect(x - 70, rail - 760, 166, 18); };

function phone(x, y, W, H, screen, tilt = 0) {
  at(x, y, 1, tilt, () => { rr(-W / 2, 0, W, H, 105, INK); rr(-W / 2 - 8, 250, 10, 120, 4, INK); c.save(); c.beginPath(); c.roundRect(-W / 2 + 18, 18, W - 36, H - 36, 88); c.clip(); c.fillStyle = "#000"; c.fillRect(-W / 2, 0, W, H); c.translate(-W / 2 + 18, 18); screen(W - 36, H - 36); c.restore(); });
}
function thumb(x, y, press) { at(x, y, 1 - .05 * press, -.32, () => { rr(-88, -70, 176, 1100, 88, SKIN, INK, 10); rr(-52, -48, 104, 92, 46, "#efc3a0"); }); }
const crop = (img, sx, sy, sw, dw, dy, end = img.height) => { const k = dw / sw; c.save(); c.beginPath(); c.rect(0, dy, dw, (end - sy) * k); c.clip(); c.drawImage(img, -sx * k, dy - sy * k, img.width * k, img.height * k); c.restore(); };

async function outside(t, R) {
  const b = R.bot(540), rail = keys(t, [[0, 1610], [T.drop, 1500], [T.cta, 1710], [T.friend, 1420], [T.loop, 1610]]), s = keys(t, [[0, .8], [T.drop, 1.55], [T.cta, .8], [T.friend, 1.5], [T.loop, .8]]);
  const tx = keys(t, [[0, 540], [T.drop, 700], [T.cta, 540], [T.friend, 540], [T.loop, 540]]);
  c.fillStyle = outCol(t); c.fillRect(0, 0, 1080, 1920);
  land(t, rail); train(tx, rail, s, t, t > T.cta && t < T.loop ? 0 : 1, t > T.friend && t < T.loop + .15); poles(t, rail);

  if (within(t, T.name, w("tap", 0) - .1)) {              // the question falls through the ribbon and lands on the phone
    const up = spring(t - T.fall - .1), y = lerp(2000, b + 110, up);
    phone(540, y, 820, 1500, (W) => { c.fillStyle = SEA; c.fillRect(0, 0, W, 1500); rr(W / 2 - 95, 26, 190, 50, 25, "#000"); type("09:41", W / 2, 250, 150, "#fff", "center"); }, .05 * (1 - up));
    const f = clamp((t - T.fall - .12) / (w("alert", 9) - T.fall - .12)), fall = f * f, hit = spring(t - w("alert", 9));
    if (t > T.fall) at(540, lerp(b - 190, y + 420, fall), .82 + .18 * hit, (1 - fall) * -.12, () => alertCard());
  }
  if (within(t, w("tap", 0) - .1, T.home + .5)) {         // official clip: the change, then Allow
    const out = ease(t, T.home, .4), n = Math.round(lerp(24, 45, clamp((t - w("tap", 0)) / 1))), img = await clip("mobile-2", n), z = ease(t, w("tap", 3), .7), sw = lerp(1600, 1000, z), sx = 0, sy = 380 * z, press = within(t, T.tap - .08, T.tap + .14) ? 1 : 0;
    const y = b + 96 + 1300 * out, W = 924, k = W / sw, bx = 78 + (400 - sx) * k, by = y + 18 + 100 + (842 - sy) * k;
    phone(540, y, 960, 1600, () => { crop(img, sx, sy, sw, W, 100); rr(W / 2 - 95, 26, 190, 50, 25, "#0b0b0b"); if (t > T.tap) { const g = spring(t - T.tap); at((400 - sx) * k, 100 + (842 - sy) * k, .9 + .1 * g, 0, () => { rr(-365 * k, -100 * k, 730 * k, 200 * k, 50 * k, GREEN); type("Allowed", 0, 20, 62, INK, "center"); }); } });
    if (t > T.tap) { const u = (t - T.tap) / .45; if (u < 1) { c.beginPath(); c.arc(bx, by, 60 + 330 * u, 0, 7); c.strokeStyle = GREEN; c.lineWidth = 34 * (1 - u); c.stroke(); } }
    thumb(lerp(980, bx + 70, ease(t, w("tap", 3), .45)), lerp(2050, by + 60, ease(t, w("tap", 3), .45)) + (t > T.tap + .14 ? 900 * ease(t, T.tap + .14, .4) : 0), press);
  }
  if (within(t, T.type, T.call + .35)) {                  // official clip: typing a new question
    const k = spring(t - T.type), out = ease(t, T.call, .3), n = Math.round(lerp(20, 45, clamp((t - w("type", 2)) / (w("type", 7) + .1 - w("type", 2))))), img = await clip("mobile-3", n);
    phone(540, lerp(1950, b + 96, k) + 1500 * out, 960, 1600, W => { const sw = lerp(1130, 1600, ease(t, w("type", 5), .5)), ky = 100 + 1000 * W / sw + 24; crop(img, 0, 0, sw, W, 100); [10, 9, 7].forEach((n, row) => { for (let i = 0; i < n; i++) { const hot = t > w("type", 2) && t < w("type", 7) && (Math.floor(t * 11) * 7 + 3) % 26 === row * 10 + i; rr(W / 2 + (i - n / 2) * 88 + 6, ky + row * 128, 76, 108, 16, hot ? BLUE : "#3a3d42"); } }); rr(W / 2 - 95, 26, 190, 50, 25, "#0b0b0b"); });
    if (t > T.sent - .25 && t < T.sent + .05) { const u = ease(t, T.sent - .25, .3); at(540, lerp(b + 640, b - 60, u), lerp(1, .5, u), 0, () => { rr(-400, -70, 800, 140, 60, SEA, "#fff", 8); type("Which tests cover VIP?", 0, 24, 68, "#fff", "center"); }); }
  }
  if (within(t, T.call, T.how + .35)) {                   // hands full, then the official call clip
    const a = spring(t - T.call - .05), g = ease(t, T.ring, .28);
    at(290 - 700 * g, lerp(2100, b + 560, a), 1.5, -.12 + .05 * Math.sin(t * 7), () => { path([[-95, -150], [95, -150], [68, 150], [-68, 150]], PAPER, INK, 9); rr(-110, -188, 220, 46, 16, DEEP, INK, 9); path([[-88, -60], [88, -60], [76, 60], [-76, 60]], DEEP); });
    at(780 + 700 * g, lerp(2200, b + 600, spring(t - T.call - .14)), 1.5, .1 + .05 * Math.sin(t * 7 + 1), () => { c.beginPath(); c.arc(0, -130, 62, Math.PI, 0); c.strokeStyle = INK; c.lineWidth = 16; c.stroke(); path([[-130, -130], [130, -130], [112, 170], [-112, 170]], "#ffd84d", INK, 9); });
    if (t > T.ring) { const k = spring(t - T.ring), out = ease(t, T.how, .3), n = Math.round(lerp(82, 108, clamp((t - T.talk) / 1.2))), img = await clip("mobile-portrait", n);
      phone(540, lerp(1950, b + 110, k) + 1500 * out, 960, 1600, W => { crop(img, 40, 440, 980, W, 96, 1062); for (let i = 0; i < 15; i++) { const v = 40 + 250 * ease(t, T.talk - .1, .2) * Math.abs(Math.sin(t * 8 + i * 1.3) * Math.sin(t * 3.1 + i * .7)); rr(W / 2 + (i - 7) * 54 - 16, 930 - v / 2, 32, v, 16, i % 3 ? BLUE : ORANGE); } rr(W / 2 - 95, 26, 190, 50, 25, "#0b0b0b"); }, .012 * Math.sin(t * 40) * (1 - ease(t, T.ring + .3, .3))); }
  }
  if (within(t, T.bad, T.cta + .35)) {                    // the phone loses its computer
    const k = spring(t - T.bad), out = ease(t, T.cta, .3), d = ease(t, T.dead, .15);
    phone(540, lerp(1950, b + 90, k) + 1500 * out, 700, 1400, (W) => { c.fillStyle = mix(SEA, "#15171a", d); c.fillRect(0, 0, W, 1500); rr(W / 2 - 80, 26, 160, 46, 23, "#000");
      if (!d) { type("Your session", W / 2, 200, 74, "#fff", "center"); for (let i = 0; i < 3; i++) rr(70, 260 + i * 90, 200 + 330 * Math.abs(Math.sin(i * 2 + t * 2)), 46, 23, i % 2 ? BLUE : "#fff"); }
      else at(W / 2, 215, spring(t - T.dead), 0, () => { path([[-70, -70], [70, 70]], null, "#ff6b5e", 34); path([[70, -70], [-70, 70]], null, "#ff6b5e", 34); type("Computer offline", 0, 170, 68, "#fff", "center"); }); });
  }
  if (within(t, T.pocket, T.friend + .3)) {               // what the comment gets you
    const k = spring(t - w("cta", 4)), out = ease(t, T.friend, .25);
    at(540, lerp(b - 260, b + 210, clamp(k, 0, 1.1)) + 1400 * out, 1, 0, () => { rr(-410, -140, 820, 280, 48, "#fff", INK, 9); [["Setup steps", -40], ["Safety checklist", 74]].forEach(([s, y]) => { dot(-330, y - 24, 32, GREEN); path([[-345, y - 24], [-334, y - 12], [-314, y - 38]], null, INK, 9); type(s, -270, y, 72); }); });
  }
  if (within(t, w("cta", 9), T.loop)) { const u = ease(t, w("cta", 9), .85), x = lerp(320, 760, u), y = 800 - 90 * Math.sin(Math.PI * u); at(x, y, 1.1 * (1 - ease(t, w("cta", 12) + .5, .2)), lerp(-.5, .5, u), () => path([[-70, -10], [80, -60], [20, 70], [-6, 18]], "#fff", INK, 9)); }
}
function alertCard() { rr(-370, -120, 740, 240, 54, "#fff", INK, 8); rr(-336, -70, 130, 130, 32, INK); path([[-300, -32], [-272, -4], [-300, 24]], null, "#fff", 13); path([[-262, 26], [-236, 26]], null, "#fff", 13); type("Your AI needs a yes", -176, -8, 54); type("Change price.ts?", -176, 62, 50, SEA); }
function scanner(t, R) {                                   // drawn on the home side, so the ribbon and its words stay in front
  if (!within(t, T.scan, T.bad + .3)) return;
  const y = R.top(540) - 270, k = spring(t - T.scan), out = ease(t, T.bad, .25), ok = spring(t - w("how", 8) - .12), Y = lerp(1500, y - 256, k) + 1500 * out;
  c.save(); c.beginPath(); c.roundRect(290, Y, 500, 1100, 80); c.roundRect(312, Y + 22, 456, 700, 60); c.fillStyle = INK; c.fill("evenodd"); c.restore();
  const G = ok > 0 ? GREEN : ORANGE; for (const [a, d] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) path([[540 + a * 206, Y + 256 + d * 146], [540 + a * 206, Y + 256 + d * 206], [540 + a * 146, Y + 256 + d * 206]], null, G, 20);
  if (ok > 0) at(540, Y + 256, ok, 0, () => { dot(0, 0, 130, GREEN); path([[-56, 4], [-16, 46], [62, -42]], null, INK, 28); });
}

// ---------- words live inside the ribbon. Orange words belong to home, blue words to outside
const CH = [["hook", 0, "Your AI is stuck.", { 3: DEEP }], ["hook", 4, "Can 1 tap help?", { 1: SEA, 2: SEA }], ["left", 0, "It needs a yes", { 3: DEEP }], ["left", 4, "from you,"], ["left", 6, "but you're on a train.", { 4: SEA }], ["alert", 0, null], ["alert", 3, "It sends the question", { 3: DEEP }], ["alert", 7, "to your phone.", { 2: SEA }],
  ["tap", 0, "You see the change,", { 3: SEA }], ["tap", 4, "tap allow,", { 1: SEA }], ["tap", 6, "and at home", { 2: DEEP }], ["tap", 9, "it keeps going.", { 1: "#0c7a45", 2: "#0c7a45" }], ["type", 0, "Got another question?"], ["type", 3, "Just type it", { 1: SEA }], ["type", 6, "from here."],
  ["call", 0, "Hands full?"], ["call", 2, "Call it,", { 0: SEA }], ["call", 4, "and it talks back.", { 2: DEEP, 3: DEEP }], ["how", 0, "To connect,"], ["how", 2, "run one command,", { 2: DEEP }], ["how", 5, "then scan the code.", { 1: SEA }],
  ["catch", 0, "But switch the"], ["catch", 3, "computer off,", { 0: DEEP, 1: DEEP }], ["catch", 5, "and your phone", { 2: SEA }], ["catch", 8, "has nothing", { 1: DEEP }], ["catch", 10, "to control."], ["cta", 0, null], ["cta", 8, "Send this to a friend", { 4: SEA }], ["cta", 13, "who codes with AI.", { 3: DEEP }]].map(([id, n, s, col = {}]) => ({ id, n, s, col, t: w(id, n) }));
function words(t, R) {
  const now = t > T.loop + .25 ? CH[0] : CH.findLast(x => t >= x.t - .07) || CH[0], y = x => (R.top(x) + R.bot(x)) / 2;
  if (now.id === "alert" && !now.s) { type("This is", 540, y(540) - 72, 72, INK, "center"); const k = spring(t - w("alert", 2) + .05), W = 760 * k; if (k > 0) c.drawImage(wordmark, 540 - W / 2, y(540) - 36, W, W * wordmark.height / wordmark.width); return; }
  if (now.id === "cta" && !now.s) {
    type("Comment", 540, y(540) - 98, 76, INK, "center"); const n = clamp(Math.floor((t - T.pocket + .06) / .06) + 1, 0, 6), P = "POCKET".slice(0, t < T.pocket - .06 ? 0 : n); c.font = "800 212px Bric"; c.letterSpacing = "-5px"; const W = c.measureText("POCKET").width; type(P, 540 - W / 2, y(540) + 78, 212, DEEP);
    if (t > w("cta", 2) - .05) type("and I'll send you the setup.", 540, y(540) + 158, 60, INK, "center"); return;
  }
  const ws = now.s.split(" "); let size = 124; const meas = () => { c.font = `800 ${size}px Bric`; c.letterSpacing = `${-size * .025}px`; return ws.map(x => c.measureText(x).width); };
  let m = meas(), gap = () => size * .22, tot = () => m.reduce((a, b) => a + b, 0) + gap() * (ws.length - 1); while (tot() > 940) { size -= 2; m = meas(); }
  let x = 540 - tot() / 2; const first = now === CH[0];
  ws.forEach((s, i) => { const k = first ? 1 : spring((t - S[now.id][now.n + i] + .07) * 1.5), X = x + m[i] / 2; if (k > 0) type(s, x, y(X) + size * .33 + (1 - k) * 170, size, now.col[i] || INK); x += m[i] + gap(); });
}
const TAB = [[0, "Home screen recreated"], [w("left", 0) - .1, "When set to ask first"], [T.name, "Open source"], [T.fall, "Alert recreated. Turn on alerts in the app"], [w("tap", 0) - .1, "Official clip, animation added"], [T.home, "Home screen recreated"], [T.type, "Official clip, animation added"], [T.call, "Official clip, animation added. You start the call"], [T.how, "Example code. Install OpenCode and the app first"], [T.bad, "Screens recreated"], [T.cta, "@thelinuxdev"], [T.friend, ""], [T.loop, "Home screen recreated"]];
function tab(t, R) { const [a, s] = TAB.findLast(x => t >= x[0]); if (!s) return; c.font = "700 34px Bric"; c.letterSpacing = "0px"; const W = c.measureText(s).width + 56, y = R.bot(65 + W / 2) - 12, k = t < .5 ? 1 : ease(t, a + .1, .22); rr(65, y - 70 * (1 - k), W, 72, [0, 0, 24, 24], PAPER, INK, 8); c.font = "700 34px Bric"; c.textAlign = "left"; c.fillStyle = INK; c.fillText(s, 93, y - 70 * (1 - k) + 50); }

async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); const R = ribbon(t);
  await outside(t, R);
  c.save(); c.beginPath(); line(R.top).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineTo(1080, 0); c.lineTo(0, 0); c.clip(); home(t, R); scanner(t, R); c.restore();
  tab(t, R);
  path([...line(R.top), ...line(R.bot).reverse()], PAPER); path(line(R.top), null, INK, 10); path(line(R.bot), null, INK, 10);
  c.save(); c.beginPath(); [...line(R.top), ...line(R.bot).reverse()].forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.clip(); words(t, R); c.restore();
}
window.renderAt = draw;
window.cover = () => draw(.3);
await Promise.all(["800 90px Bric", "700 30px Bric", "700 50px Mono"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
