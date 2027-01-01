// Matt Pocock Skills V5 — Bold Pop-Color Story Stages (@thelinuxdev signature brand DNA!)
// Modeled on channel hits `now-on-your-phone` + `linux-no-usb` (ZERO dark charcoal ECC look!):
//   - Full-bleed vibrant rotating pop-color stages per scene (cobalt, marigold, emerald, violet,
//     coral, golden sunburst, sky blue, berry, tangerine, acid-lime finale!) + subtle sunburst rays
//   - Big chunky rounded cards, tilted bold sticker slams, glossy beveled shadows, crisp white UI
//   - Bottom-center dark rounded caption pill with bright ACID-LIME (#A3F026) active word!
//   - Unique V4 storyline ("Stop wasting prompts: 38.5M installs, 1 text folder?") + en-CA-LiamNeural
//   - Mystery-first: ZERO Matt Pocock face or name on Cover V5 or before `reveal` (21.32s)!

// Mystery-first NO-REVEAL FUNNEL (V9): ZERO Matt Pocock face, name, or GitHub URL anywhere!
// All repo details live strictly inside the private Comment "SKILLS" DM + PDF.
const cv = document.getElementById('cv');
const c = cv.getContext('2d');
const W = 1080, H = 1920;

const K = {
  ink: '#0f172a',
  white: '#ffffff',
  cream: '#fffdf7',
  cobalt: '#2f47ff',
  cobaltDk: '#1e32cc',
  yellow: '#ffc928',
  gold: '#ffb400',
  coral: '#ff4d2d',
  emerald: '#0e9b6c',
  emeraldDk: '#08704e',
  violet: '#5b3eff',
  sky: '#1684ff',
  teal: '#0b6b6b',
  berry: '#d92b4b',
  orange: '#ff6b2b',
  lime: '#a3f026',
  muted: '#64748b',
  redSoft: '#ffe4df',
  mintSoft: '#dcfce7',
  yellowSoft: '#fef3c7',
};

const tl = await(await fetch('/timeline.json')).json();
// Merge split "A", "I" and "T", "D", "D" tokens into clean "AI" / "TDD" for display!
tl.segments.forEach((s) => {
  const out = [];
  for (let i = 0; i < s.words.length; i++) {
    const a = s.words[i], b = s.words[i + 1], c_ = s.words[i + 2];
    if (a.w === 'A' && b?.w === 'I') {
      out.push({ w: 'AI', t: a.t, e: b.e }); i++;
    } else if (a.w === 'T' && b?.w === 'D' && c_?.w?.startsWith('D')) {
      out.push({ w: 'TDD' + c_.w.slice(1), t: a.t, e: c_.e }); i += 2;
    } else {
      out.push(a);
    }
  }
  s.words = out;
});
await document.fonts.load('800 84px Bric', 'ABC0123456789★✓');
await document.fonts.load('800 44px Inter', 'ABC0123456789');
await document.fonts.load('600 30px Inter6', 'ABC0123456789');
await document.fonts.load('700 32px Mono', 'ABC0123456789');

const pic = async (u) => { const i = new Image(); i.src = u; await i.decode(); return i; };
const ORDER = tl.lines.map((l) => l.id);
const S = Object.fromEntries(tl.lines.map((l) => [l.id, l.words.map((x) => x.t)]));
const T = Object.fromEntries(tl.lines.map((l) => [l.id, l.words[0].t - 0.14]));
T.hook = 0;
const cue = (id, n, d = 0) => S[id][Math.min(n, S[id].length - 1)] + d;
const REHOOK_HIT = cue('reveal', 1, -0.05);

// ---------------- MATH & CHUNKY POP PRIMITIVES ----------------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (t, a, d = 0.35) => 1 - (1 - clamp((t - a) / d)) ** 3;
const easeIO = (t) => { const x = clamp(t); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const hit = (t, a, k = 8) => (t > a ? Math.exp(-k * (t - a)) : 0);
const pop = (t, a) => { const u = t - a; return u <= 0 ? 0 : 1 - Math.exp(-11 * u) * Math.cos(15 * u); };
const rnd = (i) => { const h = Math.sin(i * 127.1 + 311.7) * 43758.5453; return h - Math.floor(h); };

const rr = (x, y, w, h, r, fill) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); c.fillStyle = fill; c.fill(); };
const strokeRR = (x, y, w, h, r, col, lw = 6) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
const dot = (x, y, r, fill) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.fillStyle = fill; c.fill(); };
const ring = (x, y, r, col, lw = 6) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); };
const line = (pts, col, lw = 6) => {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; c.stroke();
};
const poly = (pts, fill, stroke = null, lw = 0) => {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke && lw) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
};
const at = (x, y, s, r, fn) => { if (s <= 0.001) return; c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); fn(); c.restore(); };
const clip = (x, y, w, h, r, fn) => { c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); fn(); c.restore(); };
const txt = (s, x, y, z, col = K.white, fam = 'Bric', al = 'center', wt = 800) => {
  c.font = `${wt} ${z}px ${fam}`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle';
  c.fillText(s, x, y);
};
const measure = (s, z, fam = 'Bric', wt = 800) => { c.font = `${wt} ${z}px ${fam}`; return c.measureText(s).width; };

