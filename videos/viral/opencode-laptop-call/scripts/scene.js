// The laptop picked up: one phone call against a countdown. Every cut goes to whoever is speaking. Pure function of t.
const cv = document.querySelector("canvas"), c = cv.getContext("2d");
const NIGHT = "#17123a", DEEP = "#0c0922", VIO = "#5b45e0", YEL = "#ffd02e", RED = "#ff3d3d", MINT = "#3be6a0", WHITE = "#ffffff", INK = "#120e2b", SKIN = "#b97346";
const get = async u => (await fetch(u)).json(), tl = await get("/timeline.json"), env = await get("/env.json");
const S = Object.fromEntries(tl.lines.map(l => [l.id, l.words.map(x => x.t)])), E = Object.fromEntries(tl.lines.map(l => [l.id, l.end])), END = tl.duration;
const w = (id, n) => S[id][n], amp = t => env[clamp(Math.round(t * 16000 / 266), 0, env.length - 1)] || 0;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (t, a, d = .3) => 1 - (1 - clamp((t - a) / d)) ** 3, within = (t, a, b) => t >= a && t < b;
const pop = (t, a) => { const u = t - a; return u <= 0 ? 0 : 1 - Math.exp(-11 * u) * Math.cos(17 * u); };
const rr = (x, y, W, H, r, f) => { c.beginPath(); c.roundRect(x, y, W, H, r); c.fillStyle = f; c.fill(); };
const dot = (x, y, r, f) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fillStyle = f; c.fill(); };
const ring = (x, y, r, f, lw) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.strokeStyle = f; c.lineWidth = lw; c.stroke(); };
const stroke = (pts, f, lw) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = f; c.lineWidth = lw; c.lineCap = c.lineJoin = "round"; c.stroke(); };
const at = (x, y, s, r, fn) => { if (s <= 0) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); };
const font = (z, mono) => { c.font = mono ? `700 ${z}px Mono` : `900 ${z}px Frank`; c.letterSpacing = mono ? "0px" : `${-z * .03}px`; };
const type = (s, x, y, z, f = WHITE, al = "center", mono) => { font(z, mono); c.textAlign = al; c.textBaseline = "alphabetic"; c.fillStyle = f; c.fillText(s, x, y); };
const fill = f => { c.fillStyle = f; c.fillRect(-200, -200, 1500, 2400); };
const glow = (x, y, r, f, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, f); g.addColorStop(1, f + "00"); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-200, -200, 1500, 2400); c.globalAlpha = 1; };
const handset = (z, f, r = 0) => at(0, 0, z, r, () => { c.beginPath(); c.arc(0, 62, 100, Math.PI * 1.2, Math.PI * 1.8); c.strokeStyle = f; c.lineWidth = 34; c.lineCap = "butt"; c.stroke(); for (const s of [-1, 1]) at(s * 78, 6, 1, s * .55, () => rr(-28, -26, 56, 62, 14, f)); });

const cache = new Map();
async function clip(name, n) {
  const k = `${name}/${String(n).padStart(3, "0")}`;
  if (!cache.has(k)) { if (cache.size > 6) { const o = cache.keys().next().value; cache.get(o).close(); cache.delete(o); } cache.set(k, await createImageBitmap(await (await fetch(`/clips/${k}.jpg`)).blob())); }
  return cache.get(k);
}
const wordmark = new Image(); wordmark.src = "/media/wordmark.png"; await wordmark.decode();

// ---------- cuts
const T = { demo: w("setup", 0) - .06, ten: w("setup", 4) - .04, home: w("setup", 6) - .06, dial: w("dial", 0) - .08, tap: w("dial", 2), ring: E.dial + .22, pick: w("hi", 0) - .42, you: w("you", 0) - .1, found: w("found", 0) - .22, file: w("found", 6) - .08, ok: w("found", 8) - .08, ask: w("ask", 0) - .1, yes: w("yes", 0) - .06, wait: E.yes + .12, fixed: w("fixed", 0) - .06, real: w("real", 0) - .12, name: w("real", 5) - .08, cmd: w("cmd", 0) - .12, scan: w("cmd", 2), off: w("off", 0) - .12, dead: w("off", 5), cta: w("cta", 0) - .12, key: w("cta", 1) - .05, send: w("cta", 5) - .08, loop: END - .32 };
const CUTS = [T.demo, T.dial, T.ring, T.you, T.found, T.ask, T.yes, T.wait, T.real, T.cmd, T.off, T.cta, T.loop];

