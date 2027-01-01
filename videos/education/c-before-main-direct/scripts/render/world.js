/* What runs before main(), direct cut V3. Helpers (fly, shape, ring, beam, arc, rail, seams) come from Part 1's motion.js.
   renderAt(t) is a pure function of t. Every move starts on the spoken word that names it. */
(() => {
  'use strict';
  const TL = window.TIMELINE;
  const Q = s => document.querySelector(s), QA = s => [...document.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
  const out = k => 1 - Math.pow(1 - clamp(k), 3), io = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(2 - 2 * k, 3) / 2; };
  const back = k => { k = clamp(k) - 1; return 1 + 2.5 * k * k * k + 1.5 * k * k; };
  const P = (t, s, d) => clamp((t - s) / d), bump = (t, s, d) => (t > s && t < s + d ? Math.sin(Math.PI * (t - s) / d) : 0);
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s])), LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
  const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
  const w = (l, x, n = 0) => { const f = LN[l].words.filter(y => norm(y.text) === x)[n]; if (!f) throw Error(`no word ${x} #${n} in ${l}`); return f.t0; };
  // value list that moves to each key's values over d seconds
  const keys = (t, ks, d = .6) => { let v = ks[0].slice(1); for (const k of ks.slice(1)) { const e = io(P(t, k[0], d)); v = v.map((a, i) => lerp(a, k[i + 1], e)); } return v; };
  const C = { file: '#CBD5E1', kernel: '#22D3EE', loader: '#E879F9', start: '#FBBF24', main: '#A3E635', code: '#A5B4FC', data: '#5EEAD4', stack: '#CBD5E1', red: '#FB7185' };

  // ── drawing layer over the scene ──
  const fx = document.createElement('div'); fx.id = 'fx'; Q('#app').appendChild(fx);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 1080); svg.setAttribute('height', 1920); fx.appendChild(svg);
  const pool = { fly: [], shape: [] }; let used;
  function fly(text, x, y, c, o = 1, sc = 1, cls = '') {
    const e = pool.fly[used.fly] || (pool.fly[used.fly] = fx.appendChild(document.createElement('div'))); used.fly++;
    e.className = 'fly ' + cls; if (e.textContent !== text) e.textContent = text;
    e.style.cssText = `--c:${c};opacity:${clamp(o).toFixed(3)};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
  }
  function shape(d, c, o, sw = 3, dash = '') {
    const e = pool.shape[used.shape] || (pool.shape[used.shape] = svg.appendChild(document.createElementNS(NS, 'path'))); used.shape++;
    for (const [k, v] of Object.entries({ d, stroke: c, 'stroke-width': sw, fill: 'none', 'stroke-linecap': 'round', opacity: clamp(o).toFixed(3), 'stroke-dasharray': dash })) e.setAttribute(k, v);
  }
  const ring = (x, y, u, c, r = 90) => { if (u > 0 && u < 1) { const q = 12 + r * out(u); shape(`M${x - q} ${y}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0`, c, (1 - u) * .9, 5 * (1 - u) + 1); } };
  const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  function beam(a, b, k, c, o = 1) {
    if (k <= 0 || o <= 0) return;
    const m = (a.x + b.x) / 2, L = Math.hypot(b.x - a.x, b.y - a.y) * 1.3, d = `M${a.x} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
    shape(d, c, o * .28, 16, `${L * k} 9999`); shape(d, c, o, 6, `${L * k} 9999`);
  }
  const arc = (a, b, e, h) => [lerp(a.x, b.x, e), lerp(a.y, b.y, e) - Math.sin(Math.PI * e) * h];
  function send(t, s, d, text, a, b, c, h = 60, cls = '') { // one piece travels from a to b
    const u = (t - s) / d; if (u <= 0 || u >= 1) return;
    const [x, y] = arc(a, b, io(u), h); fly(text, x, y, c, Math.min(u * 7, (1 - u) * 7), 1, cls);
  }

  // ── solid blocks: a stack of layers under the face ──
  const DEPTH = 34;
  QA('.blk').forEach(b => { for (let z = 0; z < DEPTH; z += 4) { const i = document.createElement('i'); i.style.transform = `translateZ(${z}px)`; b.insertBefore(i, b.firstChild); } b.querySelector('.top').style.transform = `translateZ(${DEPTH}px)`; });
  QA('.qt').forEach(b => { for (let z = -32; z < 0; z += 4) { const i = document.createElement('i'); i.style.transform = `translateZ(${z}px)`; b.insertBefore(i, b.firstChild); } });

  // ── rail: who is in charge right now ──
  const NODES = [['a.out', C.file], ['kernel', C.kernel], ['loader', C.loader], ['_start', C.start], ['main()', C.main], ['exit', C.main]], NX = i => 112 + i * 170;
  const rail = document.createElement('div'); rail.id = 'rail';
  rail.innerHTML = '<div class="ln"></div><div class="fill"></div>' + NODES.map(([n], i) => `<span class="nd" style="left:${NX(i)}px">${n}</span>`).join('') + '<div class="pk"></div>';
  Q('#app').appendChild(rail);
  const rn = QA('#rail .nd'), rf = Q('#rail .fill'), rp = Q('#rail .pk');
  const HOPS = [w('L3', 'kernel'), w('L4', 'loader'), w('L5', 'start'), w('L6', 'main'), w('L7', 'exit')].map(x => x - .35);

  const F = {};
  // ── hook: main() is first in line, then three things push in front of it ──
  const tW = w('L1', 'wrong'), push = ['three', 'things', 'run'].map(x => w('L1', x)), qm = Q('#qm'), qs = QA('.qt.q'), SX = i => 74 + i * 240;
  F.hook = t => {
    const sw = P(t, tW - .13, .12);
    Q('#hkA').style.cssText = `opacity:${(1 - sw).toFixed(3)};transform:translateX(${(-90 * sw * sw).toFixed(1)}px)`;
    Q('#hkB').style.cssText = `opacity:${P(t, tW, .1).toFixed(3)};transform:translateX(${(110 * (1 - out(P(t, tW - .02, .35)))).toFixed(1)}px)`;
    let p = 0, tilt = 0; push.forEach(s => { p += back(P(t, s - .02, .38)); tilt += bump(t, s - .02, .4); });
    const shake = t > tW && t < tW + .4 ? Math.sin((t - tW) * 48) * 12 * (1 - P(t, tW, .4)) : 0, hop = bump(t, w('L1', 'main') - .05, .4);
    qm.style.transform = `translate3d(${(SX(0) + 240 * p + shake).toFixed(1)}px,${(-34 * hop).toFixed(1)}px,${(40 * hop).toFixed(1)}px) rotateY(-16deg) rotateZ(${(7 * tilt).toFixed(2)}deg)`;
    const n = push.filter(s => t >= s).length, txt = t < tW ? 'first in line?' : ['not first', 'waits', 'waits', 'runs 4th'][n];
    Q('#qmT').textContent = txt;
    qs.forEach((e, i) => {
      const k = P(t, push[i] - .2, .34), q = io(k);
      e.style.opacity = clamp(k * 5).toFixed(3);
      e.style.transform = `translate3d(${(SX(i) - 150 * (1 - q)).toFixed(1)}px,${(-50 * Math.sin(Math.PI * q)).toFixed(1)}px,${(190 * (1 - q)).toFixed(1)}px) rotateY(${lerp(-62, -16, q).toFixed(1)}deg)`;
      if (t > push[i]) { const m = mid(e); ring(m.x, m.b - 10, (t - push[i] - .1) / .5, [C.kernel, C.loader, C.start][i], 150); }
    });
    const x = back(P(t, tW - .04, .3)) * (1 - P(t, push[0] - .15, .2));
    Q('#hkX').style.cssText = `opacity:${clamp(x * 1.5).toFixed(3)};transform:translate(${SX(0) + 150}px,24px) scale(${x.toFixed(3)})`;
    const cmd = './a.out'; Q('#hkCmd').textContent = cmd.slice(0, Math.floor(P(t, .25, .8) * cmd.length + .001));
  };

  // ── the world: disk, kernel, memory board. It stays on screen from the file to the exit ──
  const T = {
    prog: w('L2', 'program'), file: w('L2', 'file'), disk: w('L2', 'disk'),
    kern: w('L3', 'kernel'), core: w('L3', 'core'), gives: w('L3', 'gives'), own: w('L3', 'own'), code: w('L3', 'code'), data: w('L3', 'data'), go: w('L3', 'go'),
    uses: w('L4', 'uses'), pf: w('L4', 'print'), never: w('L4', 'never'), lives: w('L4', 'lives'), lib: w('L4', 'library'), loader: w('L4', 'loader'), brings: w('L4', 'brings'), it: w('L4', 'it', 1),
    start: w('L5', 'start'), added: w('L5', 'added'), tells: w('L5', 'tells'), m5: w('L5', 'main'), turn: w('L5', 'turn'),
    runs: w('L6', 'runs'), calls: w('L6', 'calls'), pf6: w('L6', 'print'), and6: w('L6', 'and'), hello: w('L6', 'hello'), screen: w('L6', 'screen'),
    m7: w('L7', 'main'), zero: w('L7', 'zero'), exit: w('L7', 'exit'), ok: w('L7', 'success'), ends: w('L7', 'ends'),
  };
  const MEM = ['file', 'kernel', 'loader', 'start', 'main', 'exit'], heads = QA('.hd');
  const E = Object.fromEntries(['world', 'rig', 'bCode', 'bData', 'bStack', 'bLib', 'tStart', 'tMain', 'tPf', 'hole', 'kbar', 'disk', 'card', 'dead', 'out', 'outT', 'kTxt', 'bTitle', 'byGcc'].map(i => [i, Q('#' + i)]));
  const gh = QA('.gh'), chips = QA('#card .chip'), BL = ['bCode', 'bData', 'bStack', 'bLib'], LAND = [T.code + .12, T.data + .12, T.go + .16];
  const MSG = 'Hello, World!';
  F.mem = t => {
    // headline swaps, same seam as a scene change
    heads.forEach((h, i) => {
      const s = SC[MEM[i]], on = t >= s.start && t < s.end; h.style.display = on ? 'block' : 'none'; if (!on) return;
      const a = i ? P(t, s.start, .42) : 1, z = i < 5 ? P(t, s.end - .2, .2) : 0;
      h.style.transform = `translateX(${(a < 1 ? 210 * Math.pow(1 - a, 3) : -210 * z * z * z).toFixed(1)}px)`;
      h.style.opacity = Math.min(i ? .25 + .75 * P(t, s.start, .16) : 1, 1 - .75 * z * z).toFixed(3);
    });
    // camera: pulls back so the library can be seen outside your program, then closes in again
    const [cx, cy, cz, tx, ty] = keys(t, [[0, 540, 720, 1, 540, 720], [T.code - .5, 540, 720, 1.05, 540, 730], [T.lives - .45, 540, 640, .76, 405, 640], [T.brings - .1, 540, 720, 1, 540, 720],
      [T.start - .3, 540, 660, 1.03, 548, 672], [T.calls - .2, 540, 720, 1.02, 540, 720], [T.ends - .3, 540, 720, 1, 540, 720]], .65);
    E.world.style.transform = `translate(${(tx - cx * cz).toFixed(2)}px,${(ty - cy * cz).toFixed(2)}px) scale(${cz.toFixed(4)})`;

    // disk and a.out
    const L3 = SC.kernel.start, L6 = SC.main.start;
    const [dx, dy, ds] = keys(t, [[0, 540, 740, 1.5], [L3 - .05, 540, 900, 1.15], [T.gives - .3, 540, 1071, .55], [L6 - .1, -420, 1071, .55]], .6);
    E.disk.style.transform = `translate(${(dx - 310).toFixed(1)}px,${(dy - 115).toFixed(1)}px) scale(${ds.toFixed(4)})`;
    const fall = P(t, T.disk - .22, .26);
    E.card.style.transform = `translateY(${(-86 * (1 - fall * fall) + 7 * bump(t, T.disk + .04, .2)).toFixed(1)}px)`;
    chips.forEach((e, i) => { const k = back(P(t, T.prog - .1 + i * .18, .35)); e.style.opacity = (clamp(k * 1.5) * (1 - P(t, T.gives - .2, .3))).toFixed(3); e.style.transform = `scale(${k.toFixed(3)})`; });
    if (t < L3) { const m = mid(E.card); ring(m.x, m.b, (t - T.disk - .03) / .7, '#A78BFA', 230); }
    const dk = back(P(t, T.file - .1, .35)) * (1 - P(t, L3 - .25, .2));
    E.dead.style.cssText = `opacity:${clamp(dk * 1.5).toFixed(3)};transform:translate(540px,990px) translate(-50%,-50%) scale(${dk.toFixed(3)})`;

    // kernel
    const [kx, ky] = keys(t, [[0, 1180, 500], [L3 - .12, 64, 500], [T.gives - .3, 64, 900]], .55), kp = .05 * (bump(t, T.kern - .05, .45) + bump(t, T.and6 + .2, .4) + bump(t, T.exit - .05, .4));
    E.kbar.style.display = t > L3 - .2 ? 'block' : 'none';
    E.kbar.style.transform = `translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px) scale(${(1 + kp).toFixed(3)})`;
    E.kTxt.textContent = t < T.gives - .1 ? 'the core of Linux' : t < T.and6 - .2 ? 'gives each program its space' : t < T.exit - .1 ? 'writes to the screen' : 'exit code 0  =  success';
    E.kTxt.style.color = t > T.exit - .1 ? '#BEF264' : '';
    E.kTxt.style.opacity = t < T.gives - .1 ? P(t, T.core - .15, .25).toFixed(3) : '1';
    const K = mid(E.kbar); if (t < T.gives) ring(K.l + 120, K.y, (t - T.kern) / .7, C.kernel, 170);

    // board rises out of the kernel
    const bk = io(P(t, T.gives - .4, .65));
    E.rig.style.opacity = clamp(bk * 1.6).toFixed(3);
    E.rig.style.transform = `translateY(${(330 * (1 - bk)).toFixed(1)}px) rotateX(${lerp(70, 40, bk).toFixed(2)}deg) rotateZ(${lerp(-2, -11, bk).toFixed(2)}deg) scale(${lerp(.5, .95, bk).toFixed(4)})`;
    E.bTitle.style.opacity = (P(t, T.own - .15, .3) * (1 - P(t, T.start - .5, .3))).toFixed(3);

    // what is being talked about stays bright
    const quiet = P(t, T.uses - .2, .3) * (1 - P(t, T.brings - .1, .4)), q5 = P(t, T.start - .2, .3) * (1 - P(t, T.calls - .2, .3));
    const dim = { bCode: 1 - .5 * P(t, T.lives - .2, .3) * (1 - P(t, T.brings, .3)), bData: 1 - .6 * Math.max(quiet, q5), bStack: 1 - .6 * Math.max(quiet, q5), bLib: 1 - .5 * q5 };
    BL.forEach((id, i) => {
      const gone = io(P(t, T.ends - .2 + i * .1, .5)); let k, x = 0, z;
      if (i < 3) { k = P(t, LAND[i], .3); z = 130 * (1 - k * k); } // drops onto the board
      else { k = P(t, T.lives - .15, .3); x = lerp(620, 312, out(P(t, T.lives - .2, .5))) * (1 - io(P(t, T.brings - .05, .6))); z = 0; } // slides in from outside
      E[id].style.opacity = (clamp(k * 3) * (1 - gone) * dim[id]).toFixed(3);
      E[id].style.transform = `translate3d(${x.toFixed(1)}px,0,${(z + 170 * gone).toFixed(1)}px)`;
    });
    gh.forEach((g, i) => { g.style.opacity = 1 - (i < 3 ? P(t, LAND[i], .3) : P(t, T.brings + .2, .35)) * (1 - P(t, T.ends, .4)); });
    // pieces leave the file, pass the kernel, land on the board
    const cd = mid(E.card);
    send(t, T.code - .42, .62, 'code', { x: cd.l + 40, y: cd.y }, mid(E.bCode), C.code, 30); send(t, T.data - .42, .62, 'data', { x: cd.r - 40, y: cd.y }, mid(E.bData), C.data, 30);
    send(t, T.go - .36, .6, 'stack', K, mid(E.bStack), C.stack, 20);
    BL.slice(0, 3).forEach((id, i) => { const m = mid(E[id]); ring(m.x, m.y, (t - LAND[i] - .26) / .55, [C.code, C.data, C.stack][i], 190); });

    // printf: an empty hole, then a real connection
    const tCon = T.it - .02, linked = t > tCon + .3, H = mid(E.hole), PF = mid(E.tPf);
    E.hole.textContent = linked ? '✓' : '?';
    E.hole.style.borderColor = E.hole.style.color = linked ? '#A3E635' : '#FB7185'; E.hole.style.borderStyle = linked ? 'solid' : 'dashed';
    E.hole.style.background = linked ? 'rgba(163,230,53,.2)' : `rgba(251,113,133,${(.12 + .4 * (bump(t, T.pf - .05, .5) + bump(t, T.never - .05, .5))).toFixed(3)})`;
    E.hole.style.transform = `scale(${(1 + .3 * (bump(t, T.pf - .05, .5) + bump(t, T.never - .05, .5) + bump(t, tCon + .28, .35))).toFixed(3)})`;
    ring(H.x, H.y, (t - T.pf) / .6, C.red, 120);
    const nv = back(P(t, T.never - .1, .3)) * (1 - P(t, T.lives - .3, .2));
    if (nv > 0) fly('you did not write this', H.x - 40, H.b + 62, C.red, nv, nv);
    const run = t > T.pf6 - .3 && t < T.m7;
    beam({ x: mid(E.tMain).r - 12, y: H.y }, { x: PF.l, y: PF.y }, out(P(t, tCon, .35)), run ? C.main : '#F0ABFC', (run ? 1 : .75) * (1 - P(t, T.ends - .3, .2)) * (1 - .5 * q5));
    ring(PF.x, PF.y, (t - tCon - .1) / .6, '#F0ABFC', 170);
    // the loader carries the library in
    const LB = mid(E.bLib), lk = back(P(t, T.loader - .15, .3)) * (1 - P(t, SC.loader.end - .2, .2));
    if (lk > 0) fly('◀ loader', LB.x + 8, LB.y + 14, C.loader, lk, lk * 1.15, 'load');

    // tiles
    const s5 = P(t, T.start - .1, .3);
    E.tStart.style.opacity = lerp(.3, 1, s5).toFixed(3); E.byGcc.style.opacity = P(t, T.added - .1, .25).toFixed(3);
    const lift = (e, k) => { e.style.transform = `scale(${(1 + .07 * k).toFixed(3)})`; };
    lift(E.tStart, bump(t, T.start, .5) + bump(t, T.added - .05, .5)); lift(E.tMain, bump(t, T.uses, .5) + bump(t, T.turn, .5) + bump(t, T.runs - .05, .5) + bump(t, T.zero - .05, .4)); lift(E.tPf, bump(t, T.lib, .5) + bump(t, T.pf6, .5));
    const glow = (e, c, on) => { e.style.boxShadow = on ? `0 0 0 4px ${c}66,0 0 40px ${c}88` : 'none'; };
    glow(E.tStart, C.start, t > T.start && t < T.turn); glow(E.tMain, C.main, (t > T.turn && t < T.pf6) || (t > T.m7 + .2 && t < T.ends - .2) || (t > T.uses && t < T.lives)); glow(E.tPf, C.main, t > T.pf6 && t < T.and6 + .2);

    // the "running now" marker walks: _start, main, printf, kernel, main
    const at = e => { const m = mid(e); return { x: m.x, y: m.t - 22 }; }, stops = [[T.start - .1, at(E.tStart)], [T.m5 - .05, at(E.tMain)], [T.pf6 - .35, at(E.tPf)], [T.and6 - .05, { x: K.x - 60, y: K.t - 22 }], [T.m7 - .35, at(E.tMain)]];
    if (t > stops[0][0] && t < T.ends) {
      let p = [stops[0][1].x, stops[0][1].y - 170 * (1 - out(P(t, stops[0][0], .35)))];
      stops.slice(1).forEach(([s, b]) => { const e = io(P(t, s, .5)); if (e > 0) p = arc({ x: p[0], y: p[1] }, b, e, 36); });
      const hot = stops.filter(s => t >= s[0] + .2).length, c = [C.start, C.start, C.main, '#F0ABFC', C.kernel, C.main][hot];
      fly('running now', p[0], p[1], c, Math.min(P(t, stops[0][0], .15), 1 - P(t, T.ends - .3, .2)), 1, 'run');
      stops.forEach(([s, b], i) => ring(b.x, b.y + 60, (t - s - (i ? .45 : .3)) / .6, [C.start, C.main, '#F0ABFC', C.kernel, C.main][i], 150));
    }
    const sM = mid(E.tStart), mM = mid(E.tMain);
    send(t, T.tells - .05, Math.max(.45, T.m5 - T.tells + .1), 'your turn', { x: sM.x, y: sM.y + 30 }, { x: mM.x, y: mM.y + 20 }, C.start, 0);

    // output
    const ox = lerp(1180, 0, out(P(t, L6 - .02, .5))); E.out.style.display = t > L6 - .05 ? 'block' : 'none'; E.out.style.transform = `translateX(${ox.toFixed(1)}px)`;
    const n = Math.floor(P(t, T.hello - .08, .6) * MSG.length + .001); E.outT.textContent = MSG.slice(0, n);
    const o = mid(E.outT);
    for (let i = 0; i < 6; i++) send(t, T.hello - .42 + i * .09, .42, ['He', 'llo', ', ', 'Wor', 'ld', '!'][i], { x: K.x - 60, y: K.b }, { x: 130 + i * 72, y: 1100 }, C.main, 0);
    if (t < SC.main.end) ring(290, o.y || 1100, (t - T.hello - .5) / .7, C.main, 130);

    // return 0 travels back through the C library to the kernel
    const u7 = { x: mM.x, y: mM.y + 20 }, half = Math.max(.35, (T.exit - T.zero) / 2);
    send(t, T.zero - .1, half, 'return 0', u7, PF, C.main, 50); send(t, T.zero - .1 + half, half, 'return 0', PF, { x: K.r - 210, y: K.y }, C.main, 0);
    ring(K.r - 210, K.y, (t - T.exit) / .7, C.main, 150); ring(K.r - 210, K.y, (t - T.ok) / .7, C.main, 190);
  };

  // ── recap: a light drops from row to row, each on its word ──
  const rows = QA('.row'), tR = [w('L8', 'kernel'), w('L8', 'loader'), w('L8', 'start'), w('L8', 'main', 1)], RC = [C.kernel, C.loader, C.start, C.main];
  F.recap = t => {
    let cur = -1; tR.forEach((s, i) => { if (t >= s - .1) cur = i; });
    rows.forEach((r, i) => {
      const k = io(P(t, tR[i] - .12, .3)), on = i === cur ? k : 0, a = out(P(t, SC.recap.start - .1 + i * .07, .45));
      r.style.opacity = lerp(.5, i === cur || cur === 3 ? 1 : .8, k).toFixed(3);
      r.style.transform = `translateX(${(120 * (1 - a)).toFixed(1)}px) rotateY(-5deg) scale(${(.965 + .035 * on + .02 * bump(t, tR[i] - .05, .35)).toFixed(4)})`;
      r.style.boxShadow = k > 0 ? `0 18px 36px rgba(0,0,0,.4),0 0 ${(44 * Math.max(on, .3)).toFixed(0)}px ${RC[i]}66` : '0 18px 36px rgba(0,0,0,.4)';
      const m = mid(r); ring(m.l + 48, m.y, (t - tR[i]) / .6, RC[i], 130);
    });
    const y = i => mid(rows[i]).y; let py = y(0) - 120 * (1 - io(P(t, tR[0] - .4, .4)));
    for (let i = 1; i < 4; i++) py = lerp(py, y(i), io(P(t, tR[i] - .45, .45)));
    const o = P(t, tR[0] - .4, .2), c = RC[Math.max(0, cur)];
    shape(`M112 ${py}h.1`, c, o * .3, 52); shape(`M112 ${py}h.1`, c, o, 32); shape(`M112 ${py}h.1`, '#fff', o, 13);
  };

  // ── end card ──
  const tC = w('L9', 'comment'), tF = w('L9', 'follow');
  F.end = t => {
    const a = back(P(t, tC - .25, .4)), b = back(P(t, tF - .2, .4));
    Q('#cta').style.cssText = `opacity:${clamp(a * 1.5).toFixed(3)};transform:scale(${((.8 + .2 * a) * (1 + .04 * bump(t, w('L9', 'main') - .05, .45))).toFixed(4)})`;
    Q('#follow').style.cssText = `opacity:${clamp(b * 1.5).toFixed(3)};transform:translateY(${(40 * (1 - b)).toFixed(1)}px)`;
    Q('#sheen').style.left = `${(-200 + 1300 * io(P(t, w('L9', 'notes') - .1, 1.1))).toFixed(0)}px`;
  };

  // ── captions: short pages, one active word ──
  const PAGES = TL.lines.flatMap(l => {
    const pg = [[]];
    l.tokens.forEach((k, i) => { pg.at(-1).push(k); if (i < l.tokens.length - 1 && (/[.?]$/.test(k.text) && pg.at(-1).length > 1 || /[:,]$/.test(k.text) && pg.at(-1).length > 2 || pg.at(-1).map(x => x.text).join(' ').length > 23 && !/[.?:,]$/.test(l.tokens[i + 1].text))) pg.push([]); });
    return pg;
  });
  function caption(t) {
    const pg = PAGES.filter(p => t >= p[0].start - .06).pop() || PAGES[0], cur = pg.filter(k => t >= k.start).length - 1;
    Q('#captions').innerHTML = pg.map((k, i) => `<span class="tok${i === cur ? ' active' : i < cur ? ' past' : ''}${k.mono ? ' mono' : ''}"${i === cur ? ` style="transform:scale(${(1 + .09 * (1 - out(P(t, k.start - .02, .22)))).toFixed(3)})"` : ''}>${k.text}</span>`).join('');
  }

  // ── groups: leave to the left, arrive from the right, cut while moving ──
  const G = [['hook', 0, SC.hook.end], ['mem', SC.file.start, SC.exit.end], ['recap', SC.recap.start, SC.recap.end], ['end', SC.end.start, TL.duration + 1]];
  window.renderAt = t => {
    t = clamp(t, 0, TL.duration); used = { fly: 0, shape: 0 };
    const gi = G.findLastIndex(g => t >= g[1]), [id, s, e] = G[gi], kin = gi ? P(t, s, .42) : 1, kout = gi < 3 ? P(t, e - .2, .2) : 0;
    const x = kin < 1 ? 210 * Math.pow(1 - kin, 3) : -210 * kout ** 3, o = Math.min(gi ? .25 + .75 * P(t, s, .16) : 1, 1 - .75 * kout * kout);
    G.forEach(([g], i) => { const el = Q('#sc-' + g); el.style.display = i === gi ? 'block' : 'none'; el.style.transform = 'none'; });
    F[id](t);
    for (const el of [Q('#sc-' + id), fx]) { el.style.transform = `translateX(${x.toFixed(1)}px)`; el.style.opacity = o.toFixed(3); }
    pool.fly.slice(used.fly).forEach(p => { p.style.opacity = 0; }); pool.shape.slice(used.shape).forEach(p => p.setAttribute('opacity', 0));
    let r = 0; HOPS.forEach(h => { r += io(P(t, h, .6)); });
    const n = Math.round(r), c = NODES[n][1];
    rf.style.width = `${170 * r}px`; rp.style.cssText = `left:${NX(r)}px;background:${c};box-shadow:0 0 18px 4px ${c};transform:scale(${(1 + .5 * Math.sin(Math.PI * (r - Math.floor(r)))).toFixed(3)})`;
    rn.forEach((d, j) => { d.style.color = j === n ? NODES[j][1] : j < n ? '#C3CEDD' : '#8A97AB'; });
    caption(t);
  };
  window.renderCover = () => {
    window.renderAt(T.added + .7);
    for (const q of ['#hud', '#rail', '#captions', '#scanlines', '#disk']) Q(q).style.display = 'none';
    heads.forEach(h => { h.style.display = 'none'; });
    E.world.style.transform = 'none'; Q('#sc-mem').style.transform = fx.style.transform = 'translateY(360px)';
    Q('#cover').style.display = 'block';
  };
  window.renderAt(0); window.__ready = true;
})();