// Thick juicy pop card with chunky drop shadow + crisp subtle bottom rim
const card = (x, y, w, h, r = 34, fill = K.white, shadow = 'rgba(15,23,42,0.28)', border = null, lw = 0) => {
  c.save();
  c.shadowColor = shadow; c.shadowBlur = 42; c.shadowOffsetY = 22;
  rr(x, y, w, h, r, fill);
  c.restore();
  if (border && lw) strokeRR(x, y, w, h, r, border, lw);
};

// Signature bold tilted pop sticker (`now-on-your-phone` / `linux-no-usb` style!)
const sticker = (x, y, k, rot, label, bg = K.coral, fg = K.white, z = 62, padX = 52) => at(x, y, k, rot, () => {
  const w = measure(label, z, 'Bric', 800) + padX * 2;
  const h = z * 1.48;
  c.save();
  c.shadowColor = 'rgba(15,23,42,0.32)'; c.shadowBlur = 28; c.shadowOffsetY = 14;
  rr(-w / 2, -h / 2, w, h, z * 0.44, bg);
  c.restore();
  txt(label, 0, 4, z, fg, 'Bric', 'center', 800);
});

const checkBadge = (x, y, r = 34, bg = K.emerald, fg = K.white) => {
  dot(x, y, r, bg);
  line([[x - r * 0.4, y + r * 0.04], [x - r * 0.1, y + r * 0.34], [x + r * 0.44, y - r * 0.3]], fg, Math.max(5, r * 0.24));
};
const xBadge = (x, y, r = 34, bg = K.coral, fg = K.white) => {
  dot(x, y, r, bg);
  for (const e of [-1, 1]) line([[x - r * 0.34, y - r * 0.34 * e], [x + r * 0.34, y + r * 0.34 * e]], fg, Math.max(5, r * 0.22));
};

// Pop confetti burst
const confetti = (x, y, t, a, n = 34) => {
  const u = t - a, cols = [K.yellow, K.coral, K.lime, K.white, K.sky];
  if (u > 0 && u < 1.6) for (let i = 0; i < n; i++) {
    const g = i * 2.39, v = 260 + (i % 8) * 72;
    at(x + Math.cos(g) * v * u, y + Math.sin(g) * v * u + 620 * u * u, 1 - u / 1.6, g + u * 8,
      () => (i % 3 ? rr(-10, -18, 20, 36, 6, cols[i % cols.length]) : dot(0, 0, 12, cols[i % cols.length])));
  }
};

// EXACT proportional object-fit:cover — ZERO stretched screenshots!
function drawCover(img, dx, dy, dw, dh, radius = 28, borderCol = K.ink, zoom = 1.0, panX = 0.5, panY = 0.5, srcRect = null) {
  const sx0 = srcRect ? srcRect[0] : 0, sy0 = srcRect ? srcRect[1] : 0;
  const sw0 = srcRect ? srcRect[2] : img.width, sh0 = srcRect ? srcRect[3] : img.height;
  const dstAR = dw / dh, srcAR = sw0 / sh0;
  let cw, ch;
  if (srcAR > dstAR) { ch = sh0 / zoom; cw = ch * dstAR; } else { cw = sw0 / zoom; ch = cw / dstAR; }
  const sx = sx0 + (sw0 - cw) * clamp(panX), sy = sy0 + (sh0 - ch) * clamp(panY);
  card(dx, dy, dw, dh, radius, K.white);
  clip(dx, dy, dw, dh, radius, () => {
    c.imageSmoothingQuality = 'high';
    c.drawImage(img, sx, sy, cw, ch, dx, dy, dw, dh);
  });
  if (borderCol) strokeRR(dx, dy, dw, dh, radius, borderCol, 8);
}

// ---------------- SIGNATURE FULL-BLEED POP-COLOR SUNBURST STAGE ----------------
function popStage(t, bgHex, rayAlpha = 0.08, dots = true, rayCenterY = 820) {
  c.fillStyle = bgHex;
  c.fillRect(0, 0, W, H);
  // Subtle rotating sunburst rays (`now-on-your-phone` DNA!)
  c.save();
  c.translate(W / 2, rayCenterY);
  c.rotate(t * 0.06);
  const rays = 16;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = a0 + Math.PI / rays;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 1750, a0, a1);
    c.closePath();
    c.fillStyle = `rgba(255,255,255,${i % 2 === 0 ? rayAlpha : 0})`;
    c.fill();
  }
  c.restore();
  // Soft center pop brightness
  const g = c.createRadialGradient(W / 2, rayCenterY, 80, W / 2, rayCenterY, 960);
  g.addColorStop(0, 'rgba(255,255,255,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0.14)');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  if (dots) {
    c.fillStyle = 'rgba(255,255,255,0.11)';
    for (let y = 120; y < H; y += 130) {
      for (let x = 70; x < W; x += 130) {
        dot(x + ((y / 130) % 2) * 65, y, 7, 'rgba(255,255,255,0.10)');
      }
    }
  }
}