// ---------- the countdown: story time, squeezed
const CLOCK = [[T.ten, 600], [T.ring, 588], [T.pick, 571], [T.you, 560], [T.found, 431], [T.ok, 262], [T.ask, 247], [T.yes, 247], [T.wait, 236], [T.fixed, 41]];
const secs = t => { if (t <= CLOCK[0][0]) return 600; for (let i = 1; i < CLOCK.length; i++) if (t < CLOCK[i][0]) return lerp(CLOCK[i - 1][1], CLOCK[i][1], (t - CLOCK[i - 1][0]) / (CLOCK[i][0] - CLOCK[i - 1][0])); return 41; };
const clockText = t => { const s = Math.ceil(secs(t)); return `${s / 60 | 0}:${String(s % 60).padStart(2, "0")}`; };
function timer(t) {
  if (!within(t, T.ten, T.real)) return;
  const k = ease(t, T.home - .1, .35), z = pop(t, T.ten), done = t > T.fixed, frozen = within(t, T.ask, T.yes), beat = 1 + .05 * Math.max(0, Math.sin(t * (secs(t) < 240 ? 22 : 11))) * (done || frozen ? 0 : 1);
  at(540, lerp(690, 322, k), z * lerp(2.9, 1, k) * beat, 0, () => { rr(-158, -56, 316, 112, 56, done ? MINT : frozen ? WHITE : RED); font(82); type(clockText(t), 0, 29, 82, done || frozen ? INK : WHITE); });
}

// ---------- the laptop, a character whose face is its screen
function laptop(x, y, s, t, o = {}) {
  const { mood = "calm", on = 1, talk = 0, look = 0, tilt = 0, col = VIO } = o;
  at(x, y, s, tilt, () => {
    rr(-440, -330, 880, 610, 56, "#2c2560"); rr(-408, -300, 816, 548, 32, DEEP);
    if (on > 0) { c.globalAlpha = on; rr(-408, -300, 816, 548, 32, col); c.globalAlpha = 1; }
    c.beginPath(); c.moveTo(-440, 280); c.lineTo(440, 280); c.lineTo(560, 372); c.lineTo(-560, 372); c.closePath(); c.fillStyle = "#4a409a"; c.fill(); rr(-560, 366, 1120, 34, 17, "#2c2560"); rr(-110, 300, 220, 38, 12, "#3a3180");
    const eye = on > .4 ? WHITE : "#4b4488", blink = t % 2.7 < .09 ? .1 : 1;
    for (const e of [-1, 1]) at(e * 165 + look * 46, -90, 1, 0, () => {
      if (mood === "sleep") stroke([[-56, 0], [-28, 20], [28, 20], [56, 0]], eye, 20);
      else if (mood === "happy") stroke([[-58, 26], [0, -34], [58, 26]], eye, 28);
      else if (mood === "dead") { stroke([[-42, -42], [42, 42]], "#6b62ae", 24); stroke([[42, -42], [-42, 42]], "#6b62ae", 24); }
      else { const h = (mood === "wide" ? 176 : 138) * blink; rr(-52, -h / 2, 104, h, 52, eye); if (blink === 1) dot(look * 18 + 14, -h * .2, 17, col); if (mood === "ask") stroke([[-56, -112 - e * 16], [56, -112 + e * 16]], eye, 20); }
    });
    const m = Array.from({ length: 41 }, (_, i) => { const u = i / 20 - 1, a = (1 - u * u) * talk * 105; return [u * 175 + look * 30, 112 + (mood === "happy" ? 48 * (1 - u * u) - 20 : mood === "sleep" ? 0 : 14 * (1 - u * u)) + a * Math.sin(i * 1.15 + t * 34)]; });
    stroke(m, mood === "dead" ? "#6b62ae" : eye, 22);
  });
}
function room(t, light, col = VIO) {
  fill(NIGHT); if (light > 0) glow(540, 720, 1050, col, .75 * light);
  rr(90, 420, 210, 300, 14, "#221b52"); rr(104, 434, 182, 272, 8, "#0f0b2b"); dot(222, 510, 30, "#e9e4ff"); dot(236, 500, 27, "#0f0b2b");
  c.fillStyle = "#2a2262"; c.fillRect(-200, 1010, 1500, 1200); c.fillStyle = "#39307c"; c.fillRect(-200, 1010, 1500, 16);
}

