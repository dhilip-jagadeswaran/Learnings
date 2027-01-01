/* V3 motion layer: runs after app.js has painted frame t. Pure function of t.
   One idea per scene, on the word that names it; the camera moves only to what is being said. */
(function () {
  'use strict';
  const TL = window.TIMELINE, base = window.renderAt;
  const Q = (s, e = document) => e.querySelector(s), QA = (s, e = document) => [...e.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - Math.pow(1 - clamp(k), 3), io = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; };
  const P = (t, s, d) => clamp((t - s) / d), bump = (t, s, d) => (t > s && t < s + d ? Math.sin(Math.PI * (t - s) / d) : 0);
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s])), LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
  const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const w = (l, x) => { const f = LN[l].words.find(y => norm(y.text) === norm(x)); if (!f) throw Error(`no word ${x} in ${l}`); return f.t0; };
  const tok = (l, x) => LN[l].tokens.find(k => k.text.startsWith(x)).start;

  // scene contents (not the headline or terminal) go inside a camera
  const cams = {};
  QA('.scene').forEach(s => {
    const c = document.createElement('div'); c.className = 'cam';
    [...s.children].filter(e => !e.matches('.s-head,.term,.ex-term,.ex-cycle,#exSparks,.end-cta,.end-comment,.ld-pills,.ld-legend')).forEach(e => c.appendChild(e));
    let top = c;
    if (s.id === 'sc-execute') { top = document.createElement('div'); top.className = 'camwin'; top.appendChild(c); } // fixed window: the zoom never covers the headline
    s.insertBefore(top, s.children[1] || null); cams[s.id.slice(3)] = c;
  });
  const cam = (id, fx, fy, z, tx = fx, ty = fy) => { cams[id].style.transform = `translate(${(tx - fx * z).toFixed(2)}px,${(ty - fy * z).toFixed(2)}px) scale(${z.toFixed(4)})`; };
  // keyed camera: [[time, fx, fy, zoom, tx, ty], ...], each move takes d seconds
  function path(id, t, ks, d = .6) {
    let v = ks[0].slice(1);
    for (const k of ks.slice(1)) { const e = io(P(t, k[0], d)); v = v.map((a, i) => lerp(a, k[i + 1], e)); }
    cam(id, ...v);
  }

  const app = Q('#app'), fx = document.createElement('div'); fx.id = 'fx'; app.appendChild(fx);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 1080); svg.setAttribute('height', 1920); fx.appendChild(svg);
  const pool = { fly: [], shape: [] }; let used;
  function fly(text, x, y, c, o = 1, sc = 1, rot = 0, big = false) {
    const e = pool.fly[used.fly] || (pool.fly[used.fly] = fx.appendChild(document.createElement('div'))); used.fly++;
    e.className = 'fly' + (big ? ' big' : ''); if (e.textContent !== text) e.textContent = text;
    e.style.cssText = `--c:${c};opacity:${clamp(o).toFixed(3)};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
  }
  function shape(d, c, o, sw = 3, dash = '') {
    const e = pool.shape[used.shape] || (pool.shape[used.shape] = svg.appendChild(document.createElementNS(NS, 'path'))); used.shape++;
    for (const [k, v] of Object.entries({ d, stroke: c, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round', opacity: clamp(o).toFixed(3), 'stroke-dasharray': dash })) e.setAttribute(k, v);
  }
  const ring = (x, y, u, c, r = 90) => { if (u > 0 && u < 1) { const q = 12 + r * out(u); shape(`M${x - q} ${y}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0`, c, (1 - u) * .9, 4 * (1 - u) + 1); } };
  const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  function beam(a, b, k, c, o = 1) { // curve that draws itself from a to b, with a light running along it
    if (k <= 0 || o <= 0) return;
    const m = (a.x + b.x) / 2, L = Math.hypot(b.x - a.x, b.y - a.y) * 1.15;
    const d = `M${a.x} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
    shape(d, c, o * .25, 10, `${L * k} 9999`); shape(d, c, o, 3, `${L * k} 9999`);
  }
  const arc = (a, b, e, h) => [lerp(a.x, b.x, e), lerp(a.y, b.y, e) - Math.sin(Math.PI * e) * h];
  // bounding boxes measured on a source line of a <div class="code"> block
  const lineAt = (code, i, n) => { const r = code.getBoundingClientRect(); return { x: r.right - 6, y: r.top + (r.height - 8) * (i + .8) / (n + .35) }; };

  // ── the file rail: which file are we holding right now ──
  const NODES = ['hello.c', 'hello.i', 'hello.s', 'hello.o', 'a.out', 'CPU'], COL = ['#CBD5E1', '#22D3EE', '#FBBF24', '#E879F9', '#A3E635', '#F0ABFC'];
  const NX = i => 40 + i * 166;
  const rail = document.createElement('div'); rail.id = 'rail';
  rail.innerHTML = '<div class="ln" style="left:40px;width:830px"></div><div class="fill" style="left:40px"></div>' + NODES.map((n, i) => `<span class="nd" style="left:${NX(i)}px;transform:translateX(-50%)">${n}</span>`).join('') + '<div class="pk"></div>';
  app.appendChild(rail);
  const rn = QA('.nd', rail), rf = Q('.fill', rail), rp = Q('.pk', rail);
  const HOPS = [tok('L4', 'hello.i'), tok('L5', 'hello.s'), tok('L6', 'hello.o'), tok('L7', 'a.out'), w('L9', 'cpu')].map(x => x - .35);

  const F = {};
  // 1 · source text bounces off the CPU, then becomes bytes and goes in
  const WORDS = ['#include', 'int main', 'printf', 'return 0', '"Hello"'], HEX = ['48', '8d', '3d', 'e8', '31', 'c0', 'c3', '0f', '05', '48', '83', 'c4'];
  const hx = Q('#hookX'), tBec = w('L2', 'become'), tNum = w('L1', 'numbers');
  const okTag = Q('#hookTagB');
  F.hook = t => {
    const A = { x: 440, y: 800 }, B = { x: 562, y: 790 }, core = mid(Q('#hookChip .chip-die'));
    for (let i = 0; i < 7; i++) {
      const u = (t - (.5 + i * .72)) / 1.05; if (u <= 0 || u >= 1 || t > tBec - .1) continue;
      const a = { x: 330, y: 730 + (i % 4) * 34 };
      if (u < .45) { const e = io(u / .45), [x, y] = arc(a, B, e, 50); fly(WORDS[i % 5], x, y, '#FCD34D', u * 8, .9 + .15 * e); }
      else { const v = (u - .45) / .55; fly(WORDS[i % 5], B.x - 150 * out(v), B.y - 70 * Math.sin(Math.PI * v * .9) + 190 * v * v, '#FB7185', 1 - v, 1 - .2 * v, -40 * v); }
      ring(B.x, B.y, (u - .45) / .3, '#FB7185', 46);
    }
    const g = io(P(t, tBec - .15, .35));
    hx.style.background = g > .5 ? 'radial-gradient(circle at 35% 30%,#D9F99D,#65A30D 70%)' : ''; hx.textContent = g > .5 ? '✓' : '✕';
    if (g > 0) hx.style.transform = `scale(${(Math.abs(1 - 2 * g) * .9 + .1 + .12 * bump(t, tBec + .2, .3)).toFixed(3)})`;
    if (g > .5) hx.style.boxShadow = '0 0 0 8px rgba(163,230,53,.16),0 0 40px rgba(163,230,53,.45)';
    else hx.style.boxShadow = '';
    let hit = 0;
    for (let i = 0; i < 16; i++) {
      const s = tBec + .05 + i * .125, u = (t - s) / .62; if (u > 1 && u < 1.5) hit = Math.max(hit, 1.5 - u);
      if (u <= 0 || u >= 1) continue;
      const [x, y] = arc({ x: 340, y: 740 + (i % 3) * 40 }, core, io(u), 90 + (i % 3) * 30);
      fly(HEX[i % 12], x, y, i % 2 ? '#67E8F9' : '#F0ABFC', Math.min(u * 6, (1 - u) * 5), 1.15 - .45 * u);
    }
    ring(core.x, core.y, ((t - tBec - .6) % .5) / .5 * (t > tBec + .6 ? 1 : 0), '#F0ABFC', 130);
    const z = 1 + .035 * io(P(t, tNum - .2, .9)) + .03 * io(P(t, tBec - .1, 1.2));
    cam('hook', 540, 800, z);
    if (hit) QA('#hookChip .die-cores i').forEach(e => { e.style.opacity = clamp(+e.style.opacity + hit * 1.4).toFixed(2); });
  };

  // 2 · one file card is handed down the line; each tool stamps it
  const rows = QA('.pl-row'), tools = QA('.pl-tool'), tw = ['preprocessor', 'compiler', 'assembler', 'linker'].map(x => w('L3', x)), pk = Q('#plPacket');
  F.pipeline = t => {
    pk.style.opacity = 0;
    const T0 = SC.pipeline.start + .55, land = [T0, ...tw.map(x => x + .3)];
    let cur = 0; land.forEach((s, i) => { if (t >= s - .16) cur = i; });
    rows.forEach((r, i) => {
      const k = io(P(t, land[i] - .12, .3));
      r.style.opacity = (+r.style.opacity * lerp(.34, i === cur ? 1 : .8, k)).toFixed(3);
      r.style.transform += ` scale(${(1 + .035 * (i === cur ? k : 0) + .03 * bump(t, land[i] - .05, .35)).toFixed(4)})`;
      const m = mid(r); ring(m.l + 36, m.y, (t - land[i]) / .5, COL[i], 90);
    });
    tools.forEach((e, i) => { e.style.transform += ` scale(${(1 + .22 * bump(t, tw[i] - .02, .42)).toFixed(3)})`; e.style.transformOrigin = '0 50%'; });
    const y = i => mid(rows[i]).y; let py = y(0), x = 0, sq = 1;
    for (let i = 1; i < 5; i++) { const u = P(t, land[i] - .46, .46), e = io(u); py = lerp(py, y(i), e); if (u > 0 && u < 1) { x = 46 * Math.sin(Math.PI * u); sq = 1 + .12 * Math.sin(Math.PI * u); } }
    fly(NODES[cur], 905 + x * .6, py, COL[cur], P(t, T0 - .2, .3), sq, x * .08, true);
    const q = io(P(t, tw[0] - .4, tw[3] - tw[0] + .8)); cam('pipeline', 540, lerp(700, 1040, q), 1 + .03 * Math.sin(Math.PI * q) + .02 * q);
  };

  // 3 · the #include line opens up and the headers pour into hello.i
  const inc = tok('L4', '#include'), past = w('L4', 'pasting'), still = tok('L4', 'hello.i'), ppCode = Q('#ppSrc .code'), deck = Q('#ppDeck .pp-face');
  const H = ['typedef …', 'extern int printf(…)', 'extern int puts(…)', 'struct _IO_FILE', 'size_t', '__restrict', 'FILE *stdout', '#define EOF'];
  const stl = Q('.pp-still');
  F.preprocess = t => {
    const a = lineAt(ppCode, 0, 6), d = mid(deck), k = io(P(t, inc - .25, .4)), o = k * (1 - P(t, still, .4));
    const r = ppCode.getBoundingClientRect();
    if (o > 0) shape(`M${r.left + 12} ${a.y + 15}H${r.left + 12 + (r.width - 30) * k}`, '#22D3EE', o, 4);
    beam({ x: a.x - 20, y: a.y }, { x: d.l + 10, y: d.y - 60 }, k, '#22D3EE', o);
    for (let i = 0; i < 9; i++) {
      const u = (t - (inc + .05 + i * .34)) / .8; if (u <= 0 || u >= 1 || t > still + .5) continue;
      const [x, y] = arc({ x: a.x - 30, y: a.y }, { x: d.l + 190 + (i * 67) % 130, y: d.t + 130 + (i * 83) % 260 }, io(u), 30);
      fly(H[i % 8], x, y, i % 3 ? '#67E8F9' : '#F0ABFC', Math.min(u * 6, (1 - u) * 4), .7 + .25 * Math.sin(Math.PI * u), 6 - 12 * u);
    }
    stl.style.transform = `scale(${(1 + .35 * bump(t, w('L4', 'still') - .05, .5)).toFixed(3)})`;
    path('preprocess', t, [[0, 540, 1090, 1], [past - .5, 540, 1090, 1.045, 540, 1090]].map(v => v.length < 6 ? [...v, v[1], v[2]] : v), 1.1);
  };

  // 4 · each C line lights the assembly it turned into: load, call, return
  const asm = QA('#sc-compile .asm .ln'), cpCode = Q('#cpIn .code'), find = s => asm.findIndex(e => e.textContent.trim().startsWith(s));
  const PAIR = [['load', 'leaq', 1], ['call', 'call', 1], ['return', 'ret', 2]].map(([s, m, c]) => ({ t: w('L5', s) - .06, i: find(m), c }));
  const tTr = w('L5', 'translates'), one = w('L5', 'one');
  if (PAIR.some(p => p.i < 0)) throw Error('asm line missing');
  F.compile = t => {
    const o = mid(Q('#cpOut'));
    for (let i = 0; i < 8; i++) {
      const u = (t - (tTr - .1 + i * .15)) / .7; if (u <= 0 || u >= 1) continue;
      const s = lineAt(cpCode, i % 4, 4), [x, y] = arc({ x: s.x - 60, y: s.y }, { x: o.l + 120, y: o.t + 90 + i * 34 }, io(u), 60);
      fly(u < .5 ? ['int', 'main', 'printf', 'return'][i % 4] : ['subq', 'leaq', 'call', 'ret'][i % 4], x, y, u < .5 ? '#67E8F9' : '#FBBF24', Math.min(u * 6, (1 - u) * 5), 1);
    }
    let on = -1; PAIR.forEach((p, i) => { if (t >= p.t) on = i; });
    asm.forEach((e, i) => {
      const p = PAIR.findIndex(q => q.i === i), hot = p >= 0 && p === on, scan = on < 0 && t > one && Math.floor((t - one) / .17) === i;
      e.style.background = hot ? 'rgba(251,191,36,.24)' : scan ? 'rgba(251,191,36,.13)' : 'transparent';
      e.style.boxShadow = hot ? 'inset 5px 0 0 #FBBF24,0 0 26px rgba(251,191,36,.3)' : 'none';
      if (on >= 0) e.style.opacity = hot ? 1 : p >= 0 && p < on ? .85 : .42;
      if (hot) e.style.transform = `translateX(${(12 * out(P(t, PAIR[p].t, .25))).toFixed(1)}px)`;
    });
    if (on >= 0) { const p = PAIR[on], m = mid(asm[p.i]), s = lineAt(cpCode, p.c, 4); beam({ x: s.x - 6, y: s.y }, { x: m.l + 4, y: m.y }, out(P(t, p.t, .28)), '#FBBF24'); }
    path('compile', t, [[0, 540, 1100, 1, 540, 1100], [one - .4, 540, 1100, 1.045, 540, 1100]], 1);
  };

  // 5 · text scrambles into bytes; the holes stay empty until the linker
  const by = QA('#sc-assemble .as-row .by').map(e => ({ e, h: e.textContent.split(' ') })), tUn = w('L6', 'unresolved'), tBy = w('L6', 'bytes');
  const rnd = (a, b, c) => { const x = Math.sin(a * 91.7 + b * 47.3 + c * 13.1) * 43758.5; return Math.floor((x - Math.floor(x)) * 256).toString(16).padStart(2, '0'); };
  const asP = Q('#asPanel'), asR = QA('#sc-assemble .as-row');
  F.assemble = t => {
    const s0 = SC.assemble.start + .7, step = Math.max(.2, (tBy - s0) / 7);
    by.forEach(({ e, h }, i) => {
      const rel = i === 2 || i === 3, n = Math.floor((t - s0 - i * step) / .055);
      const html = h.map((b, j) => {
        const v = n < 0 ? '··' : n < j * 2 + 3 ? rnd(i, j, n) : b;
        return rel && b === '00' && n > j * 2 + 3 ? `<span class="hole" style="background:rgba(251,113,133,${(t > tUn - .1 ? .16 + .2 * (.5 + .5 * Math.sin((t - tUn) * 9)) : .06).toFixed(2)})">${t > tUn - .1 ? '??' : b}</span>` : v;
      }).join(' ');
      if (e._h !== html) { e.innerHTML = html; e._h = html; }
      const k = bump(t, s0 + i * step - .05, step + .15);
      if (k > 0) { const m = mid(asR[i]); shape(`M${m.l + 14} ${m.b - 2}H${m.r - 14}`, '#E879F9', k, 3); asR[i].style.background = `rgba(232,121,249,${(.13 * k).toFixed(3)})`; } else asR[i].style.background = '';
      if (t > tUn - .1) asR[i].style.opacity = rel ? 1 : lerp(1, .4, io(P(t, tUn - .1, .4))).toFixed(2);
    });
    if (t > tUn - .1) { const m = mid(asR[2]), n = mid(asR[3]); ring(m.x, (m.y + n.y) / 2, (t - tUn) / .6, '#FB7185', 220); }
    path('assemble', t, [[0, 540, 1110, 1, 540, 1110], [tUn - .5, 540, 1110, 1.04, 540, 1110]], .8);
  };

  // 6 · pieces fly into a.out and fill the hole
  const tAdd = w('L7', 'adds'), tRes = w('L7', 'resolves'), tWr = w('L7', 'writes'), tA = tok('L7', 'a.out'), ins = [0, 1, 2].map(i => Q('#lkIn' + i)), tl = Q('.lk-tool');
  const hole = Q('#lkRow4 .v'), LP = [['main', '.text', '.rela'], ['_start', 'crt1', 'crti'], ['puts', 'write', 'printf']], LC = ['#E879F9', '#FBBF24', '#22D3EE'];
  const lt = [tAdd - .5, w('L7', 'startup'), w('L7', 'lib')];
  const lks = Q('#lkLinks svg');
  F.link = t => {
    const up = io(P(t, tWr - .5, .55)), wrap = Q('#lkLinks');
    wrap.style.transform = `translateY(${(200 * (1 - up)).toFixed(1)}px)`; lks.style.opacity = up.toFixed(3);
    tl.style.transform += ` scale(${lerp(1.12, 1, up).toFixed(3)})`;
    if (up < 1) for (let i = 0; i < 3; i++) { const a = mid(ins[i]), q = mid(tl), k = out(P(t, lt[i] - .15, .45)), ex = q.x + (i - 1) * 190; if (k > 0) shape(`M${a.x} ${a.b}C${a.x} ${a.b + 100} ${ex} ${q.t - 100} ${ex} ${q.t}`, LC[i], .55 * (1 - up), 3, `${k * 420} 9999`); }
    const m = mid(tl), oR = mid(Q('#lkOut'));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
      const u = (t - (lt[i] + j * .2)) / .75; if (u <= 0 || u >= 1) continue;
      const a = mid(ins[i]), [x, y] = arc({ x: a.x, y: a.b - 10 }, { x: m.x + (i - 1) * 190, y: m.t + 6 }, io(u), 0);
      fly(LP[i][j % 3], x, y, LC[i], Math.min(u * 6, (1 - u) * 5), 1.05 - .3 * u);
    }
    tl.style.transform += ` scale(${(1 + [0, 1, 2].reduce((s, i) => s + .05 * bump(t, lt[i] + .5, .7), 0)).toFixed(3)})`;
    for (let j = 0; j < 9; j++) {
      const u = (t - (tWr - .45 + j * .07)) / .5; if (u <= 0 || u >= 1) continue;
      const [x, y] = arc({ x: m.x - 200 + j * 50, y: m.y }, { x: oR.x - 160 + j * 40, y: oR.y }, io(u), 0); fly(LP[j % 3][j % 2], x, y, LC[j % 3], Math.min(u * 6, (1 - u) * 4), .9);
    }
    const k = P(t, tA - .1, .3), v = k <= 0 ? 'e8 ?? ?? ?? ??' : k < 1 ? 'e8 ' + [0, 1, 2, 3].map(j => rnd(j, 3, Math.floor(k * 6))).join(' ') : 'e8 dc ff ff ff';
    if (hole.textContent !== v) hole.textContent = v;
    hole.style.color = k < 1 ? '#FB7185' : '#BEF264';
    if (t > tA) { const h = mid(hole); ring(h.x, h.y, (t - tA - .2) / .6, '#A3E635', 150); }
    path('link', t, [[0, 540, 1090, 1, 540, 1090], [tWr - .3, 540, 1090, 1.05, 540, 1090]], .7);
  };

  // 7 · a.out drops into memory, libc is joined, execution jumps to _start
  const tK = w('L8', 'kernel'), tMap = w('L8', 'maps'), tDy = w('L8', 'dynamic'), tLo = w('L8', 'loads'), tJ = w('L8', 'jumps'), mb = [0, 1, 2, 3, 4, 5, 6].map(i => Q('#mb' + i)), ent = Q('#ldEntry');
  F.load = t => {
    const drop = (label, c, to, s) => { const u = (t - s) / .65; if (u > 0 && u < 1) { const b = mid(to), e = io(u); fly(label, lerp(540, b.x, e), lerp(470, b.y, e), c, Math.min(u * 6, (1 - u) * 5), 1.2 - .4 * u, 0, true); } if (u > .9) { const b = mid(to); ring(b.x, b.y, (u - .9) / .7, c, 110); } };
    drop('.text', '#E879F9', mb[2], tMap - .55); drop('.rodata', '#FBBF24', mb[4], tMap - .25); drop('.data', '#22D3EE', mb[5], tMap + .02); drop('libc.so.6', '#A78BFA', mb[3], tLo - .5);
    const a = mid(mb[3]), b = mid(mb[6]);
    if (t > tLo + .3) beam(a, b, out(P(t, tLo + .3, .5)), '#67E8F9', t > tJ + .7 ? .35 : .9);
    const u = P(t, tJ - .25, .5); if (u > 0 && u < 1) { const [x, y] = arc(a, b, io(u), 130); fly('RIP', x, y, '#A3E635', 1, 1.1, 0, true); }
    ring(b.x, b.y, (t - tJ - .22) / .7, '#A3E635', 190); ring(b.x, b.y, (t - tJ - .4) / .7, '#A3E635', 130);
    if (t > tJ + .2) mb[6].style.filter = 'brightness(1.7)';
    path('load', t, [[0, 540, 800, 1, 540, 800], [tMap - .3, 540, 1000, 1.05, 530, 1000], [tDy, 580, 1000, 1.07, 560, 1000], [tJ - .2, 520, 1000, 1.08, 530, 1000]], .8);
  };

  // 8 · camera goes to the stage being named, then pulls back for the output
  const tF = w('L9', 'fetch'), tD = w('L9', 'decode'), tE = w('L9', 'execute'), tW = w('L9', 'write'), tS = w('L9', 'syscall'), tP = w('L9', 'prints'), tH = w('L9', 'hello');
  const line = Q('.ex-line'), mods = [Q('#exFetch'), Q('#exDecode'), Q('#exExec'), Q('#exRegs')];
  F.execute = t => {
    path('execute', t, [[0, 540, 680, 1, 540, 680], [tF - .45, 202, 606, 1.5, 340, 682], [tD - .3, 511, 594, 1.62, 540, 682], [tE - .3, 511, 829, 1.62, 540, 682], [tW - .3, 852, 735, 1.35, 700, 682], [tP - .35, 540, 680, 1, 540, 680]], .5);
    const f = t < tF - .3 || t > tP - .2 ? -1 : t < tD - .15 ? 0 : t < tE - .15 ? 1 : t < tW - .15 ? 2 : 3;
    mods.forEach((e, i) => { e.style.opacity = f < 0 || f === i || (f === 3 && i === 2) ? 1 : .35; });
    line.style.transformOrigin = '0 50%'; line.style.transform = `scale(${(1 + .16 * bump(t, tH - .05, .5)).toFixed(3)})`;
    const o = mid(line); ring(260, o.y, (t - tH) / .7, '#A3E635', 260);
    if (t > tP - .3 && t < tH + .1) for (let i = 0; i < 14; i++) {
      const u = (t - (tP - .25 + i * .05)) / .5; if (u <= 0 || u >= 1) continue;
      const [x, y] = arc({ x: 780, y: 740 }, { x: 110 + i * 26, y: o.y }, io(u), 60); fly(['48', '65', '6c', '6c', '6f', '2c', '20', '57', '6f', '72', '6c', '64', '21', '0a'][i], x, y, '#67E8F9', Math.min(u * 6, (1 - u) * 5), .95);
    }
  };

  // 9 · each file type pops on its word, light sweep on the button
  const my = QA('.myth'), cta = Q('#endCta'), sh = cta.appendChild(document.createElement('div')); sh.className = 'cta-sheen';
  const tHx = w('L10', 'hex'), tLx = w('L10', 'linux'), tC = LN.L11.start, tFo = w('L11', 'follow');
  F.end = t => {
    const f = t < tHx + .1 ? -1 : t < tLx - .1 ? 1 : t < tC ? 0 : -1;
    my.forEach((e, i) => { const on = f === i; e.style.opacity = (+e.style.opacity * (f < 0 || on ? 1 : .45)).toFixed(3); if (on) e.style.transform += ` scale(${(1 + .03 * out(P(t, i ? tHx + .1 : tLx - .1, .3))).toFixed(3)})`; e.style.transformOrigin = '0 50%'; });
    sh.style.left = `${-200 + 1300 * io(P(t, tFo - .15, 1.1))}px`;
    cta.style.transform += ` scale(${(1 + .035 * bump(t, tFo - .05, .5)).toFixed(4)})`;
    cam('end', 540, 700, 1);
  };

  // seams: every scene leaves to the left and the next arrives from the right, cut while moving
  const ids = TL.scenes.map(s => s.id), els = ids.map(i => Q('#sc-' + i));
  window.renderAt = t => {
    base(t); used = { fly: 0, shape: 0 }; fx.style.display = rail.style.display = 'block';
    const i = Math.max(0, TL.scenes.findIndex(s => t >= s.start && t < s.end)), s = TL.scenes[i], last = i === ids.length - 1;
    const kin = i ? P(t, s.start, .42) : 1, kout = last ? 0 : P(t, s.end - .2, .2);
    const x = i && kin < 1 ? 210 * Math.pow(1 - kin, 3) : -210 * Math.pow(kout, 3), o = Math.min(i ? .25 + .75 * P(t, s.start, .16) : 1, 1 - .75 * kout * kout);
    els[i].style.transform = i === 0 ? `translateX(${x.toFixed(1)}px)` : 'none';
    F[s.id](t);
    els[i].style.transform = `translateX(${x.toFixed(1)}px)`; els[i].style.opacity = o.toFixed(3);
    fx.style.transform = `translateX(${x.toFixed(1)}px)`; fx.style.opacity = o.toFixed(3);
    if (last) { const f = P(t, TL.duration - .25, .25); els[i].style.opacity = (1 - .9 * f).toFixed(3); }
    pool.fly.slice(used.fly).forEach(e => { e.style.opacity = 0; }); pool.shape.slice(used.shape).forEach(e => e.setAttribute('opacity', 0));
    // rail
    let r = 0; HOPS.forEach(h => { r += io(P(t, h, .6)); });
    const n = Math.round(r); rf.style.width = `${166 * r}px`; rp.style.left = `${40 + 166 * r}px`;
    rp.style.background = COL[n]; rp.style.boxShadow = `0 0 18px 4px ${COL[n]}`; rp.style.transform = `scale(${(1 + .5 * Math.sin(Math.PI * (r - Math.floor(r)))).toFixed(3)})`;
    rn.forEach((e, j) => { e.style.color = j === n ? COL[j] : j < n ? '#B6C2D4' : '#7C8AA0'; });
    // active caption word pops once
    const a = Q('#captions .tok.active');
    if (a) { const L = TL.lines.find(l => t >= l.start - .1 && l.tokens.some(k => k.text === a.textContent) && t < l.end + .45); const k = L && L.tokens.filter(k => t >= k.start - .02).pop(); if (k) a.style.transform = `scale(${(1 + .09 * (1 - out(P(t, k.start - .02, .22)))).toFixed(3)})`; }
    QA('#captions .tok:not(.active)').forEach(e => { e.style.transform = ''; });
  };
  const cv = window.renderCover; window.renderCover = () => { fx.style.display = rail.style.display = 'none'; cv(); };
  window.renderAt(0);
})();