// Top progress bar + compact handle pill (clean mobile stage — zero tiny unreadable footers!)
function chrome(sid, darkText = false) {
  const idx = ORDER.indexOf(sid);
  const fg = darkText ? K.ink : K.white;
  const pillBg = darkText ? 'rgba(15,23,42,0.12)' : 'rgba(15,23,42,0.28)';
  rr(120, 152, 840, 12, 6, darkText ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.22)');
  rr(120, 152, (840 * (idx + 1)) / ORDER.length, 12, 6, darkText ? K.ink : K.lime);
  rr(414, 184, 252, 46, 23, pillBg);
  dot(448, 207, 10, K.coral);
  txt('@thelinuxdev', 556, 208, 23, fg, 'Mono', 'center', 700);
}

// Signature `now-on-your-phone` big chunky dark rounded caption pill with ACID-LIME active word!
function drawCaption(t) {
  const segObj = tl.segments.find((s) => t >= s.start - 0.12 && t <= s.end + 0.30);
  if (!segObj) return;
  const ws = segObj.words;
  let ai = ws.findIndex((w, i) => t >= w.t - 0.03 && t < (ws[i + 1]?.t ?? segObj.end + 0.25));
  if (ai < 0) ai = t < ws[0].t ? 0 : ws.length - 1;
  const chunkSize = 4;
  const start = Math.floor(ai / chunkSize) * chunkSize;
  let chunk = ws.slice(start, start + chunkSize);
  // Display clean "AI" if spoken tokens were split as "A", "I" for wav2vec2 alignment
  const display = chunk.map((w, idx) => {
    const isA = w.w === 'A' && chunk[idx + 1]?.w === 'I';
    const isI = w.w === 'I' && chunk[idx - 1]?.w === 'A';
    return { ...w, show: isA ? 'AI' : (isI ? '' : w.w), gi: start + idx };
  }).filter((x) => x.show !== '');

  const z = 54, gap = 22;
  const widths = display.map((w) => measure(w.show, z, 'Bric', 800));
  const totalW = widths.reduce((a, b) => a + b, 0) + gap * (display.length - 1);
  const scale = totalW > 860 ? 860 / totalW : 1;
  const boxW = Math.min(960, totalW * scale + 96);

  c.save();
  c.shadowColor = 'rgba(15,23,42,0.35)'; c.shadowBlur = 36; c.shadowOffsetY = 16;
  rr(W / 2 - boxW / 2, 1326, boxW, 118, 34, K.ink);
  c.restore();

  let cx = -totalW / 2;
  at(W / 2, 1387, scale, 0, () => {
    display.forEach((w, j) => {
      const ww = widths[j];
      const active = w.gi === ai || (w.show === 'AI' && ai === w.gi + 1);
      txt(w.show, cx + ww / 2, 2, z, active ? K.lime : (w.gi < ai ? K.white : 'rgba(255,255,255,0.45)'), 'Bric', 'center', 800);
      cx += ww + gap;
    });
  });
}

// ---------------- 1. HOOK (<=3.5s): ELECTRIC COBALT + INSTANT 38.5M + CLEAN SPACING ----------------
function hookScene(t) {
  popStage(t, K.cobalt, 0.11, true, 840);
  chrome('hook', false);

  txt('Stop wrong code.', W / 2, 330, 82, K.white, 'Bric', 'center', 800);
  txt('1 text folder.', W / 2, 422, 86, K.lime, 'Bric', 'center', 800);

  // Cleanly spaced mini pills above the folder (zero corner tucking!)
  [['"Try again."', 240, 560, -0.08, 0.05], ['"Fix this bug."', 840, 566, 0.07, 0.25]].forEach(([s, x, y, r, d]) => {
    at(x, y, pop(t, d) || 0.94, r, () => {
      card(-168, -54, 336, 108, 26, K.white);
      xBadge(-110, 0, 24, K.coral);
      txt(s, 22, 2, 28, K.ink, 'Inter', 'center', 800);
    });
  });

  // HUGE glossy yellow hero folder — STARTS IMMEDIATELY at 38.5M (no frozen 2.0M!)
  at(W / 2, 922, 1 + 0.05 * hit(t, 0.05, 7), -0.015, () => {
    poly([[-340, -190], [-312, -262], [-70, -262], [-32, -190]], '#f59e0b');
    card(-340, -190, 680, 396, 38, K.yellow);
    txt('38.5M', 0, -34, 152, K.ink, 'Bric', 'center', 800);
    txt('INSTALLS', 0, 80, 40, K.ink, 'Mono', 'center', 700);
    rr(-206, 118, 412, 56, 28, K.ink);
    txt('1 plain text folder', 0, 147, 25, K.lime, 'Mono', 'center', 700);
  });

  sticker(760, 1170, pop(t, cue('hook', 9, -0.05)) || 0.01, 0.06, 'HOW?!', K.coral, K.white, 68);
}

