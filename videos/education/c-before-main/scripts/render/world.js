/* Top: one kitchen that fills up as the program starts. Bottom: the same moment in real memory. Pure function of t; every move starts on its spoken word. */
(() => {
  const TL = window.TIMELINE, svg = document.getElementById('s'), caps = document.getElementById('caps');
  const clamp = x => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k;
  const io = k => { k = clamp(k); return k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; };
  const pop = k => { k = clamp(k) - 1; return k === -1 ? 0 : 1 + 2.4 * k ** 3 + 1.4 * k * k; };
  const P = (t, s, d = .5) => clamp((t - s) / d);
  const bump = (t, s, d) => Math.sin(Math.PI * P(t, s, d));
  const byId = a => Object.fromEntries(a.map(x => [x.id, x])), S = byId(TL.scenes), L = byId(TL.lines);
  const w = (l, x, n = 0) => {
    const f = L[l].words.filter(y => y.text.toLowerCase().replace(/[^a-z]/g, '') === x)[n];
    if (!f) throw Error(`no word ${x} in ${l}`);
    return f.t0;
  };
  for (const id of ['hook', 'empty', 'kernel', 'loader', 'start', 'main', 'recap', 'end']) if (!S[id]) throw Error(`no scene ${id}`);

  const C = { kernel: '#60a5fa', loader: '#fb923c', start: '#4ade80', main: '#f8fafc', ink: '#0b1020', gold: '#fbbf24', red: '#fb7185' };
  const g = (tf, body, o = 1) => o <= 0 ? '' : `<g transform="${tf}" opacity="${o.toFixed(3)}">${body}</g>`;
  const txt = (x, y, s, size, fill = '#f8fafc', cls = '', a = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${a}" class="${cls}" xml:space="preserve">${s}</text>`;
  const box = (x, y, wd, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, c, sw) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;

  const HAT = {
    kernel: '<path d="M-44 -252a44 42 0 0 1 88 0z" fill="#2563eb"/><rect x="-54" y="-258" width="108" height="12" rx="6" fill="#1d4ed8"/>',
    loader: '<path d="M-40 -254a40 34 0 0 1 80 0z" fill="#c2410c"/><rect x="0" y="-260" width="64" height="11" rx="5" fill="#9a3412"/>',
    start: '<path d="M-38 -250q4 -40 40 -36q36 0 36 36q-38 -18 -76 0z" fill="#422006"/>',
    main: '<path d="M-36 -258v-34a27 27 0 0 1 12 -50a34 34 0 0 1 50 0a27 27 0 0 1 10 50v34z" fill="#fff" stroke="#cbd5e1" stroke-width="3"/>',
  };
  // who: kernel | loader | start | main. y is the floor. mv = 0..1 walking, arm = degrees the right arm is raised
  function person(who, x, y, { tag = who, mv = 0, arm = 0, s = 1, o = 1, held = '', look = 0 } = {}) {
    const sw = Math.sin(x / 22) * 30 * mv, c = C[who], body = who === 'main' ? '#e2e8f0' : c;
    const name = tag === 'main' ? 'main()' : tag === 'start' ? '_start' : tag, tw = name.length * 24 + 44, ty = who === 'main' ? -412 : -366;
    return g(`translate(${x.toFixed(1)} ${(y - Math.abs(sw) * .25).toFixed(1)}) scale(${s.toFixed(3)})`,
      line(-18, -90, -18 + sw, -8, '#334155', 30) + line(18, -90, 18 - sw, -8, '#334155', 30)
      + line(-44, -176, -66 - sw * .5, -112, body, 24)
      + box(-52, -204, 104, 126, 34, body) + (who === 'main' ? '<path d="M-14 -190h28l-14 26z" fill="#ef4444"/>' : '')
      + `<circle cy="-240" r="40" fill="#f2c199"/><circle cx="${-13 + look}" cy="-240" r="5" fill="#1e293b"/><circle cx="${15 + look}" cy="-240" r="5" fill="#1e293b"/><path d="M${-10 + look} -222q11 10 22 0" stroke="#1e293b" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + HAT[who]
      + `<g transform="rotate(${-arm} 44 -176)">${line(44, -176, 66, -112, body, 24)}<g transform="translate(68 -104)">${held}</g></g>`
      + (tag ? box(-tw / 2, ty, tw, 58, 29, c) + txt(0, ty + 42, name, 39, C.ink, 'm') : ''), o);
  }
  const bell = '<path d="M-24 22q6 -8 6 -24a18 18 0 0 1 36 0q0 16 6 24z" fill="#fbbf24"/><circle cy="28" r="7" fill="#b45309"/>';
  const spatula = c => `<rect x="-7" y="-10" width="14" height="92" rx="7" fill="${c}"/><rect x="-28" y="-72" width="56" height="66" rx="12" fill="${c}"/>`;
  const spatulaGap = '<rect x="-7" y="-10" width="14" height="92" rx="7"/><rect x="-28" y="-72" width="56" height="66" rx="12"/>';
  const bubble = (x, y, s, k, wd) => g(`translate(${x} ${y}) scale(${pop(k).toFixed(3)})`, box(-wd / 2, -56, wd, 84, 24, '#fff') + '<path d="M-20 24l8 34l26 -34z" fill="#fff"/>' + txt(0, 2, s, 42, C.ink), k > 0 ? 1 : 0);

  function headline(big, small, color, k) {
    return g(`translate(${(60 * (1 - io(k))).toFixed(1)} 0)`, txt(70, 236, big, 72, color, '', 'start') + txt(70, 290, small, 40, '#cbd5e1', '', 'start'), io(k));
  }
  const NAMES = ['kernel', 'loader', 'start', 'main'], label = n => n === 'main' ? 'main()' : n === 'start' ? '_start' : n;
  function rail(cur) { // who is working now
    return NAMES.map((n, i) => {
      const x = 70 + i * 240, on = i === cur, done = i < cur;
      return (i ? line(x - 18, 342, x - 6, 342, done || on ? '#94a3b8' : '#334155', 5) : '')
        + box(x, 314, 216, 56, 28, on ? C[n] : done ? '#1e293b' : 'none', `stroke="${on || done ? C[n] : '#475569'}" stroke-width="3"`)
        + txt(x + 108, 353, label(n), 32, on ? C.ink : done ? C[n] : '#94a3b8', 'm');
    }).join('');
  }

  // spoken cues
  const T = {
    wrong: w('L1', 'wrong'), h: ['three', 'things', 'run'].map(x => w('L1', x)),
    cannot: w('L2', 'cannot'), emp: w('L2', 'empty'),
    gives: w('L3', 'gives'), code: w('L3', 'code'), data: w('L3', 'data'), stack: w('L3', 'stack'), kit: w('L3', 'kitchen'),
    pf: w('L4', 'print'), never: w('L4', 'never'), load: w('L4', 'loader'), brings: w('L4', 'brings'), lib: w('L4', 'library'), tools: w('L4', 'tools'),
    st: w('L5', 'start'), tells: w('L5', 'tells'), turn: w('L5', 'your'),
    m6: w('L6', 'main'), runs: w('L6', 'runs'), call: w('L6', 'print'), hello: w('L6', 'hello'), before: w('L7', 'before'),
    r: [...['kernel', 'loader', 'start'].map(x => w('L7', x)), w('L7', 'main', 1)], com: w('L8', 'comment'), fol: w('L8', 'follow'),
  };
  const walk = (t, s, d, a, b) => { const k = P(t, s, d), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2; return { x: mix(a, b, e), mv: Math.sin(Math.PI * k) ** .5 || 0 }; };

  function hook(t) {
    const q = io(P(t, T.wrong - .1, .5)), m = walk(t, T.wrong - .1, .7, 540, 905), c = q > .5 ? C.red : C.gold;
    let o = txt(540, 236, 'Your program starts', 76) + `<text x="540" y="322" font-size="76" text-anchor="middle">${q < .5 ? `<tspan fill="#f8fafc">at </tspan><tspan fill="${C.gold}" class="m">main()</tspan><tspan fill="#f8fafc">?</tspan>` : `<tspan fill="${C.red}">before </tspan><tspan fill="${C.gold}" class="m">main()</tspan>`}</text>`;
    o += `<ellipse cx="${m.x}" cy="828" rx="130" ry="18" fill="#fbbf24" opacity=".16"/>` + line(70, 830, 1010, 830, '#334155', 6);
    o += g(`translate(${m.x} 410)`, box(-130, -44, 260, 70, 20, c) + `<path d="M-18 20h36l-18 28z" fill="${c}"/>` + txt(0, 5, q > .5 ? 'not first' : 'starts here?', 40, C.ink));
    o += person('main', m.x, 828, { mv: m.mv, s: .88, look: q > .5 ? -6 : 0 });
    ['kernel', 'loader', 'start'].forEach((n, i) => {
      const k = P(t, T.h[i] - .12, .35);
      if (k > 0) o += g(`translate(${150 + i * 245} 828) scale(${(.88 * pop(k)).toFixed(3)})`, person(n, 0, 0, { tag: '?' }));
    });
    return o;
  }
  // the viewer's own code, under the captions; it shrinks into the a.out file at the next scene
  function codeCard(t) {
    const k = io(P(t, S.empty.start - .05, .6));
    if (k >= 1) return '';
    const q = P(t, T.wrong - .1, .4), c = q > .5 ? C.red : C.gold, ln = (i, s, f = '#e2e8f0') => txt(110, 1242 + i * 66, s, 42, f, 'm', 'start');
    let o = box(70, 1116, 860, 394, 24, '#101a33', 'stroke="#475569" stroke-width="4"') + txt(110, 1172, 'your code', 34, '#94a3b8', '', 'start')
      + box(92, 1262, 816, 64, 12, c, 'opacity=".2"') + box(92, 1262, 10, 64, 5, c)
      + ln(0, '#include &lt;stdio.h&gt;', '#94a3b8') + ln(1, 'int main(void) {', C.gold) + ln(2, '  printf("Hello, World!\\n");') + ln(3, '}');
    ['kernel', 'loader', 'start'].forEach((n, i) => {
      const p = P(t, T.h[i] - .12, .35);
      o += g(`translate(${196 + i * 304} ${mix(980, 1030, io(p)).toFixed(1)})`, box(-126, -40, 252, 80, 20, C[n]) + txt(0, 18, '?', 52, C.ink), p * (1 - P(t, S.empty.start - .2, .2)));
    });
    return g(`translate(${mix(500, FILE.a[0], k).toFixed(1)} ${mix(1313, FILE.a[1], k).toFixed(1)}) scale(${mix(1, .16, k).toFixed(3)}) translate(-500 -1313)`, o, 1 - clamp(k * 4 - 3));
  }

  // ---------- the kitchen: local units 1175 x 560, drawn at .8 ----------
  function kitchen(t) {
    const lit = io(P(t, T.gives, .7)), fur = pop(P(t, T.kit - .15, .5)), got = P(t, T.brings + .1, .7), e = io(got), FL = 548;
    const id = TL.scenes.filter(s => t >= s.start).pop().id, sc = S[id], hk = P(t, sc.start - .1, .35);
    const H = {
      empty: ['main() is the chef', 'but the kitchen is empty', C.gold],
      kernel: ['The kernel', 'the core of Linux: gives space in memory', C.kernel],
      loader: ['The loader', 'brings in code you did not write', C.loader],
      start: ['_start', 'a tiny helper: calls main()', C.start],
      main: ['main()', 'now your own code runs', C.gold],
    }[id];
    const flash = bump(t, T.kit - .1, 1.1);
    let r = box(0, 0, 1175, 560, 30, '#101a33', `stroke="#475569" stroke-width="5" stroke-dasharray="18 16" opacity="${(1 - lit).toFixed(3)}"`)
      + g('', box(0, 0, 1175, 560, 30, '#24406f', `stroke="${flash > .05 ? '#dbeafe' : C.kernel}" stroke-width="${(7 + 9 * flash).toFixed(1)}"`) + '<path d="M4 468h1167v58a30 30 0 0 1 -30 30H34a30 30 0 0 1 -30 -30z" fill="#1a2f55"/>'
        + '<path d="M660 4L350 468H970z" fill="#fde68a" opacity=".10"/><rect x="615" y="4" width="90" height="16" rx="8" fill="#fde68a"/>', lit);
    // stove and screen arrive when "kitchen" is said
    const cook = P(t, T.runs - .1, .3) * (id === 'main' ? 1 : 0), stir = Math.sin((t - T.runs) * 9) * cook * (1 - P(t, T.hello + .9, .3));
    r += g(`translate(955 ${(FL + 260 * (1 - fur)).toFixed(1)})`, box(-150, -150, 300, 150, 14, '#94a3b8') + box(-150, -168, 300, 24, 10, '#e2e8f0') + box(-70, -112, 140, 84, 12, '#1e293b')
      + g(`translate(0 -176) rotate(${(stir * 7).toFixed(2)})`, box(-74, -24, 148, 26, 12, '#0f172a') + line(-72, -12, -132, -24, '#0f172a', 14)), clamp(fur * 2));
    const out = P(t, T.hello - .15, .65), scr = 'Hello, World!', shown = out < 1 ? [0, 1, 2, 3, 4].filter(i => out * 1.8 - i * .18 >= 1).length : 5 + Math.floor(8 * P(t, T.hello + .45, .25) + .001);
    r += g(`translate(1000 ${(104 - 60 * (1 - fur)).toFixed(1)})`, box(-160, -78, 320, 150, 18, '#020617', `stroke="${out > 0 ? '#a3e635' : '#64748b'}" stroke-width="6"`)
      + txt(0, -34, 'screen', 36, '#94a3b8') + txt(-142, 34, scr.slice(0, shown), 37, '#bef264', 'm', 'start'), clamp(fur * 2));
    // the recipe (your code), then the missing tool
    const rc = P(t, L.L4.start + .1, .45), miss = P(t, T.never - .1, .35), gone = id === 'main' ? 1 - P(t, T.runs - .25, .3) : 1;
    r += g(`translate(${(415 - 70 * (1 - io(rc))).toFixed(1)} 72)`, box(-190, -64, 380, 120, 14, '#fef3c7') + txt(-170, -26, 'your code', 36, '#92400e', '', 'start')
      + box(-176, -10, 136, 50, 8, got > .9 ? '#fdba74' : miss > 0 ? '#fda4af' : '#fde68a') + txt(-170, 27, 'printf("Hello…")', 36, C.ink, 'm', 'start'), io(rc));
    const ld = walk(t, T.load - .35, 1.0, 1400, 555), ldOut = walk(t, S.start.start - .15, .8, 555, 1400), lx = t < S.start.start - .15 ? ld : ldOut;
    r += g('translate(745 100)', `<g fill="none" stroke="${C.red}" stroke-width="5" stroke-dasharray="9 8">${spatulaGap}</g>` + txt(0, -24, '?', 48, C.red), miss * (1 - clamp(e * 3 - 2)));
    if (got > 0) r += g(`translate(${mix(655, 745, e).toFixed(1)} ${(mix(380, 100, e) - 30 * Math.sin(Math.PI * e)).toFixed(1)}) rotate(${(-200 * (1 - e)).toFixed(1)}) scale(${(1 + .2 * bump(t, T.tools - .05, .5)).toFixed(3)})`, spatula('#fdba74'), gone);
    r += g('translate(745 226)', txt(0, 0, 'printf', 38, '#fed7aa', 'm'), P(t, T.brings + .75, .3) * gone);

    let p = '';
    const inn = walk(t, S.main.start + .05, .95, 130, 735), shrug = bump(t, T.cannot - .1, .7) + bump(t, T.emp - .1, .7);
    const k1 = walk(t, S.kernel.start + .1, 1.0, 1400, 555), k2 = walk(t, S.loader.start - .1, .8, 555, 1400), kn = t < S.loader.start - .1 ? k1 : k2;
    if (id === 'kernel' || (id === 'loader' && k2.x < 1390)) p += person('kernel', kn.x, FL, { mv: kn.mv, arm: 130 * clamp([T.gives, T.code, T.data, T.stack].reduce((a, x) => a + bump(t, x - .2, .75), 0)), look: -5 });
    if (t > T.load - .35 && lx.x < 1390) {
      const crate = box(-96, -34, 140, 96, 10, '#b45309', 'stroke="#78350f" stroke-width="5"') + txt(-26, 8, 'C', 36, '#ffedd5') + txt(-26, 44, 'library', 36, '#ffedd5');
      p += person('loader', lx.x, FL, { mv: lx.mv, held: crate, look: -5 });
    }
    if (id === 'start' || id === 'main') {
      const a = walk(t, S.start.start + .1, 1.0, 1400, 555), b = walk(t, S.main.start - .05, .8, 555, 1400), n = t < S.main.start - .05 ? a : b;
      const ring = P(t, T.tells - .1, .2) * (1 - P(t, T.turn + .3, .3));
      if (n.x < 1390) p += person('start', n.x, FL, { mv: n.mv, arm: 120 * ring + 22 * ring * Math.sin((t - T.tells) * 22), held: bell, look: -5 });
      p += bubble(342, 236, 'your turn!', id === 'start' ? P(t, T.turn - .12, .3) : 0, 204);
    }
    p += person('main', id === 'main' ? inn.x : 130, FL, {
      mv: id === 'main' ? inn.mv : 0, arm: id === 'main' ? cook * 70 + 14 * stir : 60 * shrug,
      held: cook > 0 ? `<g transform="rotate(150) scale(.8)">${spatula('#fdba74')}</g>` : '', look: 6,
    });
    if (out > 0 && out < 1) for (let i = 0; i < 5; i++) { // output leaves the pan and lands on the screen
      const u = clamp(out * 1.8 - i * .18); if (u > 0 && u < 1) p += txt(mix(955, 869 + i * 21.7, u).toFixed(1), mix(350, 138, io(u)).toFixed(1), 'Hello'[i], mix(50, 37, u).toFixed(1), '#d9f99d', 'm');
    }
    return headline(...H, hk) + rail(NAMES.indexOf(id)) + `<g clip-path="url(#win)"><g transform="translate(70 388) scale(.8)">${r}${p}</g></g>`;
  }

  // ---------- real memory, under the captions ----------
  const FILE = { a: [624, 992], lib: [818, 992] };
  const MEM = { x: 70, y: 1036, w: 860, h: 504 }, SP = { x: 90, y: 1054, w: 820, h: 468 };
  const B = { code: [108, 1122, 384, 268], data: [108, 1402, 384, 104], lib: [566, 1122, 326, 178], stack: [566, 1312, 326, 194] };
  const ROW = { start: [120, 1174, 360, 62], main: [120, 1246, 360, 132], printf: [578, 1174, 302, 62] };
  const file = (c, name, wd, color, o) => g(`translate(${c[0]} ${c[1]})`, `<path d="M${-wd / 2} -32h${wd - 22}l22 22v42h${-wd}z" fill="#1e293b" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>` + txt(0, 12, name, 34, '#f8fafc', name === 'a.out' ? 'm' : ''), o);
  // a block that flies out of a file (or grows in place when from is null)
  function block(b, color, title, tag, inner, k, { from = null, o = 1, hot = 0, down = false } = {}) {
    if (k <= 0) return '';
    const [x, y, wd, h] = b, e = io(k), cx = x + wd / 2, cy = y + h / 2, sx = from ? mix(.2, 1, e) : 1, sy = from ? mix(.2, 1, e) : e;
    const px = from ? mix(from[0], cx, down ? io(k * 1.7 - .7) : e) : cx, py = from ? mix(from[1], cy, down ? io(k * 1.5) : e) : mix(y + h, cy, e);
    return g(`translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-cy})`,
      box(x, y, wd, h, 16, '#0d1730') + box(x, y, wd, h, 16, color, `fill-opacity="${(.14 + .22 * hot).toFixed(3)}" stroke="${color}" stroke-width="${(4 + 5 * hot).toFixed(1)}"`)
      + txt(x + 16, y + 38, title, 34, '#f8fafc', '', 'start') + (tag ? txt(x + wd - 16, y + 37, tag, 28, color, 'm', 'end') : '') + inner, o);
  }
  const between = (a, b, k) => a.map((v, i) => mix(v, b[i], k));

  function memory(t) {
    const appear = P(t, S.empty.start + .3, .35);
    if (!appear) return '';
    const rec = t >= S.recap.start, off = rec ? P(t, T.before + .3, .35) : 0;
    const on = i => mix(1, .36, off) + (1 - mix(1, .36, off)) * (rec ? P(t, T.r[i] - .1, .35) : 0);            // visible strength in the recap
    const hot = i => rec ? P(t, T.r[i] - .1, .3) * (i < 3 ? 1 - P(t, T.r[i + 1] - .2, .3) : 1) : 0;   // the part being named
    const open = io(P(t, T.gives - .05, .9)), same = bump(t, T.kit - .1, 1.1), miss = P(t, T.never - .1, .35);
    const kc = P(t, T.code - .1, .6), kd = P(t, T.data - .15, .8), ks = P(t, T.stack - .1, .6), kl = P(t, T.brings - .05, .75), link = io(P(t, T.lib - .1, .5));
    // header: what it is, and the files on disk
    let o = txt(70, 1006, 'Memory', 46, '#f8fafc', '', 'start');
    o += txt(530, 1003, 'on disk:', 32, '#94a3b8', '', 'end') + file(FILE.a, 'a.out', 150, '#94a3b8', P(t, S.empty.start + .4, .2));
    o += file(FILE.lib, 'C library', 188, C.loader, P(t, T.load - .1, .3));
    // memory cells; the kernel claims them from the middle outwards
    o += box(MEM.x, MEM.y, MEM.w, MEM.h, 22, '#0d1428', `stroke="#475569" stroke-width="4" ${open > 0 ? '' : 'stroke-dasharray="16 14"'}`);
    for (let c = 0; c < 20; c++) for (let r = 0; r < 11; r++) {
      const d = Math.hypot((c - 9.5) / 9.5, (r - 5) / 5) / 1.42, k = clamp((open * 1.25 - d) * 5) * (1 - P(open, .7, .3));
      o += box(MEM.x + 12 + c * 42, MEM.y + 12 + r * 44, 36, 38, 6, k > 0 ? C.kernel : '#1e293b', `opacity="${mix(.5, .55, k).toFixed(2)}"`);
    }
    const none = appear * (1 - P(t, T.gives - .2, .25));
    o += g('translate(500 1288)', box(-300, -84, 600, 168, 24, '#0d1428') + txt(0, -8, 'Nothing here yet', 56, '#f8fafc') + txt(0, 48, 'your program is only a file on disk', 36, '#cbd5e1'), none);
    const so = P(open, .55, .45), sw = rec ? 5 + 6 * hot(0) : 5 + 9 * same;
    o += box(SP.x, SP.y, SP.w, SP.h, 20, '#0d1428', `opacity="${so.toFixed(3)}"`) + g('', box(SP.x, SP.y, SP.w, SP.h, 20, '#14264a', `stroke="${same > .05 ? '#dbeafe' : C.kernel}" stroke-width="${sw.toFixed(1)}"`)
      + txt(112, 1100, "your program's space", 40, '#bfdbfe', '', 'start')
      + g('translate(770 1087)', box(-122, -25, 244, 50, 25, '#dbeafe') + txt(0, 12, '= the kitchen', 36, C.ink), pop(P(t, T.kit - .1, .35))), so * on(0));

    // what the kernel puts in it. _start is inside your file from the beginning
    const sHot = P(t, T.st - .1, .3), callC = kl >= 1 && link > 0 ? C.loader : miss > 0 ? C.red : '#94a3b8', callHot = bump(t, T.pf - .1, .6);
    const code = g('', box(...ROW.start, 12, C.start, `fill-opacity="${(.1 + .2 * sHot + .25 * hot(2)).toFixed(3)}" stroke="${C.start}" stroke-opacity="${mix(.4, 1, sHot).toFixed(2)}" stroke-width="3"`) + txt(136, 1216, '_start', 36, C.start, 'm', 'start'), on(2))
      + g('', box(...ROW.main, 12, '#f8fafc', `fill-opacity="${(.06 + .22 * hot(3)).toFixed(3)}" stroke="#f8fafc" stroke-opacity=".7" stroke-width="3"`) + txt(136, 1288, 'main()', 36, '#f8fafc', 'm', 'start')
        + box(132, 1306, 336, 58, 10, callC, `fill-opacity="${(.22 + .4 * callHot).toFixed(3)}" stroke="${callC}" stroke-width="4" ${miss > 0 && !(link > 0) ? 'stroke-dasharray="10 8"' : ''}`) + txt(300, 1346, 'printf("Hello…")', 33, '#f8fafc', 'm'), on(3));
    // the shell of the code block belongs to the kernel, its rows to _start and main
    const shell = rec ? on(0) : 1;
    o += block(B.code, C.kernel, 'your code', 'TEXT', rec ? '' : code, kc, { from: FILE.a, o: shell, hot: hot(0) * .6 }) + (rec ? code : '');
    o += block(B.data, C.kernel, 'your data', 'DATA', txt(300, 1482, '"Hello, World!"', 34, '#f8fafc', 'm'), kd, { from: FILE.a, down: true, o: shell, hot: hot(0) * .6 });
    // stack: made by the kernel, not taken from the file. New calls land on top
    const fm = io(P(t, T.m6 - .1, .4)), fp = io(P(t, T.call - .05, .4)), fade = 1 - P(t, S.recap.start - .1, .3), tip = rec ? P(t, S.recap.start + .25, .25) : 1 - clamp(fm * 3);
    const frame = (y, s, c, k) => g(`translate(0 ${(-26 * (1 - k)).toFixed(1)})`, box(582, y, 294, 54, 10, c) + txt(729, y + 39, s, 34, C.ink, 'm'), k * fade);
    o += block(B.stack, C.kernel, 'stack', '', txt(729, 1400, 'tracks', 34, '#cbd5e1').replace('<text', `<text opacity="${tip.toFixed(2)}"`) + txt(729, 1444, 'function calls', 34, '#cbd5e1').replace('<text', `<text opacity="${tip.toFixed(2)}"`)
      + frame(1440, 'main()', '#f8fafc', fm) + frame(1378, 'printf', C.loader, fp), ks, { o: shell, hot: hot(0) * .6 });
    // the missing code, then the C library
    o += g('', box(566, 1122, 326, 178, 16, 'none', `stroke="${C.red}" stroke-width="4" stroke-dasharray="12 10"`) + txt(729, 1200, 'printf', 42, C.red, 'm') + txt(729, 1250, 'not in your code', 36, '#fecdd3') + line(478, 1335, 506, 1318, C.red, 6) + txt(530, 1318, '?', 52, C.red), miss * (1 - P(t, T.brings - .05, .3)));
    o += block(B.lib, C.loader, 'C library', '', box(...ROW.printf, 12, C.loader, `fill-opacity="${(.3 + .3 * hot(1)).toFixed(2)}" stroke="${C.loader}" stroke-width="3"`) + txt(594, 1216, 'printf', 36, '#f8fafc', 'm', 'start') + txt(729, 1276, 'and much more', 32, '#fed7aa'), kl,
      { from: FILE.lib, o: on(1), hot: Math.max(hot(1), bump(t, T.tools - .1, .8)) });
    if (link > 0) o += g('', `<path d="M470 1335C530 1335 512 1205 562 1205" pathLength="1" stroke="${C.loader}" stroke-width="8" fill="none" stroke-dasharray="${link.toFixed(3)} 2"/>` + (link > .95 ? `<path d="M556 1190l22 15l-22 15z" fill="${C.loader}"/>` : ''), on(1));
    // where the CPU is right now: _start, then main(), then printf
    const rk = P(t, T.st - .05, .3) * (1 - P(t, S.recap.start - .1, .25));
    if (rk > 0) {
      const h1 = P(t, T.turn - .05, .5), h2 = P(t, T.call - .05, .5), [from, to, h] = h2 > 0 ? [ROW.main, ROW.printf, h2] : [ROW.start, ROW.main, h1];
      const ring = (q, k) => g('', box(q[0] - 3, q[1] - 3, q[2] + 6, q[3] + 6, 14, 'none', `stroke="${C.gold}" stroke-width="7"`), k);
      const q = between(from, to, io(h)), rx = q[0] + q[2] - 8, ry = q[1] + 8; // the tag travels, the outline switches
      o += g('', ring(from, 1 - clamp(h * 3)) + ring(to, clamp(h * 3 - 2))
        + box(rx - 138, ry, 138, 46, 23, C.gold) + `<path d="M${rx - 126} ${ry + 13}l16 10l-16 10z" fill="${C.ink}"/>` + txt(rx - 58, ry + 33, 'running', 29, C.ink), rk);
    }
    return o;
  }
  // output travels from printf in memory up to the screen in the kitchen
  function output(t) {
    const k = io(P(t, T.hello - .45, .55)), o = 1 - P(t, T.hello + 1.2, .4);
    return k <= 0 || o <= 0 ? '' : g('', `<path d="M884 1205H975V536" pathLength="1" stroke="#a3e635" stroke-width="8" fill="none" stroke-linejoin="round" stroke-dasharray="${k.toFixed(3)} 2"/>` + (k > .98 ? '<path d="M957 548l18 -24l18 24z" fill="#a3e635"/>' : ''), o);
  }

  const WHAT = ['gives space', 'brings tools', 'calls main()', 'your code'];
  function lineup(on, y, { tags = true, chips = true, sc = .8 } = {}) { // the same four people as the hook, now with names
    return line(50, y + 2, 1030, y + 2, '#334155', 6) + NAMES.map((n, i) => {
      const x = 160 + i * 252, k = clamp(on[i]);
      return person(n, x, y, { tag: tags || i === 3 ? n : '?', s: sc * (1 + .09 * Math.sin(Math.PI * k)), held: n === 'start' ? bell : '' })
        + (chips ? g(`translate(${x} ${y + 62}) scale(${pop(on[i]).toFixed(3)})`, box(-118, -40, 236, 72, 18, i === 3 ? C.gold : C[n]) + txt(0, 9, WHAT[i], 40, C.ink), k > 0 ? 1 : 0) : '');
    }).join('');
  }
  function recap(t) {
    return txt(540, 222, 'Interview question', 44, '#cbd5e1') + `<text x="540" y="308" font-size="76" text-anchor="middle"><tspan fill="#f8fafc">What runs before </tspan><tspan fill="${C.gold}" class="m">main()</tspan><tspan fill="#f8fafc">?</tspan></text>`
      + lineup(T.r.map(x => P(t, x - .1, .4)), 724);
  }
  function end(t) {
    const k = pop(P(t, T.com - .3, .45)), f = pop(P(t, T.fol - .15, .4));
    return txt(540, 250, 'Get the interview notes', 76)
      + person('main', 540, 600, { s: .72, arm: 100 + 16 * Math.sin((t - T.com) * 7) * (1 - P(t, T.fol + .6, .5)) })
      + g(`translate(540 672) scale(${k.toFixed(3)})`, box(-310, -50, 620, 100, 28, C.gold) + txt(0, 20, 'Comment "MAIN"', 58, C.ink), clamp(k * 3))
      + g(`translate(540 786) scale(${f.toFixed(3)})`, box(-270, -42, 540, 84, 24, 'none', 'stroke="#f8fafc" stroke-width="4"') + txt(0, 15, 'Follow @thelinuxdev', 44), clamp(f * 3));
  }
  function summary() { // worth a screenshot
    return box(70, 984, 860, 520, 28, '#101a33', 'stroke="#475569" stroke-width="4"') + txt(110, 1056, 'Before main() runs', 46, '#cbd5e1', '', 'start')
      + ['gives space', 'brings tools', 'calls main()'].map((s, i) => { const y = 1146 + i * 130; return box(110, y - 50, 250, 88, 24, C[NAMES[i]]) + txt(235, y + 9, label(NAMES[i]), 46, C.ink, 'm') + txt(400, y + 13, s, 62, '#f8fafc', '', 'start'); }).join('');
  }

  const hud = `<defs><clipPath id="win"><rect x="0" y="376" width="1080" height="470"/></clipPath></defs>` + txt(70, 142, 'C program, part 2', 32, '#94a3b8', '', 'start') + txt(1010, 142, '@thelinuxdev', 32, '#94a3b8', '', 'end');
  const draw = (id, t) => ({ hook, recap, end }[id] || kitchen)(t);
  const CUT = ['empty', 'recap', 'end']; // new place: the top picture slides left. Inside the kitchen nothing cuts.

  // caption pages: one phrase, one line
  const PAGES = TL.lines.flatMap(l => {
    const len = p => p.reduce((a, k) => a + k.text.length + 1, -1), out = [[]];
    l.tokens.forEach((k, i) => { out.at(-1).push(k); if (i < l.tokens.length - 1 && /[.?:,]$/.test(k.text) && out.at(-1).length > 1) out.push([]); });
    const halve = p => { // too long for one line: cut where the two halves are most even
      if (len(p) <= 31) return [p];
      let c = 1; for (let i = 1; i < p.length; i++) if (Math.abs(len(p.slice(0, i)) - len(p.slice(i))) <= Math.abs(len(p.slice(0, c)) - len(p.slice(c)))) c = i;
      return [...halve(p.slice(0, c)), ...halve(p.slice(c))];
    };
    return out.flatMap(halve);
  });
  function caption(t) {
    const pg = PAGES.filter(p => t >= p[0].start - .06).pop() || PAGES[0], cur = pg.filter(k => t >= k.start).length - 1;
    caps.innerHTML = pg.map((k, i) => `<span class="${i === cur ? 'on' : i > cur ? 'next' : ''}${/printf|_start/.test(k.text) ? ' mono' : ''}">${k.text}</span>`).join('');
  }

  window.renderAt = t => {
    const i = TL.scenes.findLastIndex(s => t >= s.start), s = TL.scenes[i], nx = TL.scenes[i + 1];
    const slide = ids => ids.includes(s.id) && t < s.start + .4 ? 420 * (1 - P(t, s.start, .4)) ** 3 : nx && ids.includes(nx.id) ? -420 * P(t, nx.start - .2, .2) ** 3 : 0;
    const at = (x, b) => `<g transform="translate(${x.toFixed(1)} 0)">${b}</g>`;
    // memory is the thread through the film: it stays put when the top changes, and leaves only for the last scene
    svg.innerHTML = hud + at(slide(CUT), draw(s.id, t)) + at(slide(['end']), s.id === 'end' ? summary() : memory(t) + codeCard(t) + (s.id === 'main' ? output(t) : ''));
    caption(t);
  };
  window.renderCover = () => {
    caps.innerHTML = '';
    svg.innerHTML = hud + g('translate(0 260)', txt(540, 290, 'What runs', 130) + `<text x="540" y="430" font-size="130" text-anchor="middle"><tspan fill="#f8fafc">before </tspan><tspan fill="${C.gold}" class="m">main()</tspan><tspan fill="#f8fafc">?</tspan></text>`
      + lineup([0, 0, 0, 0], 910, { tags: false, chips: false, sc: 1 })) + g('translate(540 1310)', box(-250, -52, 500, 104, 28, C.gold) + txt(0, 18, 'Comment "MAIN"', 54, C.ink));
  };
  window.renderAt(0);
})();
