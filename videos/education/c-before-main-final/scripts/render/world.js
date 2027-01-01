/* What runs before main(), final mix. Kitchen (top) = the idea. 3D memory board (bottom) = what really happens.
   Only one of them is the star at a time: see STAR. renderAt(t) is a pure function of t; moves start on spoken words. */
(() => {
  'use strict';
  const TL = window.TIMELINE, Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - Math.pow(1 - clamp(k), 3), io = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; };
  const back = k => { k = clamp(k) - 1; return 1 + 2.5 * k * k * k + 1.5 * k * k; };
  const P = (t, s, d) => clamp((t - s) / d), bump = (t, s, d) => (t > s && t < s + d ? Math.sin(Math.PI * (t - s) / d) : 0);
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s])), LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
  const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const w = (l, x, n = 0) => { const f = LN[l].words.filter(y => norm(y.text) === x)[n]; if (!f) throw Error(`no word ${x} #${n} in ${l}`); return f.t0; };
  const keys = (t, ks, d) => { let v = ks[0].slice(1); for (const k of ks.slice(1)) { const e = io(P(t, k[0], d)); v = v.map((a, i) => lerp(a, k[i + 1], e)); } return v; };
  const C = { file: '#CBD5E1', kernel: '#22D3EE', loader: '#E879F9', start: '#FBBF24', main: '#A3E635', code: '#A5B4FC', data: '#5EEAD4', stack: '#CBD5E1', red: '#FB7185', ink: '#0A0614' };

  const T = {
    wrong: w('L1', 'wrong'), push: ['three', 'things', 'run'].map(x => w('L1', x)), chef: w('L2', 'chef'), cannot: w('L2', 'cannot'), empty: w('L2', 'empty'),
    kern: w('L3', 'kernel'), core: w('L3', 'core'), gives: w('L3', 'gives'), space: w('L3', 'space'), code: w('L3', 'code'), data: w('L3', 'data'), stack: w('L3', 'stack'), track: w('L3', 'track'), now3: w('L3', 'now'), kit: w('L3', 'kitchen'),
    but: w('L4', 'but'), uses: w('L4', 'uses'), pf: w('L4', 'print'), never: w('L4', 'never'), so: w('L4', 'so'), loader: w('L4', 'loader'), from: w('L4', 'from'), lib: w('L4', 'library'), now4: w('L4', 'now'), tools: w('L4', 'tools'),
    start: w('L5', 'start'), added: w('L5', 'added'), compile: w('L5', 'compile'), it5: w('L5', 'it'), tells: w('L5', 'tells'), your: w('L5', 'your'), turn: w('L5', 'turn'),
    now6: w('L6', 'now'), runs: w('L6', 'runs'), it6: w('L6', 'it'), call: w('L6', 'print'), and6: w('L6', 'and'), hello: w('L6', 'hello'), screen: w('L6', 'screen'),
    before: w('L7', 'before'), r: [w('L7', 'kernel'), w('L7', 'loader'), w('L7', 'start'), w('L7', 'main', 1)], com: w('L8', 'comment'), notes: w('L8', 'notes'), fol: w('L8', 'follow'),
  };
  const DROP = T.from - .1, LAND = T.lib + .02, CON = T.lib + .22, BELL = T.start + .3, HOP = T.runs + .38; // the star stays in the kitchen from "It tells main" to "runs"
  // [time, kitchen, board]: who has the viewer's attention
  const STAR = [[0, 1, .4], [T.gives + .45, .4, 1], [T.now3 - .15, 1, .4], [T.but - .1, .4, 1], [T.so - .1, 1, .4], [DROP, .4, 1], [T.now4 - .1, 1, .4], [BELL + .35, .4, 1],
    [T.it5 - .1, 1, .4], [T.runs + .32, .4, 1], [T.hello - .2, 1, .4], [SC.recap.start - .1, 1, 1]];

  // ── svg helpers ──
  const g = (tf, body, o = 1) => o <= 0 ? '' : `<g transform="${tf}" opacity="${clamp(o).toFixed(3)}">${body}</g>`;
  const txt = (x, y, s, size, fill = '#F8FAFC', cls = '', a = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${a}" class="${cls}" xml:space="preserve">${s}</text>`;
  const box = (x, y, wd, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, c, sw) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;
  const HAT = {
    kernel: '<path d="M-44 -252a44 42 0 0 1 88 0z" fill="#0E7490"/><rect x="-54" y="-258" width="108" height="12" rx="6" fill="#155E75"/>',
    loader: '<path d="M-40 -254a40 34 0 0 1 80 0z" fill="#A21CAF"/><rect x="0" y="-260" width="64" height="11" rx="5" fill="#701A75"/>',
    start: '<path d="M-38 -250q4 -40 40 -36q36 0 36 36q-38 -18 -76 0z" fill="#78350F"/>',
    main: '<path d="M-36 -258v-34a27 27 0 0 1 12 -50a34 34 0 0 1 50 0a27 27 0 0 1 10 50v34z" fill="#fff" stroke="#CBD5E1" stroke-width="3"/><rect x="-37" y="-272" width="74" height="14" fill="#A3E635"/>',
  };
  const label = n => n === 'main' ? 'main()' : n === 'start' ? '_start' : n;
  // y is the floor. mv = 0..1 walking, arm = degrees the right arm is raised
  function person(who, x, y, { tag = label(who), mv = 0, arm = 0, s = 1, o = 1, held = '', look = 0 } = {}) {
    const sw = Math.sin(x / 22) * 30 * mv, c = C[who], body = who === 'main' ? '#F1F5F9' : c, tw = tag.length * 28 + 34, ty = who === 'main' ? -418 : -372;
    return g(`translate(${x.toFixed(1)} ${(y - Math.abs(sw) * .25).toFixed(1)}) scale(${s.toFixed(3)})`,
      line(-18, -90, -18 + sw, -8, '#4C3F6B', 30) + line(18, -90, 18 - sw, -8, '#4C3F6B', 30) + line(-44, -176, -66 - sw * .5, -112, body, 24)
      + box(-52, -204, 104, 126, 34, body) + (who === 'main' ? '<path d="M-16 -192h32l-16 30z" fill="#84CC16"/>' : '')
      + `<circle cy="-240" r="40" fill="#F2C199"/><circle cx="${-13 + look}" cy="-240" r="5" fill="#1E1433"/><circle cx="${15 + look}" cy="-240" r="5" fill="#1E1433"/><path d="M${-10 + look} -222q11 10 22 0" stroke="#1E1433" stroke-width="4" fill="none" stroke-linecap="round"/>` + HAT[who]
      + `<g transform="rotate(${(-arm).toFixed(1)} 44 -176)">${line(44, -176, 66, -112, body, 24)}<g transform="translate(68 -104)">${held}</g></g>`
      + (tag ? box(-tw / 2, ty, tw, 64, 32, c) + txt(0, ty + 48, tag, 48, C.ink, 'm') : ''), o);
  }
  const bell = '<path d="M-24 22q6 -8 6 -24a18 18 0 0 1 36 0q0 16 6 24z" fill="#FDE68A"/><circle cy="28" r="7" fill="#B45309"/>';
  const spatula = '<rect x="-7" y="-10" width="14" height="92" rx="7" fill="#F0ABFC"/><rect x="-28" y="-72" width="56" height="66" rx="12" fill="#F0ABFC"/>';
  const crate = box(-104, -40, 156, 104, 12, '#86198F', 'stroke="#F0ABFC" stroke-width="5"') + line(-58, -42, 6, -42, '#F0ABFC', 12);
  const walk = (t, s, d, a, b) => { const k = P(t, s, d), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2; return { x: lerp(a, b, e), mv: Math.sin(Math.PI * k) ** .5 || 0 }; };

  // ── drawing layer over the scene ──
  const fx = document.createElement('div'); fx.id = 'fx'; Q('#app').appendChild(fx);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 1080); svg.setAttribute('height', 1920); fx.appendChild(svg);
  const pool = { fly: [] }; let used = 0, art = '';
  // a piece that crosses from kitchen to board fades out above the caption and back in below it
  const clear = y => Math.max(1 - P(y, 725, 40), P(y, 935, 40));
  function fly(text, x, y, c, o = 1, sc = 1, cls = '') {
    if (cls !== 'crate') o *= clear(y); // the toolbox goes round the caption instead
    const e = pool.fly[used] || (pool.fly[used] = fx.appendChild(document.createElement('div'))); used++;
    e.className = 'fly ' + cls; if (e.textContent !== text) e.textContent = text;
    e.style.cssText = `--c:${c};opacity:${clamp(o).toFixed(3)};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
  }
  const path = (d, c, o, sw, k = 1) => { if (o > 0 && k > 0) art += `<path d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(o).toFixed(3)}" stroke-dasharray="${k.toFixed(3)} 2"/>`; };
  const ring = (x, y, u, c, r = 110) => { if (u > 0 && u < 1) art += `<circle cx="${x}" cy="${y}" r="${12 + r * out(u)}" fill="none" stroke="${c}" stroke-width="${5 * (1 - u) + 1}" opacity="${(1 - u) * .9}"/>`; };
  const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  const arc = (a, b, e, h) => [lerp(a.x, b.x, e), lerp(a.y, b.y, e) - Math.sin(Math.PI * e) * h];
  function send(t, s, d, text, a, b, c, h = 30) {
    const u = (t - s) / d; if (u <= 0 || u >= 1) return;
    const [x, y] = arc(a, b, io(u), h); fly(text, x, y, c, Math.min(u * 7, (1 - u) * 7));
  }
  const DEPTH = 20;
  QA('.blk').forEach(b => { for (let z = 0; z < DEPTH; z += 4) { const i = document.createElement('i'); i.style.transform = `translateZ(${z}px)`; b.insertBefore(i, b.firstChild); } b.querySelector('.top').style.transform = `translateZ(${DEPTH}px)`; });

  // ── rail ──
  const NODES = [['a.out', C.file], ['kernel', C.kernel], ['loader', C.loader], ['_start', C.start], ['main()', C.main]], NX = i => 130 + i * 205;
  const rail = document.createElement('div'); rail.id = 'rail';
  rail.innerHTML = '<div class="ln"></div><div class="fill"></div>' + NODES.map(([n], i) => `<span class="nd" style="left:${NX(i)}px">${n}</span>`).join('') + '<div class="pk"></div>';
  Q('#app').appendChild(rail);
  const rn = QA('#rail .nd'), rf = Q('#rail .fill'), rp = Q('#rail .pk'), HOPS = [T.kern, T.loader, T.start, T.now6].map(x => x - .35);

  const F = {};
  // ── hook: the chef thinks he is first ──
  F.hook = t => {
    const sw = P(t, T.wrong - .13, .12);
    Q('#hkA').style.cssText = `opacity:${(1 - sw).toFixed(3)};transform:translateX(${(-90 * sw * sw).toFixed(1)}px)`;
    Q('#hkB').style.cssText = `opacity:${P(t, T.wrong, .1).toFixed(3)};transform:translateX(${(110 * (1 - out(P(t, T.wrong - .02, .35)))).toFixed(1)}px)`;
    const m = walk(t, T.wrong + .05, .75, 540, 886), FLR = 1180, sc = 1.32;
    let o = box(60, FLR, 960, 10, 5, '#3B2C5E') + `<ellipse cx="${m.x}" cy="${FLR + 4}" rx="150" ry="18" fill="${C.main}" opacity=".18"/>`;
    o += person('main', m.x, FLR, { mv: m.mv, s: sc, look: t > T.wrong ? -7 : 0 });
    // the first helper walks in as the chef makes room and stops on the word "three"; the others arrive on "things" and "run"
    const f = walk(t, T.wrong + .2, T.push[0] + .05 - T.wrong - .2, -130, 152);
    if (t > T.wrong + .2) o += person('kernel', f.x, FLR, { tag: '?', mv: f.mv, s: sc });
    ['loader', 'start'].forEach((n, i) => { const k = P(t, T.push[i + 1] - .12, .36); if (k > 0) o += g(`translate(${388 + i * 236} ${FLR}) scale(${(sc * back(k)).toFixed(3)})`, person(n, 0, 0, { tag: '?' }), k * 4); });
    Q('#hkSvg').innerHTML = o;
  };

  // ── kitchen: local 1240 x 560, drawn at .75 ──
  const KX = x => 75 + .75 * x, KY = y => 328 + .75 * y, FL = 540, LAMP = 637;
  function kitchen(t, ks) {
    const rec = t >= SC.recap.start, lit = io(P(t, T.gives, .8)), fur = io(P(t, T.kit - .1, .5));
    let r = '<defs><radialGradient id="warm" gradientUnits="userSpaceOnUse" cx="637" cy="60" r="760"><stop offset="0" stop-color="#9A5B2A"/><stop offset=".4" stop-color="#5A3050"/><stop offset="1" stop-color="#2A1A4A"/></radialGradient>'
      + '<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FDE68A" stop-opacity=".42"/><stop offset="1" stop-color="#FBBF24" stop-opacity=".05"/></linearGradient><clipPath id="room"><rect x="3" y="3" width="1234" height="554" rx="30"/></clipPath></defs>';
    let b = box(0, 0, 1240, 560, 0, '#0C0A1E') + box(0, 462, 1240, 98, 0, '#090716');
    b += g('', box(0, 0, 1240, 560, 0, 'url(#warm)') + box(0, 462, 1240, 98, 0, '#3A2038', 'opacity=".85"') + `<path d="M${LAMP - 50} 42L${LAMP - 330} 560H${LAMP + 330}L${LAMP + 50} 42z" fill="url(#cone)"/>`, lit);
    // lamp and its cord: the kernel pulls it on the word "gives"
    const pull = 22 * bump(t, T.gives - .12, .45);
    b += line(LAMP, 0, LAMP, 26, '#6B5A8E', 8) + `<path d="M${LAMP - 58} 48q8 -32 58 -32t58 32z" fill="${lit > .5 ? '#FDE68A' : '#4B3F68'}"/>`;
    if (!rec) b += line(LAMP, 48, LAMP, 322 + pull, '#8B7BB0', 5) + `<circle cx="${LAMP}" cy="${328 + pull}" r="11" fill="#CBD5E1"/>`;
    // stove and screen come with the word "kitchen"
    const shown = P(t, T.hello + .28, .55), msg = 'Hello, World!', stirOn = (P(t, T.runs - .1, .3) - P(t, T.it6 - .15, .2) + P(t, T.hello - .2, .2) - P(t, T.screen, .3)) * ks, stir = Math.sin((t - T.runs) * 8) * stirOn;
    if (fur > 0 && !rec) {
      b += g(`translate(988 ${(FL + 260 * (1 - fur)).toFixed(1)})`, box(-150, -150, 300, 150, 14, '#8E7FB5') + box(-150, -168, 300, 24, 10, '#DDD6FE') + box(-70, -112, 140, 84, 12, '#1E1433')
        + g(`translate(0 -176) rotate(${(stir * 5).toFixed(2)})`, box(-74, -24, 148, 26, 12, '#120B20') + line(-72, -12, -126, -22, '#120B20', 14)));
      b += g(`translate(1030 ${(108 - 220 * (1 - fur)).toFixed(1)})`, box(-178, -78, 356, 150, 18, '#05030A', `stroke="${shown > 0 ? C.main : '#8B7BB0'}" stroke-width="6"`)
        + (shown > 0 ? txt(-158, 14, msg.slice(0, Math.ceil(shown * msg.length)), 43, '#BEF264', 'm', 'start') : txt(0, 14, 'screen', 44, '#CBD5E1')));
    }
    const tool = back(P(t, T.tools - .12, .35)) * (1 - P(t, T.runs - .25, .2));
    if (tool > 0 && !rec) b += line(770, 30, 770, 60, '#8B7BB0', 6) + g(`translate(770 132) scale(${tool.toFixed(3)})`, spatula + txt(0, 134, 'printf', 44, `rgba(245,208,254,${1 - P(t, T.now6 - .3, .15)})`, 'm'), tool);

    let p = '';
    if (rec) {
      ['kernel', 'loader', 'start', 'main'].forEach((n, i) => { const k = P(t, T.r[i] - .1, .35), base = lerp(1, .38, P(t, T.before - .1, .35)); p += person(n, 175 + i * 297, FL, { o: lerp(base, 1, k), s: 1 + .06 * bump(t, T.r[i] - .1, .5), held: n === 'start' ? bell : '' }); });
    } else {
      const shrug = 60 * (bump(t, T.cannot - .1, .7) + bump(t, T.empty - .1, .7)), cookK = P(t, T.runs - .1, .3), inn = walk(t, T.now6 - .15, .85, 150, 728);
      // kernel: walks in, takes the cord on "core", pulls on "gives", leaves on "Now" and the stove takes his place. One helper on stage at a time.
      if (t > SC.kernel.start && t < T.now3 + .7) { const a = walk(t, SC.kernel.start + .1, 1.15, 1400, 530), z = walk(t, T.now3 - .1, .75, 530, 1400), n = t < T.now3 - .1 ? a : z; p += person('kernel', n.x, FL, { mv: n.mv, look: t < T.so ? 5 : 0, arm: 95 * io(P(t, T.core - .1, .45)) * (1 - io(P(t, T.gives + .35, .4))) - pull * .8 }); }
      if (t > T.loader - .3 && t < T.tools + .82) { const a = walk(t, T.loader - .3, .95, 1400, 540), z = walk(t, T.tools + .08, .7, 540, 1400), n = t < T.tools + .08 ? a : z; p += person('loader', n.x, FL, { mv: n.mv, held: t < DROP ? crate : '', look: -5 }); }
      if (t > SC.start.start && t < T.now6 + .7) { const a = walk(t, SC.start.start + .1, .84, 1400, 540), z = walk(t, T.now6 - .15, .75, 540, 1400), n = t < T.now6 - .15 ? a : z, rg = bump(t, BELL - .3, .8) + bump(t, T.tells - .1, .95); p += person('start', n.x, FL, { mv: n.mv, held: bell, look: -5, arm: 100 * clamp(rg * 1.6) + 20 * rg * Math.sin((t - T.tells) * 22) }); }
      const bb = back(P(t, T.your - .1, .28)) * (1 - P(t, T.now6 - .25, .15));
      if (bb > 0) p += g(`translate(395 84) scale(${bb.toFixed(3)})`, box(-128, -54, 256, 84, 26, '#fff') + '<path d="M40 26l34 36l10 -36z" fill="#fff"/>' + txt(0, 6, 'your turn!', 52, C.ink), bb * 2);
      p += person('main', inn.x, FL, { mv: inn.mv, look: 6, arm: cookK ? cookK * 66 + 10 * stir : shrug, held: cookK > 0 ? `<g transform="rotate(150) scale(.8)">${spatula}</g>` : '' });
    }
    Q('#kitSvg').innerHTML = r + `<g clip-path="url(#room)">${b}${p}</g>` + box(3, 3, 1234, 554, 30, 'none', `stroke="${lit > .5 ? '#FBBF24' : '#4B3F68'}" stroke-opacity="${lit > .5 ? .75 : 1}" stroke-width="5"`);
  }

  // ── world: headline, kitchen, board ──
  const IDS = ['empty', 'kernel', 'loader', 'start', 'main', 'recap'], heads = QA('#sc-world .hd');
  const E = Object.fromEntries(['kit', 'low', 'disk', 'card', 'brd', 'rig', 'bCode', 'bData', 'bStack', 'bLib', 'tStart', 'tMain', 'tPf', 'hole', 'byGcc', 'stTip', 'frM', 'frP'].map(i => [i, Q('#' + i)])), late = QA('.late');
  F.world = t => {
    heads.forEach((h, i) => {
      const s = SC[IDS[i]], on = t >= s.start && t < s.end; h.style.display = on ? 'block' : 'none'; if (!on) return;
      const a = i ? P(t, s.start, .4) : 1, z = i < 5 ? P(t, s.end - .18, .18) : 0;
      h.style.transform = `translateX(${(a < 1 ? 210 * Math.pow(1 - a, 3) : -210 * z * z * z).toFixed(1)}px)`; h.style.opacity = Math.min(i ? .25 + .75 * P(t, s.start, .16) : 1, 1 - .75 * z * z).toFixed(3);
    });
    const rec = t >= SC.recap.start, [ks, bs] = keys(t, STAR, .4);
    E.kit.style.opacity = ks.toFixed(3); E.kit.style.transform = `scale(${lerp(.97, 1.01, (ks - .4) / .6).toFixed(4)})`;
    E.low.style.opacity = bs.toFixed(3); E.low.style.transform = `scale(${lerp(.97, 1, (bs - .4) / .6).toFixed(4)})`;
    kitchen(t, clamp((ks - .4) / .6));

    // the file waits on disk, makes room for the board, and leaves when its parts are mapped
    const [dy, ds] = keys(t, [[0, 1240, 1.2], [T.gives + .15, 1480, .5]], .5), dOut = P(t, T.stack + .5, .3);
    E.disk.style.transform = `translate(188px,${(dy - 115).toFixed(1)}px) scale(${ds.toFixed(4)})`; E.disk.style.opacity = (1 - dOut).toFixed(3);

    // the kernel's light opens the space
    const open = io(P(t, T.gives + .4, .75)), [fit] = keys(t, [[0, .78], [T.stack + .65, 1]], .5);
    E.brd.style.transform = `scale(${fit.toFixed(4)})`;
    E.rig.style.opacity = clamp(open * 1.7).toFixed(3);
    E.rig.style.transform = `translateY(${(-60 * (1 - open)).toFixed(1)}px) rotateX(${lerp(70, 12, open).toFixed(2)}deg) rotateZ(-1.2deg) scale(${lerp(.55, .975, open).toFixed(4)})`;
    const beamO = P(t, T.gives + .1, .25) * (1 - P(t, T.code - .7, .4));
    if (beamO > 0) { // nearly clear behind the caption (y 815-905), so its dimmed words stay readable
      const y1 = lerp(752, 975, io(P(t, T.gives + .1, .4))), k = (y1 - 752) / 223, st = (y, c, o) => `<stop offset="${((y - 752) / 223).toFixed(3)}" stop-color="${c}" stop-opacity="${o}"/>`;
      art += `<defs><linearGradient id="fall" gradientUnits="userSpaceOnUse" x1="0" y1="752" x2="0" y2="975">${st(752, '#FDE68A', .5) + st(808, '#FDE68A', .07) + st(905, '#67E8F9', .07) + st(975, '#22D3EE', .26)}</linearGradient></defs><path d="M${KX(LAMP) - 110} 752H${KX(LAMP) + 110}L${KX(LAMP) + lerp(110, 250, k)} ${y1}H${KX(LAMP) - lerp(110, 350, k)}Z" fill="url(#fall)" opacity="${beamO.toFixed(3)}"/>`; }

    // blocks: what is being named is bright
    const off = rec ? P(t, T.before - .1, .35) : 0, on = i => lerp(lerp(1, .35, off), 1, rec ? P(t, T.r[i] - .1, .35) : 0);
    const land = [T.code + .1, T.data + .1, T.stack + .1], talk = P(t, T.uses - .2, .3) * (1 - P(t, T.now4 - .1, .3)) + P(t, BELL + .3, .3) * (1 - P(t, T.it6, .3));
    [['bCode', 0], ['bData', 1], ['bStack', 2]].forEach(([id, i]) => {
      const k = P(t, land[i], .3); E[id].style.opacity = (clamp(k * 3) * (i ? 1 - .55 * clamp(talk) : 1) * on(0)).toFixed(3); E[id].style.transform = `translate3d(0,0,${(120 * (1 - k * k)).toFixed(1)}px)`;
    });
    const kl = P(t, LAND - .1, .25); E.bLib.style.opacity = (kl * on(1)).toFixed(3); E.bLib.style.transform = `translate3d(0,0,${(90 * (1 - kl * kl)).toFixed(1)}px)`;
    late.forEach(e => { e.style.opacity = P(t, T.track - .05, .3).toFixed(3); });
    // the code block is lit with the kernel; its tiles wait for their own names
    E.tStart.style.opacity = (rec ? on(2) : lerp(.45, 1, P(t, BELL + .3, .3))).toFixed(3); E.tMain.style.opacity = (rec ? on(3) : 1).toFixed(3);
    E.byGcc.style.opacity = (P(t, T.added - .1, .3) * (1 - P(t, HOP - .15, .2))).toFixed(3);
    const lift = (e, k) => { e.style.transform = `scale(${(1 + .05 * k).toFixed(3)})`; }, glow = (e, c, x) => { e.style.boxShadow = x ? `0 0 0 4px ${c}66,0 0 34px ${c}77` : 'none'; };
    lift(E.tStart, bump(t, T.added - .05, .5) + bump(t, T.compile - .05, .5) + bump(t, T.r[2], .5)); lift(E.tMain, bump(t, T.uses, .5) + bump(t, HOP + .4, .5) + bump(t, T.r[3], .5)); lift(E.tPf, bump(t, CON + .3, .5) + bump(t, T.call + .2, .5) + bump(t, T.r[1], .5));
    glow(E.tStart, C.start, (t > BELL + .6 && t < HOP + .2) || (t > T.r[2] && t < T.r[3])); glow(E.tMain, C.main, (t > HOP + .4 && t < T.call) || (t > T.uses && t < T.so) || t > T.r[3]); glow(E.tPf, C.loader, (t > T.call + .2 && t < SC.recap.start) || (t > T.r[1] && t < T.r[2]));
    E.rig.querySelector('#board').style.borderColor = rec && t > T.r[0] && t < T.r[1] ? '#67E8F9' : '';
    // the stack: main() is called, then printf on top of it
    const fm = io(P(t, T.it6 - .1, .35)), fp = io(P(t, T.call + .25, .35)), fo = 1 - P(t, SC.recap.start - .2, .2);
    E.frM.style.opacity = (fm * fo).toFixed(3); E.frP.style.opacity = (fp * fo).toFixed(3); E.frM.style.transform = `translateY(${(-24 * (1 - fm)).toFixed(1)}px)`; E.frP.style.transform = `translateY(${(-24 * (1 - fp)).toFixed(1)}px)`;
    if (fm > 0) E.stTip.style.opacity = rec ? P(t, SC.recap.start + .1, .25).toFixed(3) : (1 - clamp(fm * 3)).toFixed(3);

    // code and data come from the file, the stack is made by the kernel
    const cd = mid(E.card);
    send(t, T.code - .4, .5, 'code', { x: cd.l + 40, y: cd.y }, mid(E.bCode), C.code); send(t, T.data - .4, .5, 'data', { x: cd.r - 40, y: cd.y }, mid(E.bData), C.data);
    [['bCode', C.code], ['bData', C.data], ['bStack', C.stack]].forEach(([id, c], i) => { const m = mid(E[id]); ring(m.x, m.y, (t - land[i] - .22) / .5, c, 90); });

    // printf: a hole, then the toolbox falls and becomes the C library, then a real connection
    const linked = t > CON + .3, H = mid(E.hole), PF = mid(E.tPf), pulse = bump(t, T.pf - .05, .5) + bump(t, T.never - .05, .5);
    E.hole.textContent = linked ? '✓' : '?'; E.hole.style.borderStyle = linked ? 'solid' : 'dashed';
    const named = P(t, T.pf - .1, .2), hc = linked ? '#F0ABFC' : named ? C.red : '#94A3B8'; E.hole.style.borderColor = E.hole.style.color = hc;
    E.hole.style.background = linked ? 'rgba(232,121,249,.28)' : `rgba(251,113,133,${(.12 * named + .35 * pulse).toFixed(3)})`; E.hole.style.transform = `scale(${(1 + .22 * (pulse + bump(t, CON + .28, .35))).toFixed(3)})`;
    ring(H.x, H.y, (t - T.pf) / .6, C.red);
    const u = P(t, DROP, LAND - DROP), LB = mid(E.bLib);
    if (u > 0 && t < LAND + .12) { // it swings round the right end of the caption, never behind it
      const e = u * u * (3 - 2 * u), q = (a, c, b) => (1 - e) ** 2 * a + 2 * e * (1 - e) * c + e * e * b;
      fly('C library', q(KX(590), 1230, LB.x), q(KY(440), 780, LB.y), C.loader, 1 - P(t, LAND, .12), lerp(.6, 1.05, e * e), 'crate'); }
    const ck = io(P(t, CON, .35)), MN = mid(E.tMain), a = { x: MN.r - 2, y: MN.y - 4 }, z = { x: PF.l + 2, y: PF.y }, mx = (a.x + z.x) / 2, d = `M${a.x} ${a.y}C${mx} ${a.y} ${mx} ${z.y} ${z.x} ${z.y}`;
    path(d, C.loader, .3 * on(1) * bs, 20, ck); path(d, '#F0ABFC', on(1) * bs, 9, ck);

    // "running now": the bell sends it down to _start, then it walks to main() and into printf
    // it stands beside the block names, not on them: right of "your code", right of "_start", below "C library"
    const SIDE = new Map([[E.tStart, .775], [E.tMain, .66], [E.tPf, .5]]), at = e => { const m = mid(e); return { x: lerp(m.l, m.r, SIDE.get(e)), y: m.t - 42 }; };
    if (t > BELL && t < SC.recap.start) {
      let p = arc({ x: KX(628), y: KY(430) }, at(E.tStart), io(P(t, BELL, .65)), 0);
      [[HOP, E.tMain], [T.call - .05, E.tPf]].forEach(([s, el]) => { const e = io(P(t, s, .5)); if (e > 0) p = arc({ x: p[0], y: p[1] }, at(el), e, 30); });
      const c = t > T.call + .2 ? C.loader : t > HOP + .25 ? C.main : C.start;
      fly('running now', p[0], p[1], c, Math.min(P(t, BELL, .12), 1 - P(t, SC.recap.start - .25, .2)) * (t > BELL + .6 ? bs : 1), 1, 'run');
    }
    // output rises from printf to the kitchen screen
    const ok = io(P(t, T.hello - .25, .5)), oo = 1 - P(t, T.screen, .35), od = `M${PF.r + 8} ${PF.y}H968V${KY(190)}`;
    path(od, C.main, .25 * oo, 18, ok); path(od, C.main, oo, 7, ok);
  };

  // ── end card ──
  F.end = t => {
    const a = back(P(t, T.com - .25, .4)), b = back(P(t, T.fol - .2, .4));
    Q('#endSvg').innerHTML = person('main', 540, 930, { s: 1.3, arm: 105 * io(P(t, T.com - .2, .4)), held: '' });
    Q('#cta').style.cssText = `opacity:${clamp(a * 1.5).toFixed(3)};transform:scale(${(.8 + .2 * a).toFixed(4)})`;
    Q('#follow').style.cssText = `opacity:${clamp(b * 1.5).toFixed(3)};transform:translateY(${(40 * (1 - b)).toFixed(1)}px)`;
    Q('#sheen').style.left = `${(-200 + 1300 * io(P(t, T.notes - .1, 1.1))).toFixed(0)}px`;
  };

  // ── captions: one phrase, one line ──
  const PAGES = TL.lines.flatMap(l => {
    const len = p => p.reduce((a, k) => a + k.text.length + 1, -1), pg = [[]];
    l.tokens.forEach((k, i) => { pg.at(-1).push(k); if (i < l.tokens.length - 1 && /[.?:,]$/.test(k.text) && pg.at(-1).length > 1) pg.push([]); });
    const halve = p => { if (len(p) <= 31) return [p]; let c = 1; for (let i = 1; i < p.length; i++) if (Math.abs(len(p.slice(0, i)) - len(p.slice(i))) <= Math.abs(len(p.slice(0, c)) - len(p.slice(c)))) c = i; return [...halve(p.slice(0, c)), ...halve(p.slice(c))]; };
    return pg.flatMap(halve);
  });
  function caption(t, top, since) {
    const pg = PAGES.filter(p => t >= p[0].start - .06).pop() || PAGES[0], cur = pg.filter(k => t >= k.start).length - 1;
    Q('#captions').style.top = `${top}px`; Q('#captions').className = t >= SC.loader.start && t < SC.start.start ? 'calm' : '';
    // where the caption changes height, the old phrase must not show up again in the new place
    Q('#captions').innerHTML = pg !== PAGES[0] && pg[0].start < since ? '' : pg.map((k, i) => `<span class="tok${i === cur ? ' active' : i < cur ? ' past' : ''}${/printf|_start/.test(k.text) ? ' mono' : ''}">${k.text}</span>`).join('');
  }

  const G = [['hook', 0, SC.hook.end, 1290], ['world', SC.empty.start, SC.recap.end, 820], ['end', SC.end.start, TL.duration + 1, 1370]];
  window.renderAt = t => {
    t = clamp(t, 0, TL.duration); used = 0; art = '';
    const gi = G.findLastIndex(x => t >= x[1]), [id, s, e, top] = G[gi], kin = gi ? P(t, s, .42) : 1, kout = gi < 2 ? P(t, e - .2, .2) : 0;
    const x = kin < 1 ? 210 * Math.pow(1 - kin, 3) : -210 * kout ** 3, o = Math.min(gi ? .25 + .75 * P(t, s, .16) : 1, 1 - .75 * kout * kout);
    G.forEach(([n], i) => { const el = Q('#sc-' + n); el.style.display = i === gi ? 'block' : 'none'; el.style.transform = 'none'; });
    fx.style.transform = 'none'; F[id](t); svg.innerHTML = art;
    for (const el of [Q('#sc-' + id), fx]) { el.style.transform = `translateX(${x.toFixed(1)}px)`; el.style.opacity = o.toFixed(3); }
    pool.fly.slice(used).forEach(p => { p.style.opacity = 0; });
    let r = 0; HOPS.forEach(h => { r += io(P(t, h, .6)); });
    const n = Math.round(r), c = NODES[n][1];
    rf.style.width = `${205 * r}px`; rp.style.cssText = `left:${NX(r)}px;background:${c};box-shadow:0 0 18px 4px ${c}`;
    rn.forEach((q, j) => { q.style.color = j === n ? NODES[j][1] : j < n ? '#C3CEDD' : '#8A97AB'; });
    caption(t, top, s);
  };
  window.renderCover = () => {
    window.renderAt(HOP + .7);
    for (const q of ['#hud', '#rail', '#captions', '#scanlines', '#kit']) Q(q).style.display = 'none';
    heads.forEach(h => { h.style.display = 'none'; }); pool.fly.forEach(p => { p.style.display = 'none'; });
    E.low.style.opacity = 1; E.low.style.transform = 'none'; Q('#cover').style.display = 'block';
    Q('#cvSvg').innerHTML = person('main', 540, 950, { s: 1, tag: '' });
  };
  window.renderAt(0); window.__ready = true;
})();