// ---------------- 2. PAIN (4.34..9.37s): MARIGOLD YELLOW + BIG NO-PLUGIN/NO-DASHBOARD ----------------
function painScene(t) {
  popStage(t, K.yellow, 0.14, true, 820);
  chrome('pain', true, 'One simple habit beats another subscription');

  txt('What you', W / 2, 336, 76, K.ink, 'Bric', 'center', 800);
  sticker(W / 2, 446, pop(t, T.pain + 0.1), -0.03, "DON'T NEED", K.coral, K.white, 64);

  const pills = [
    ['No new plugin', 636, 0.2],
    ['No dashboard', 778, 0.9],
    ['No framework', 920, 1.5],
  ];
  pills.forEach(([lbl, y, d]) => {
    const k = pop(t, T.pain + d) || 0.92;
    at(W / 2, y, k, 0, () => {
      card(-370, -56, 740, 112, 56, K.white);
      xBadge(-298, 0, 30, K.coral);
      txt(lbl, 16, 2, 42, K.ink, 'Bric', 'center', 800);
    });
  });

  // Big bright reveal card at bottom
  at(W / 2, 1140, pop(t, cue('pain', 5, -0.05)) || 0.92, 0.02, () => {
    card(-420, -108, 840, 216, 36, K.ink);
    txt('Just 1 question', 0, -28, 56, K.lime, 'Bric', 'center', 800);
    txt('AI never asks first.', 0, 44, 42, K.white, 'Inter', 'center', 800);
  });
}

// ---------------- 2. TWIST (merged pain + twist — kills 0:06 swipe cliff!): EMERALD + WIDE FAN ----------------
function twistScene(t) {
  popStage(t, K.emerald, 0.10, true, 840);
  chrome('twist', false);

  txt('Rushed coder → careful worker', W / 2, 326, 50, K.lime, 'Bric', 'center', 800);
  txt('58 Markdown notes.', W / 2, 416, 72, K.white, 'Bric', 'center', 800);

  // Widened fanned skill cards — ZERO clipped labels!
  const cards = [
    ['/grill', '1.8M', K.cobalt],
    ['/docs', '1.5M', K.sky],
    ['/arch', '1.4M', K.orange],
    ['/tdd', '1.4M', K.berry],
    ['/hand', '1.3M', K.violet],
  ];
  cards.forEach(([lbl, num, col], i) => {
    const k = ease(t, T.twist + 0.2 + i * 0.11, 0.45);
    const x = W / 2 + (i - 2) * 166 * k;
    const y = lerp(930, 772 + Math.abs(i - 2) * 24, k);
    at(x, y, 0.78 + 0.22 * k, (i - 2) * 0.11 * k, () => {
      card(-96, -138, 192, 276, 24, col);
      rr(-76, -116, 152, 48, 14, 'rgba(255,255,255,0.22)');
      txt(`#${i + 1}`, 0, -91, 22, K.white, 'Mono', 'center', 700);
      txt(lbl, 0, -10, 26, K.white, 'Mono', 'center', 700);
      txt(num, 0, 56, 38, K.lime, 'Bric', 'center', 800);
    });
  });

  // Chunky white folder front
  at(W / 2, 1072, 1, 0, () => {
    poly([[-340, -112], [-312, -164], [-80, -164], [-48, -112]], K.yellow);
    card(-340, -112, 680, 224, 36, K.white);
    txt('.agents/skills/', 0, -16, 48, K.ink, 'Mono', 'center', 700);
    txt('Plain text anyone can read', 0, 48, 28, K.ink, 'Inter6', 'center', 600);
  });

  sticker(W / 2, 1236, pop(t, T.twist + 0.85), -0.04, '0 FRAMEWORKS', K.yellow, K.ink, 48);
}