// ---------- your side: a hand and a phone, always on bright yellow
function hand(x, y, s, r, scr, bg = INK) {
  at(x, y, s, r, () => {
    rr(-330, 250, 230, 1500, 110, SKIN); rr(-345, -520, 690, 1330, 104, INK); c.save(); c.beginPath(); c.roundRect(-318, -494, 636, 1278, 82); c.clip(); c.fillStyle = bg; c.fillRect(-318, -494, 636, 1278); scr(); c.restore();
    rr(-80, -474, 160, 42, 21, "#000"); for (let i = 0; i < 4; i++) rr(284, 40 + i * 118, 130, 98, 49, SKIN); 
  });
}
const mini = (y, s, t, o) => laptop(0, y, s, t, o);
function rays(t, f) { c.save(); c.translate(540, 760); c.rotate(t * .16); c.fillStyle = f; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-170, -1800); c.lineTo(170, -1800); c.closePath(); c.fill(); } c.restore(); }
const callScreen = (t, label, face, talk) => () => { type("My laptop", 0, -340, 84); type(label, 0, -270, 46, "#b9b1ff"); mini(-20, .56, t, face); for (let i = 0; i < 13; i++) { const v = 22 + 190 * talk * Math.abs(Math.sin(i * 1.7 + t * 13)); rr((i - 6) * 42 - 11, 330 - v / 2, 22, v, 11, i % 2 ? YEL : MINT); } at(0, 610, 1, 0, () => { dot(0, 0, 82, RED); handset(.5, WHITE, Math.PI * .75); }); };