// ---------------- 4. GRILL (15.85..20.95s): ROYAL VIOLET + BIG WHITE DECISION TREE ----------------
function grillScene(t) {
  popStage(t, K.violet, 0.10, true, 820);
  chrome('grill', false, 'SKILL.md calls "grilling" branch by branch');

  const q1 = cue('grill', 10, -0.05), q2 = cue('grill', 15, -0.05), q3 = cue('grill', 21, -0.05);
  const doneN = (t >= q1 ? 1 : 0) + (t >= q2 ? 1 : 0) + (t >= q3 ? 1 : 0);
  const openN = 3 - doneN;

  txt('#1  /grill-me', W / 2, 326, 78, K.white, 'Bric', 'center', 800);
  sticker(W / 2, 434, 1, -0.02, openN > 0 ? `Open questions: ${openN}` : 'Open questions: ✓ 0',
    openN > 0 ? K.coral : K.lime, openN > 0 ? K.white : K.ink, 46, 44);

  // Huge chunky white card holding decision tree
  card(56, 522, 968, 688, 40, K.white);

  // Root node
  rr(320, 578, 440, 126, 30, K.cobalt);
  txt('Booking App', W / 2, 642, 48, K.white, 'Bric', 'center', 800);

  const kids = [
    [232, 975, 'Timezone?', 'UTC stored', q1],
    [540, 975, 'Double-book?', 'Row lock', q2],
    [848, 975, 'Refunds?', '24h rule', q3],
  ];
  kids.forEach(([kx, ky, ask, ans, qt]) => {
    const done = t >= qt;
    line([[540, 704], [540, 780], [kx, 780], [kx, ky - 110]], done ? K.emerald : '#cbd5e1', done ? 14 : 10);
    at(kx, ky, done ? 1 + 0.08 * hit(t, qt, 7) : 1, 0, () => {
      rr(-138, -110, 276, 220, 28, done ? K.mintSoft : K.yellowSoft);
      strokeRR(-138, -110, 276, 220, 28, done ? K.emerald : K.gold, 8);
      if (done) checkBadge(0, -40, 34, K.emerald);
      else dot(0, -40, 34, K.coral), txt('?', 0, -38, 44, K.white, 'Bric', 'center', 800);
      txt(done ? ans : ask, 0, 44, 30, K.ink, 'Bric', 'center', 800);
    });
  });

  if (openN === 0) {
    sticker(W / 2, 1212, pop(t, q3), -0.04, '0 GAPS · READY!', K.lime, K.ink, 54);
    confetti(W / 2, 920, t, q3, 30);
  } else {
    txt('It grills your plan before coding', W / 2, 1152, 32, K.muted, 'Inter', 'center', 800);
  }
}

// ---------------- REVEAL (after all 5 explained!): FREE OPEN-SOURCE · 362K ★ ----------------
function revealScene(t) {
  popStage(t, K.gold, 0.16, true, 760);
  chrome('reveal', true);

  txt('All 5 are free.', W / 2, 336, 78, K.ink, 'Bric', 'center', 800);

  at(W / 2, 745, 1 + 0.05 * hit(t, T.reveal + 0.1, 6), -0.015, () => {
    card(-390, -245, 780, 490, 44, K.ink);
    c.strokeStyle = K.lime; c.lineWidth = 18;
    c.beginPath(); c.arc(0, -104, 46, Math.PI, 0); c.stroke();
    rr(-64, -104, 128, 98, 20, K.lime);
    dot(0, -58, 13, K.ink);
    txt('362K ★', 0, 56, 132, K.white, 'Bric', 'center', 800);
    txt('FREE · OPEN SOURCE · MIT', 0, 148, 28, K.lime, 'Mono', 'center', 700);
    txt('Link + cheat sheet via DM', 0, 198, 26, 'rgba(255,255,255,0.86)', 'Inter6', 'center', 600);
  });

  [['#1 ✓', 195, K.lime, K.ink], ['#2 ✓', 368, K.lime, K.ink], ['#3 ✓', 540, K.lime, K.ink], ['#4 ✓', 712, K.lime, K.ink], ['#5 ✓', 885, K.lime, K.ink]].forEach(([lbl, x, bg, fg]) => {
    card(x - 68, 1050, 136, 74, 22, bg);
    txt(lbl, x, 1088, 26, fg, 'Mono', 'center', 700);
  });

  sticker(W / 2, 1218, pop(t, T.reveal + 0.5) || 0.96, -0.03, 'ALL 5 COVERED ✓', K.cobalt, K.white, 46, 42);
  confetti(W / 2, 745, t, T.reveal + 0.15, 32);
}

// ---------------- 5. #2 /grill-with-docs: BEGINNER-FIRST (Saves Q&A -> Project Notes! Zero .ts!) ----------------
function docsScene(t) {
  const noteT = cue('docs', 10, -0.05); // "saves"
  const ruleT = cue('docs', 20, -0.05); // "forgets"
  const saved = t >= noteT;
  popStage(t, K.sky, 0.11, true, 820);
  chrome('docs', false);

  txt('#2  /grill-with-docs', W / 2, 326, 66, K.white, 'Bric', 'center', 800);
  txt('Saves your answers into simple notes', W / 2, 410, 34, K.ink, 'Inter', 'center', 800);

  // Top: Questions answered card
  at(W / 2, 608, 1, -0.015, () => {
    card(-420, -108, 840, 216, 32, K.white);
    txt('YOUR ANSWERS', 0, -54, 24, K.cobalt, 'Mono', 'center', 700);
    txt('“Call every buyer a customer”', 0, 10, 36, K.ink, 'Bric', 'center', 800);
    txt('“Refunds allowed for 24 hours”', 0, 66, 32, K.ink, 'Inter6', 'center', 600);
  });

  // Big lime arrow
  at(W / 2, 790 + Math.sin(t * 6) * 8, 1, 0, () => poly([[-40, -24], [40, -24], [0, 36]], K.lime));

  // Bottom: Simple PROJECT NOTES card (NO .ts, NO GLOSSARY.MD jargon!)
  at(W / 2, 1046, saved ? 1 + 0.05 * hit(t, noteT, 7) : 0.94, 0.012, () => {
    card(-430, -172, 860, 344, 38, saved ? K.lime : K.white);
    txt('SAVED PROJECT NOTES', 0, -104, 26, K.ink, 'Mono', 'center', 700);
    ['•  Always say “customer” (not “user”)', '•  Refunds = 24 hours', '•  AI reads this every time ✓'].forEach((s, i) => {
      txt(s, -365, -24 + i * 64, 31, K.ink, 'Inter', 'left', 800);
    });
  });

  if (t >= ruleT) sticker(760, 888, pop(t, ruleT), 0.08, 'AI NEVER FORGETS', K.ink, K.lime, 34);
}

// ---------------- 6. #3 /improve-architecture: BEGINNER-FIRST (6 messy rooms -> 1 neat LOGIN drawer!) ----------------
function archScene(t) {
  const mergeT = cue('arch', 17, -0.05); // "merge"
  const k = easeIO(clamp((t - mergeT) / 0.95));
  popStage(t, K.teal, 0.10, true, 820);
  chrome('arch', false);

  txt('#3  /improve-architecture', W / 2, 326, 62, K.white, 'Bric', 'center', 800);
  txt(k < 0.5 ? '1 feature scattered in 6 places' : 'All in 1 neat box you can fix ✓', W / 2, 412, 34, K.lime, 'Inter', 'center', 800);

  const labels = ['Password', 'Button', 'Warning', 'Timeout', 'Session', 'Lockout'];
  const nodes = [[230, 610], [540, 540], [850, 610], [230, 1000], [540, 1080], [850, 1000]];
  if (k < 0.95) {
    c.save(); c.globalAlpha = 1 - k;
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      if ((i + j) % 2 === 0) line([
        [lerp(nodes[i][0], 540, k), lerp(nodes[i][1], 830, k)],
        [lerp(nodes[j][0], 540, k), lerp(nodes[j][1], 830, k)],
      ], K.coral, 10);
    }
    nodes.forEach(([x, y], i) => {
      const px = lerp(x, 540, k), py = lerp(y, 830, k);
      card(px - 118, py - 46, 236, 92, 22, K.white);
      txt(labels[i], px, py + 2, 29, K.coral, 'Bric', 'center', 800);
    });
    if (k < 0.15) sticker(W / 2, 815, 1, -0.04, 'MESSY TO FIX', K.coral, K.white, 40);
    c.restore();
  }

  if (k > 0.2) {
    at(540, 825 + Math.sin(t * 2.5) * 8, pop(t, mergeT + 0.15), 0, () => {
      card(-340, -210, 680, 420, 42, K.white);
      rr(-310, -180, 620, 90, 24, K.cobalt);
      txt('LOGIN  (1 neat box)', 0, -135, 36, K.white, 'Bric', 'center', 800);
      ['Password & button', 'Warnings & lockout', 'Session rules'].forEach((s, i) => {
        rr(-280, -56 + i * 76, 560, 58, 18, K.mintSoft);
        checkBadge(-235, -27 + i * 76, 18, K.emerald);
        txt(s, -196, -25 + i * 76, 29, K.ink, 'Inter', 'left', 800);
      });
    });
    sticker(W / 2, 1185, pop(t, mergeT + 0.45), -0.04, 'EASY TO FIX ✓', K.lime, K.ink, 46);
  }
}

// ---------------- 7. #4 /tdd: BEGINNER-FIRST (Bug check RED -> Fix GREEN -> Tidy up SAFE!) ----------------
function tddScene(t) {
  const passT = cue('tdd', 24, -0.05);  // "Then" (writes code until green)
  const cleanT = cue('tdd', 31, -0.05); // "cleans"
  const phase = t < passT ? 0 : (t < cleanT ? 1 : 2);
  popStage(t, [K.berry, K.emerald, K.cobalt][phase], 0.12, true, 820);
  chrome('tdd', false);

  txt('#4  /tdd  (Test First)', W / 2, 330, 64, K.white, 'Bric', 'center', 800);
  txt('Test-Driven Development — explained simply', W / 2, 408, 30, K.yellow, 'Inter', 'center', 800);

  at(W / 2, 680, 1 + 0.06 * hit(t, [T.tdd, passT, cleanT][phase], 7), -0.015, () => {
    card(-430, -196, 860, 392, 42, K.white);
    rr(-400, -166, 800, 68, 20, K.ink);
    txt('Check: “Only charge the card ONCE”', 0, -131, 28, K.white, 'Inter', 'center', 800);
    if (phase === 0) xBadge(0, -18, 46, K.coral);
    else if (phase === 1) checkBadge(0, -18, 46, K.emerald);
    else checkBadge(0, -18, 46, K.cobalt);
    txt([
      'FAILS RED (bug caught!)',
      'TURNS GREEN (bug fixed!)',
      'CLEANED UP (still green!)',
    ][phase], 0, 72, 42, phase === 0 ? '#b91c1c' : (phase === 1 ? K.emeraldDk : K.cobaltDk), 'Bric', 'center', 800);
    txt([
      'Write the check BEFORE fixing the bug.',
      'Now AI writes code until it passes.',
      'Tidy the code — the check keeps it safe.',
    ][phase], 0, 138, 28, K.ink, 'Inter6', 'center', 600);
  });

  const steps = [['1. RED', 208, K.coral, 0], ['2. GREEN', 540, K.lime, 1], ['3. CLEAN', 872, K.yellow, 2]];
  line([[318, 1052], [430, 1052]], K.white, 8);
  line([[650, 1052], [762, 1052]], K.white, 8);
  steps.forEach(([lbl, x, col, i]) => {
    const act = i <= phase;
    card(x - 130, 988, 260, 128, 30, act ? col : 'rgba(255,255,255,0.22)');
    txt(lbl, x, 1054, 36, act ? (col === K.coral ? K.white : K.ink) : 'rgba(255,255,255,0.75)', 'Bric', 'center', 800);
  });
}