function broken(t) {                                        // hook: a shop that will not take money
  const k = ease(t, w("hook", 3) - .1, .28), hit = t > w("hook", 2) ? Math.exp(-8 * (t - w("hook", 2))) : 0;
  fill(RED); rays(t, "#ff5252");
  at(540 + 26 * hit * Math.sin(t * 95), lerp(690, 500, k), lerp(1, .62, k), -.03 + .05 * hit * Math.sin(t * 70), () => {
    rr(-400, -330, 800, 640, 64, WHITE); type("Checkout", -330, -200, 92, INK, "left"); rr(-330, -140, 660, 30, 15, "#e2dff2"); rr(-330, -80, 430, 30, 15, "#e2dff2");
    rr(-330, 10, 660, 200, 48, INK); type("PAY", 0, 150, 128, "#6e6897");
    at(0, 70, 1 + .5 * hit, -.12, () => { rr(-372, -88, 744, 176, 28, YEL); type("NOT WORKING", 0, 34, 98, INK); });
  });
  if (k > 0) { const p = pop(t, w("hook", 3) - .1); for (let i = 0; i < 3; i++) { const u = (t * 1.3 + i / 3) % 1; c.globalAlpha = (1 - u) * k; ring(540, 885, 150 + 260 * u, WHITE, 16); } c.globalAlpha = 1; at(540, 885, p, .12 * Math.sin(t * 38), () => { dot(0, 0, 168, MINT); handset(1, INK, -.3); }); }
}
async function scene(t) {
  const a = amp(t);
  if (t >= T.loop) return broken(.05);
  if (t < T.demo) return broken(t);
  if (t < T.dial) {                                         // the deadline, then where the laptop is
    if (t < T.home) { fill(YEL); rays(t, "#ffdc5c"); const k = pop(t, T.demo); at(540, 480, k, -.03, () => type("DEMO IN", 0, 0, 190, INK)); if (t < T.ten) at(540, 720, k, 0, () => type("...", 0, 0, 260, INK)); return; }
    const k = ease(t, T.home, .3); room(t, 0); type("z", 820, 560 - 40 * ((t * .9) % 1), 110, "#8f84ea"); type("z", 900, 470 - 50 * ((t * .9 + .4) % 1), 74, "#8f84ea"); laptop(540, 740, lerp(.35, .86, k), t, { mood: "sleep", on: .13 }); return;
  }
  if (t < T.ring) {                                         // you press call
    fill(YEL); rays(t, "#ffdc5c"); const k = pop(t, T.dial), p = t > T.tap;
    hand(540, lerp(1700, 800, k), .92, -.04, () => { type("My laptop", 0, -340, 84); type(p ? "Calling..." : "At home", 0, -270, 46, "#b9b1ff"); mini(-20, .56, t, { mood: "sleep", on: .25 }); const u = t - T.tap; if (p) ring(0, 300, 100 + 700 * u, MINT, 40 * Math.max(0, 1 - u * 1.6)); at(0, 300, p ? 1 - .18 * Math.exp(-9 * u) : 1 + .06 * Math.sin(t * 20), 0, () => { dot(0, 0, 120, MINT); handset(.75, INK, -.3); }); }, NIGHT);
    return;
  }
  if (t < T.you) {                                          // the dark room: ring, ring, and it wakes up
    const r = t - T.ring, ringing = t < T.pick && (r % .95) < .55, wake = ease(t, T.pick, .16), z = lerp(.8, 1.02, ease(t, T.ring, T.pick - T.ring)) ;
    room(t, wake + (ringing ? .22 : 0)); if (ringing) for (let i = 0; i < 3; i++) { const u = (r * 1.8 + i / 3) % 1; c.globalAlpha = 1 - u; ring(540, 740, 380 + 420 * u, MINT, 18); } c.globalAlpha = 1;
    laptop(540 + (ringing ? 9 * Math.sin(t * 110) : 0), 745 - 40 * Math.exp(-7 * Math.max(0, t - T.pick)) * wake, wake ? 1.02 + .1 * Math.exp(-6 * (t - T.pick)) : z, t, { mood: wake ? (t < T.pick + .5 ? "wide" : "calm") : "sleep", on: wake || (ringing ? .3 : .12), talk: t > T.pick + .35 ? a : 0, tilt: ringing ? .015 * Math.sin(t * 90) : 0 });
    return;
  }
  if (t < T.found) { fill(YEL); rays(t, "#ffdc5c"); const k = pop(t, T.you); hand(540 + 420 * (1 - k), 800, .92, .05 + .015 * Math.sin(t * 9), callScreen(t, "On call", { mood: "calm", look: .4 }, a), NIGHT); return; }
  if (t < T.ask) {                                          // it finds the bug, shows the change, asks
    room(t, 1); const f = pop(t, T.file), q = pop(t, T.ok), look = t < T.file ? Math.sin(t * 13) * .8 : 0;
    if (t < T.ok) { laptop(540, lerp(745, 560, f), lerp(1.02, .58, f), t, { mood: "calm", look, talk: a });
      if (f > 0) { const img = await clip("mobile-2", 45); at(540, 880, f, -.02, () => { rr(-470, -190, 940, 360, 40, "#000"); c.save(); c.beginPath(); c.roundRect(-452, -172, 904, 324, 26); c.clip(); const k = 904 / 1130; c.drawImage(img, 0, 235, 1130, 420, -452, -176, 904, 420 * k); c.restore(); }); }
    } else laptop(540, 745, 1.02 + .16 * q, t, { mood: "ask", talk: a, tilt: .05 * q });
    return;
  }
  if (t < T.yes) {                                          // freeze: the viewer decides
    const k = pop(t, T.ask), b = Math.sin(t * 8); fill(WHITE); at(540, 580, k, 0, () => { rr(-460, -190 - 8 * b, 920, 380 + 16 * b, 80, MINT); type("YES", 0, 92, 270, INK); }); at(540, 960, pop(t, T.ask + .08), 0, () => { rr(-460, -170 + 8 * b, 920, 340 - 16 * b, 80, RED); type("NO", 0, 88, 250); }); return;
  }
  if (t < T.wait) { fill(MINT); rays(t, "#5cf0b4"); const k = pop(t, T.yes); at(540, 700, .5 + .5 * k, -.05, () => { type("YES", 0, 120, 430, INK); }); const u = t - T.yes; if (u < .7) ring(540, 650, 1500 * u, WHITE, 90 * (1 - u / .7)); if (t > w("yes", 1) - .05) at(540, 960, pop(t, w("yes", 1) - .05), 0, () => { rr(-330, -76, 660, 152, 76, INK); type("Allow once", 0, 28, 84); }); return; }
  if (t < T.real) {                                         // tests run, clock drops, then the payoff
    const done = t > T.fixed, k = pop(t, T.fixed), n = done ? Math.floor(15 * clamp((t - T.fixed) / 1.0)) : 0; if (done) { fill("#0b7a57"); glow(540, 720, 1100, MINT, .9 * k); c.fillStyle = "#075540"; c.fillRect(-200, 1010, 1500, 1200); } else room(t, .55 + .3 * Math.sin(t * 26), RED);
    laptop(540 + (done ? 0 : 7 * Math.sin(t * 80)), 700 - (done ? 34 * Math.abs(Math.sin((t - T.fixed) * 9)) * Math.exp(-1.3 * (t - T.fixed)) : 0), .9, t, { mood: done ? "happy" : "wide", look: done ? 0 : Math.sin(t * 24), talk: done ? a * .8 : 0, col: done ? "#0fa873" : VIO });
    for (let i = 0; i < 15; i++) { const x = 540 + (i % 15 - 7) * 62; rr(x - 25, 1062 - 25, 50, 50, 14, i < n ? MINT : done ? "#0b7a57" : "#4b409c"); if (i < n) stroke([[x - 12, 1063], [x - 3, 1073], [x + 13, 1051]], INK, 8); }
    if (done) for (let i = 0; i < 44; i++) { const u = t - T.fixed, g = i * 2.4, v = 500 + i % 9 * 100; at(540 + Math.cos(g) * v * u, 640 + Math.sin(g) * v * u + 700 * u * u, 1, g + u * 8, () => rr(-14, -22, 28, 44, 6, [YEL, WHITE, MINT, "#8f7bff"][i % 4])); }
    return;
  }
  if (t < T.cmd) {                                          // proof: the official call clip
    fill("#efeaff"); const k = pop(t, T.real), n = t > T.name ? pop(t, T.name) : 0, img = await clip("mobile-portrait", Math.round(lerp(78, 110, clamp((t - T.real) / (T.cmd - T.real)))));
    if (n > 0) c.drawImage(wordmark, 540 - 400 * n, 312, 800 * n, 800 * n * wordmark.height / wordmark.width);
    at(540, lerp(1700, 700, k) + 80 * n, 1, 0, () => { const H = 640; rr(-465, -330, 930, H, 90, INK); c.save(); c.beginPath(); c.roundRect(-443, -308, 886, H - 44, 70); c.clip(); c.fillStyle = "#000"; c.fillRect(-443, -308, 886, H); const q = 886 / 980; c.drawImage(img, 40, 440, 980, 625, -443, -292, 886, 625 * q); c.restore(); }); return;
  }
  if (t < T.off) {
    fill(VIO); rays(t, "#6b56ea"); const s = "opencode pair --remote", n = Math.ceil(s.length * clamp((t - T.cmd - .1) / .6)), k = pop(t, T.cmd), q = pop(t, T.scan);
    at(540, 480, k, 0, () => { rr(-475, -130, 950, 230, 44, DEEP); type("Your computer", -425, -66, 40, "#a99dff", "left"); type("$ " + s.slice(0, n), -425, 42, 59, WHITE, "left", 1); });
    at(540, 835, q, .02, () => { rr(-215, -215, 430, 430, 40, WHITE); cells.forEach((v, i) => { if (v) { c.fillStyle = INK; c.fillRect(-187 + i % 17 * 22, -187 + (i / 17 | 0) * 22, 22.5, 22.5); } }); });
    const g = ease(t, T.scan + .2, .25); if (g) { const z = lerp(420, 262, g), ok = t > w("cmd", 4) + .1; for (const [X, Y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) stroke([[540 + X * z, 835 + Y * (z - 90)], [540 + X * z, 835 + Y * z], [540 + X * (z - 90), 835 + Y * z]], ok ? MINT : YEL, 24); if (ok) at(540, 835, pop(t, w("cmd", 4) + .1), 0, () => { dot(0, 0, 120, MINT); stroke([[-52, 4], [-14, 42], [56, -38]], INK, 28); }); } return;
  }
  if (t < T.cta) { const d = t > T.dead, k = d ? 1 - ease(t, T.dead, .1) : 1; room(t, k); laptop(540, 745, 1.02 - .1 * ease(t, T.dead, .2), t, { mood: d ? "dead" : "calm", on: k }); if (t > w("off", 6)) at(540, 500, pop(t, w("off", 6) - .05), -.05, () => { rr(-330, -84, 660, 168, 36, RED); type("NO ANSWER", 0, 32, 96); }); return; }
  fill(YEL); rays(t, "#ffdc5c"); const go = ease(t, T.send, .25); // the word, typed on call keys
  at(540, lerp(590, 480, go), 1 - .22 * go, 0, () => { type("COMMENT", 0, -170, 104, INK); [..."POCKET"].forEach((ch, i) => at((i - 2.5) * 162, 40, pop(t, T.key + i * .075), 0, () => { dot(0, 0, 77, INK); type(ch, 0, 40, 112, YEL); })); });
  if (t > w("cta", 2)) at(540, lerp(885, 740, go), pop(t, w("cta", 2)) * (1 - .15 * go), 0, () => { rr(-410, -110, 820, 220, 56, WHITE); type("Setup steps", 0, -16, 78, INK); type("+ safety checklist", 0, 66, 62, VIO); });
  if (go) at(540, 965, pop(t, T.send), .1 * Math.sin(t * 30), () => { for (let i = 0; i < 2; i++) { const u = (t * 1.4 + i / 2) % 1; c.globalAlpha = 1 - u; ring(0, 0, 118 + 130 * u, INK, 12); } c.globalAlpha = 1; dot(0, 0, 118, MINT); handset(.72, INK, -.3); });
}
const cells = Array.from({ length: 289 }, (_, i) => { const x = i % 17, y = i / 17 | 0; for (const [a, b] of [[3, 3], [13, 3], [3, 13]]) { const d = Math.max(Math.abs(x - a), Math.abs(y - b)); if (d < 5) return d === 3 || d < 2 ? 1 : 0; } const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h) > .5 ? 1 : 0; }); // made-up pattern, never a pairing code