// ---------------- 9. HANDOFF (38.57..42.19s): TANGERINE + MESSY CHAT -> GREEN BATON ----------------
function handoffScene(t) {
  const go = cue('handoff', 14, -0.05);
  popStage(t, K.orange, 0.12, true, 840);
  chrome('handoff', false, '/handoff · 1.3M installs · saved to /tmp');

  txt('#5  /handoff', W / 2, 336, 78, K.white, 'Bric', 'center', 800);
  txt('Save long chat → start a new one', W / 2, 424, 36, K.ink, 'Inter', 'center', 800);

  // Left messy stack
  card(62, 540, 380, 620, 34, 'rgba(255,255,255,0.88)');
  txt('LONG CHAT', 252, 608, 28, K.coral, 'Mono', 'center', 700);
  txt('50+ messages', 252, 646, 22, K.muted, 'Inter6', 'center', 600);
  for (let i = 0; i < 6; i++) rr(100, 690 + i * 72, 220 + (i % 3) * 42, 36, 16, '#cbd5e1');

  // Bouncing big yellow arrow
  at(512 + Math.sin(t * 7) * 10, 850, 1, 0, () => poly([[-30, -44], [38, 0], [-30, 44]], K.lime));

  // Right green summary note card!
  at(795, 850, pop(t, go) || 0.92, 0.03, () => {
    card(-215, -310, 430, 620, 38, K.white);
    rr(-190, -284, 380, 84, 24, K.emerald);
    txt('SUMMARY NOTE', 0, -242, 30, K.white, 'Mono', 'center', 700);
    ['What we built', 'Key decisions', 'File locations', 'Next step'].forEach((s, i) => {
      const yy = -120 + i * 108;
      rr(-178, yy - 36, 356, 72, 20, K.mintSoft);
      checkBadge(-132, yy, 22, K.emerald);
      txt(s, -92, yy + 2, 28, K.ink, 'Inter', 'left', 800);
    });
  });

  sticker(W / 2, 1228, pop(t, go + 0.35), -0.04, 'NEW CHAT CONTINUES ✓', K.ink, K.lime, 44);
}

// ---------------- 10. CATCH (42.63..46.84s): MARIGOLD + GIANT 5 MIN VS 5 HRS BARS ----------------
function catchScene(t) {
  const fT = cue('catch', 3, -0.05);
  popStage(t, K.yellow, 0.14, true, 820);
  chrome('catch', true, 'Slow down once · stop untangling guesses');

  sticker(W / 2, 352, pop(t, T.catch + 0.1), -0.03, 'THE CATCH', K.ink, K.lime, 64);

  // Huge white racing track card — high-contrast dark labels!
  card(68, 492, 944, 616, 40, K.white);

  // Top lane: 5 min
  txt('WITH SKILLS  ·  THINK FIRST', 124, 588, 28, K.emeraldDk, 'Mono', 'left', 700);
  rr(124, 628, 832, 124, 30, '#cbd5e1');
  rr(124, 628, Math.max(120, 180 * ease(t, fT, 0.45)), 124, 30, K.lime);
  txt('5 min ✓', 332, 692, 56, K.ink, 'Bric', 'left', 800);

  // Bottom lane: 5 hrs
  txt('GUESSING  ·  UNTANGLE LATER', 124, 838, 28, '#b91c1c', 'Mono', 'left', 700);
  const p2 = ease(t, fT + 0.25, 2.1);
  txt(`${lerp(0.5, 5.0, p2).toFixed(1)} hrs`, 956, 838, 42, '#b91c1c', 'Bric', 'right', 800);
  rr(124, 878, 832, 124, 30, '#cbd5e1');
  rr(124, 878, Math.max(120, 832 * p2), 124, 30, K.coral);

  sticker(W / 2, 1200, pop(t, fT + 0.9), 0.02, '5 MIN BEATS 5 HRS', K.cobalt, K.white, 48);
}

// ---------------- 11. CTA (ZERO LEAK!): ACID-LIME Comment "SKILLS" -> DM Link + PDF ----------------
function ctaScene(t) {
  popStage(t, K.lime, 0.14, true, 780);
  chrome('cta', true, 'Free & MIT licensed · sent straight to your DMs');
  const kwT = cue('cta', 1, -0.25);
  const typed = 'SKILLS'.slice(0, Math.max(0, Math.min(6, Math.floor((t - kwT) / 0.09))));
  const sent = t >= kwT + 0.62;

  txt('Comment', W / 2, 344, 86, K.ink, 'Bric', 'center', 800);

  // Signature huge white rounded Comment SKILLS ↑ bar!
  card(84, 434, 912, 178, 89, K.white);
  txt(typed || 'SKILLS', 164, 526, 78, typed ? K.ink : '#cbd5e1', 'Bric', 'left', 800);
  at(902, 523, 1 + 0.14 * hit(t, kwT + 0.62, 6), 0, () => {
    dot(0, 0, 62, sent ? K.emerald : K.coral);
    txt('↑', 0, 2, 64, K.white, 'Bric', 'center', 800);
  });
  confetti(902, 523, t, kwT + 0.62, 38);

  // Two stacked dark checklist pills
  [['Direct repo link (362K ★ · Free)', 724, 0.20], ['Top 5 Skills PDF cheat sheet', 858, 0.45]].forEach(([s, y, d]) => {
    at(W / 2, y, pop(t, T.cta + d) || 0.94, 0, () => {
      card(-420, -52, 840, 104, 52, K.ink);
      checkBadge(-352, 0, 28, K.lime, K.ink);
      txt(s, 22, 2, 33, K.white, 'Inter', 'center', 800);
    });
  });

  // Clean locked mystery DM card (ZERO creator name, ZERO URL leaked!)
  at(W / 2, 1110, 1, 0, () => {
    card(-285, -76, 570, 152, 76, K.white);
    dot(-198, 0, 52, K.ink);
    txt('?', -198, 4, 58, K.lime, 'Bric', 'center', 800);
    txt('Repo revealed in DMs', -122, -16, 29, K.ink, 'Bric', 'left', 800);
    txt('38.5M installs · MIT', -122, 28, 24, K.emerald, 'Mono', 'left', 700);
  });
}

// ---------------- DISPATCH (V12 order: reveal moved AFTER all 5 clear explanations!) ----------------
function renderAt(t) {
  if (t < T.twist) hookScene(t);
  else if (t < T.grill) twistScene(t);
  else if (t < T.docs) grillScene(t);
  else if (t < T.arch) docsScene(t);
  else if (t < T.tdd) archScene(t);
  else if (t < T.handoff) tddScene(t);
  else if (t < T.reveal) handoffScene(t);
  else if (t < T.catch) revealScene(t);
  else if (t < T.cta) catchScene(t);
  else ctaScene(t);
  drawCaption(t);
}

// ---------------- COVER V5: BOLD POP-COLOR `now-on-your-phone`/`linux-no-usb` DNA (1:1 Safe y: 445..1465, NO Matt Spoiler!) ----------------
window.cover = () => {
  popStage(1.2, K.cobalt, 0.14, true, 900);

  // Giant bold hook headline inside 1:1 grid!
  sticker(W / 2, 500, 1, -0.025, 'MYSTERY · 362K ★', K.yellow, K.ink, 42, 42);
  txt('38.5M installs.', W / 2, 622, 98, K.white, 'Bric', 'center', 800);
  sticker(W / 2, 742, 1, 0.02, '1 Text Folder?', K.coral, K.white, 72, 56);

  // Glossy yellow hero folder + 3 fanned bright cards!
  at(W / 2, 1072, 0.98, -0.015, () => {
    // 3 cards peeking up
    [[-216, -150, -0.16, K.lime, '/grill-me', K.ink], [0, -172, 0, K.white, '/tdd', K.ink], [204, -148, 0.14, K.sky, '/handoff', K.white]].forEach(([x, y, r, col, lbl, fg]) => {
      at(x, y, 1, r, () => {
        card(-122, -88, 244, 176, 26, col);
        txt(lbl, 0, -24, 28, fg, 'Mono', 'center', 700);
      });
    });
    // Big yellow folder front
    poly([[-340, -92], [-312, -150], [-80, -150], [-48, -92]], '#f59e0b');
    card(-340, -92, 680, 290, 38, K.yellow);
    txt('.agents/skills/', 0, -4, 52, K.ink, 'Mono', 'center', 700);
    rr(-210, 62, 420, 68, 34, K.ink);
    txt('58 Markdown notes', 0, 97, 30, K.lime, 'Bric', 'center', 800);
  });

  // Bold handle pill inside 1:1 crop!
  rr(394, 1348, 292, 64, 32, K.ink);
  dot(438, 1380, 12, K.coral);
  txt('@thelinuxdev', 562, 1381, 26, K.white, 'Mono', 'center', 700);
};

window.renderAt = renderAt;
renderAt(0);
window.ready = true;