// ---------- speech bubbles: dark is you, white is the laptop
const CH = [["hook", 0, "Your code broke."], ["hook", 3, "Can 1 phone call help?"], ["setup", 0, "Your demo is"], ["setup", 3, "in 10 minutes,"], ["setup", 6, "and your laptop"], ["setup", 9, "is at home."], ["dial", 0, "So you call it."], ["hi", 0, "Hi."], ["hi", 1, "What's broken?"], ["you", 0, "Checkout."], ["you", 1, "Can you fix it?"], ["found", 0, "Found it."], ["found", 2, "I need to change"], ["found", 6, "one file."], ["found", 8, "Okay to go ahead?"], ["ask", 0, "Would you say yes?"], ["yes", 0, "Yes."], ["yes", 1, "Allow it once."], ["fixed", 0, "Fixed."], ["fixed", 1, "All 15 tests pass."], ["real", 0, "You can really do this."], ["real", 5, "It's called OpenCode."], ["cmd", 0, "One command"], ["cmd", 2, "connects your phone."], ["off", 0, "But if your laptop"], ["off", 4, "is off,"], ["off", 6, "nobody picks up."], ["cta", 0, "Comment POCKET"], ["cta", 2, "for the setup,"], ["cta", 5, "and send this"], ["cta", 8, "to a friend who codes."]].map(([id, n, s]) => ({ id, n, s, ws: s.split(" "), t: w(id, n) - .07 }));
const HOT = /^(broke|phone|call|10|minutes|laptop|broken|Checkout|fix|one|file|ahead|yes|Yes|once|Fixed|15|really|OpenCode|command|off|nobody|POCKET|friend)\W*$/;
function words(t) {
  if (within(t, T.ring, w("hi", 0) - .07) || within(t, T.wait, T.fixed)) return;
  const i = CH.findLastIndex(x => t >= x.t), n = t >= T.loop ? CH[0] : CH[Math.max(0, i)], lap = ["hi", "found", "fixed"].includes(n.id), first = n === CH[0];
  let z = 118; const meas = () => { font(z); return n.ws.map(x => c.measureText(x).width); }; let m = meas(); const tot = () => m.reduce((a, b) => a + b, 0) + z * .23 * (m.length - 1); while (tot() > 850) { z -= 2; m = meas(); }
  const W = tot() + 90, k = first ? 1 : .86 + .14 * pop(t, n.t), bg = lap ? WHITE : INK, fg = lap ? INK : WHITE, hot = lap ? VIO : YEL;
  at(540, 1168, k, 0, () => { c.beginPath(); if (lap) { c.moveTo(-40, -70); c.lineTo(10, -124); c.lineTo(50, -70); } else { c.moveTo(150, 66); c.lineTo(210, 116); c.lineTo(230, 60); } c.fillStyle = bg; c.fill(); rr(-W / 2, -80, W, 160, 50, bg); let x = -W / 2 + 45; n.ws.forEach((s, j) => { const g = first ? 1 : pop(t, S[n.id][n.n + j] - .06); at(x + m[j] / 2, z * .35, g, 0, () => type(s, 0, 0, z, HOT.test(s) ? hot : fg)); x += m[j] + z * .23; }); });
}
const NOTE = [[0, "Dramatised"], [T.found, "Dramatised. Asks if you set edits to ask"], [T.file, "Official OpenCode clip"], [T.ok, "Dramatised. Asks if you set edits to ask"], [T.ask, "Dramatised"], [T.real, "Official OpenCode clip"], [T.cmd, "Example code. Install OpenCode and the app first"], [T.off, "Dramatised"], [T.cta, "@thelinuxdev"], [T.loop, "Dramatised"]];
function note(t) { const s = NOTE.findLast(x => t >= x[0])[1]; c.font = "700 32px Frank7"; c.letterSpacing = "0px"; const W = c.measureText(s).width + 44; rr(540 - W / 2, 1284, W, 54, 27, "rgba(18,14,43,.82)"); c.textAlign = "center"; c.fillStyle = WHITE; c.fillText(s, 540, 1322); }

async function draw(t) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  const cut = CUTS.findLast(x => t >= x), z = cut === undefined ? 1 : 1 + .07 * Math.exp(-10 * (t - cut)); // every cut lands with a small push
  c.save(); c.translate(540, 760); c.scale(z, z); c.translate(-540, -760); await scene(t); c.restore();
  timer(t); words(t); note(t);
}
window.renderAt = draw; window.cover = () => draw(w("hook", 2) + .35);
await Promise.all(["900 90px Frank", "700 30px Frank7", "700 50px Mono"].map(f => document.fonts.load(f)));
await draw(0); window.ready = true;
