/* How C becomes a.out (Part 1, final mix).
   Twin of c-before-main-final: Kitchen (top) = the idea, 3D build board (bottom) = what really happens.
   Only one is the star at a time. renderAt(t) is pure; every motion snaps to spoken words. */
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
  const C = { file: '#CBD5E1', cpp: '#22D3EE', cc1: '#FBBF24', as: '#E879F9', ld: '#A3E635', red: '#FB7185', ink: '#0A0614' };

  const T = {
    wrong: w('L1', 'wrong'),
    push: [w('L1', 'four'), w('L1', 'helpers'), w('L1', 'translate'), w('L1', 'first')],
    recipe: w('L2', 'recipe'), only: w('L2', 'only'), bytes2: w('L2', 'bytes'),
    cpp: w('L3', 'preprocessor'), copies: w('L3', 'copies'), stdio: w('L3', 'standard'),
    seven: w('L3', 'seven'), eight: w('L3', 'eight'),
    cc1: w('L4', 'compiler'), rewrites: w('L4', 'rewrites'), simple: w('L4', 'simple'), asm: w('L4', 'assembly'),
    as: w('L5', 'assembler'), stamps: w('L5', 'stamps'), raw: w('L5', 'raw'), builds: w('L5', 'builds'),
    blank: w('L5', 'blank'), pf: w('L5', 'print'),
    ld: w('L6', 'linker'), plugs: w('L6', 'plugs'), lib: w('L6', 'library'), snaps: w('L6', 'snaps'),
    start: w('L6', 'start'), out6: w('L6', 'out', 1), ready: w('L6', 'ready'), part: w('L6', 'part'),
    r: [w('L7', 'copy'), w('L7', 'write'), w('L7', 'stamp'), w('L7', 'link')],
    how: w('L7', 'how'),
    com: w('L8', 'comment'), sheet: w('L8', 'sheet'), fol: w('L8', 'follow'),
  };

  // [time, kitchen, board]: one star at a time
  const STAR = [
    [0, 1, .45],
    [T.copies - .15, .42, 1],
    [SC.cc1.start - .05, 1, .42],
    [T.rewrites - .1, .42, 1],
    [SC.as.start - .05, 1, .42],
    [T.raw - .15, .42, 1],
    [SC.ld.start - .05, 1, .42],
    [T.lib - .15, .42, 1],
    [SC.recap.start - .05, 1, 1],
  ];

  // ── svg helpers ──
  const g = (tf, body, o = 1) => o <= 0 ? '' : `<g transform="${tf}" opacity="${clamp(o).toFixed(3)}">${body}</g>`;
  const txt = (x, y, s, size, fill = '#F8FAFC', cls = '', a = 'middle') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${a}" class="${cls}" xml:space="preserve">${s}</text>`;
  const box = (x, y, wd, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, c, sw) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;

  const HAT = {
    cpp: '<path d="M-44 -252a44 42 0 0 1 88 0z" fill="#0E7490"/><rect x="-54" y="-258" width="108" height="12" rx="6" fill="#155E75"/>',
    cc1: '<path d="M-38 -250q4 -40 40 -36q36 0 36 36q-38 -18 -76 0z" fill="#78350F"/>',
    as: '<path d="M-40 -254a40 34 0 0 1 80 0z" fill="#A21CAF"/><rect x="0" y="-260" width="64" height="11" rx="5" fill="#701A75"/>',
    ld: '<path d="M-36 -258v-34a27 27 0 0 1 12 -50a34 34 0 0 1 50 0a27 27 0 0 1 10 50v34z" fill="#fff" stroke="#CBD5E1" stroke-width="3"/><rect x="-37" y="-272" width="74" height="14" fill="#A3E635"/>',
  };

  function person(who, x, y, { tag = who, mv = 0, arm = 0, s = 1, o = 1, held = '', look = 0 } = {}) {
    const sw = Math.sin(x / 22) * 30 * mv, c = C[who], body = who === 'ld' ? '#F1F5F9' : c;
    const tw = Math.max(88, tag.length * 29 + 34), ty = who === 'ld' ? -418 : -372;
    return g(`translate(${x.toFixed(1)} ${(y - Math.abs(sw) * .25).toFixed(1)}) scale(${s.toFixed(3)})`,
      line(-18, -90, -18 + sw, -8, '#4C3F6B', 30) + line(18, -90, 18 - sw, -8, '#4C3F6B', 30)
      + line(-44, -176, -66 - sw * .5, -112, body, 24)
      + box(-52, -204, 104, 126, 34, body)
      + (who === 'ld' ? '<path d="M-16 -192h32l-16 30z" fill="#84CC16"/>' : '')
      + `<circle cy="-240" r="40" fill="#F2C199"/><circle cx="${-13 + look}" cy="-240" r="5" fill="#1E1433"/><circle cx="${15 + look}" cy="-240" r="5" fill="#1E1433"/><path d="M${-10 + look} -222q11 10 22 0" stroke="#1E1433" stroke-width="4" fill="none" stroke-linecap="round"/>`
      + HAT[who]
      + `<g transform="rotate(${(-arm).toFixed(1)} 44 -176)">${line(44, -176, 66, -112, body, 24)}<g transform="translate(68 -104)">${held}</g></g>`
      + (tag ? box(-tw / 2, ty, tw, 64, 32, c) + txt(0, ty + 48, tag, 46, C.ink, 'm') : ''), o);
  }

  // Cute CPU mascot for hook + end card
  function cpuMascot(x, y, { s = 1, mv = 0, confused = 0, arm = 0, tag = 'CPU' } = {}) {
    const bob = Math.abs(Math.sin(x / 20)) * 8 * mv;
    const pins = (dx) => [-190, -162, -134, -106].map(py => box(dx, py, 18, 10, 4, '#94A3B8')).join('');
    const bp = [-44, -16, 12, 40].map(px => box(px, -78, 10, 22, 4, '#94A3B8')).join('');
    const mouth = confused
      ? '<path d="M-18 -118q18 -12 36 0" stroke="#0A0614" stroke-width="5" fill="none" stroke-linecap="round"/>'
      : '<path d="M-18 -124q18 14 36 0" stroke="#0A0614" stroke-width="5" fill="none" stroke-linecap="round"/>';
    return g(`translate(${x.toFixed(1)} ${(y - bob).toFixed(1)}) scale(${s.toFixed(3)})`,
      line(-20, -68, -20 + Math.sin(x / 22) * 20 * mv, -6, '#4C3F6B', 26)
      + line(20, -68, 20 - Math.sin(x / 22) * 20 * mv, -6, '#4C3F6B', 26)
      + line(-78, -148, -110, -112, '#A3E635', 18)
      + `<g transform="rotate(${(-arm).toFixed(1)} 78 -148)">${line(78, -148, 112, -118, '#A3E635', 18)}</g>`
      + pins(-88) + pins(70) + bp
      + box(-70, -214, 140, 140, 24, '#334155', 'stroke="#A3E635" stroke-width="5"')
      + box(-50, -194, 100, 100, 16, '#E2E8F0')
      + `<circle cx="-18" cy="-152" r="7" fill="#0A0614"/><circle cx="18" cy="-152" r="7" fill="#0A0614"/>`
      + mouth
      + (confused ? txt(50, -222, '?', 56, C.red, 'm') : '')
      + (tag ? box(-68, -288, 136, 56, 28, '#475569', 'stroke="#A3E635" stroke-width="3"') + txt(0, -245, tag, 38, '#F8FAFC', 'm') : ''), 1);
  }

  // Props held by helpers
  const pages = box(-44, -64, 88, 100, 8, '#CFFAFE', 'stroke="#22D3EE" stroke-width="5"')
    + line(-28, -42, 28, -42, '#0E7490', 6) + line(-28, -22, 22, -22, '#0E7490', 6) + line(-28, -2, 28, -2, '#0E7490', 6);
  const pen = '<g transform="rotate(-35)">' + box(-9, -76, 18, 86, 6, '#FDE68A', 'stroke="#B45309" stroke-width="4"') + '<path d="M-9 10l9 22l9 -22z" fill="#1E1433"/></g>';
  const stamp = box(-30, -34, 60, 38, 8, '#F0ABFC', 'stroke="#86198F" stroke-width="4"') + box(-12, -70, 24, 38, 8, '#E879F9');
  const crate = box(-90, -38, 146, 98, 12, '#86198F', 'stroke="#F0ABFC" stroke-width="5"') + line(-46, -40, 12, -40, '#F0ABFC', 11);
  const walk = (t, s, d, a, b) => { const k = P(t, s, d), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2; return { x: lerp(a, b, e), mv: Math.sin(Math.PI * k) ** .5 || 0 }; };

  // ── flying layer ──
  const fx = document.createElement('div'); fx.id = 'fx'; Q('#app').appendChild(fx);
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', 1080); svg.setAttribute('height', 1920); fx.appendChild(svg);
  const pool = { fly: [] }; let used = 0, art = '';
  const clear = y => Math.max(1 - P(y, 725, 40), P(y, 935, 40));
  function fly(text, x, y, c, o = 1, sc = 1, cls = '') {
    if (cls !== 'crate') o *= clear(y);
    const e = pool.fly[used] || (pool.fly[used] = fx.appendChild(document.createElement('div'))); used++;
    e.className = 'fly ' + cls; if (e.textContent !== text) e.textContent = text;
    e.style.cssText = `--c:${c};opacity:${clamp(o).toFixed(3)};transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${sc.toFixed(3)})`;
  }
  const path = (d, c, o, sw, k = 1) => { if (o > 0 && k > 0) art += `<path d="${d}" pathLength="1" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${clamp(o).toFixed(3)}" stroke-dasharray="${k.toFixed(3)} 2"/>`; };
  const ring = (x, y, u, c, r = 110) => { if (u > 0 && u < 1) art += `<circle cx="${x}" cy="${y}" r="${12 + r * out(u)}" fill="none" stroke="${c}" stroke-width="${5 * (1 - u) + 1}" opacity="${(1 - u) * .9}"/>`; };
  const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  const arc = (a, b, e, h) => [lerp(a.x, b.x, e), lerp(a.y, b.y, e) - Math.sin(Math.PI * e) * h];
  function send(t, s, d, text, a, b, c, h = 34) {
    const u = (t - s) / d; if (u <= 0 || u >= 1) return;
    const [x, y] = arc(a, b, io(u), h); fly(text, x, y, c, Math.min(u * 7, (1 - u) * 7));
  }
  const DEPTH = 20;
  QA('.blk').forEach(b => { for (let z = 0; z < DEPTH; z += 4) { const i = document.createElement('i'); i.style.transform = `translateZ(${z}px)`; b.insertBefore(i, b.firstChild); } b.querySelector('.top').style.transform = `translateZ(${DEPTH}px)`; });

  // ── rail ──
  const NODES = [['hello.c', C.file], ['cpp', C.cpp], ['cc1', C.cc1], ['as', C.as], ['ld', C.ld]], NX = i => 130 + i * 205;
  const rail = document.createElement('div'); rail.id = 'rail';
  rail.innerHTML = '<div class="ln"></div><div class="fill"></div>' + NODES.map(([n], i) => `<span class="nd" style="left:${NX(i)}px">${n}</span>`).join('') + '<div class="pk"></div>';
  Q('#app').appendChild(rail);
  const rn = QA('#rail .nd'), rf = Q('#rail .fill'), rp = Q('#rail .pk');
  const HOPS = [T.cpp, T.cc1, T.as, T.ld].map(x => x - .32);

  const F = {};

  // ── hook: CPU thinks it can read C ──
  F.hook = t => {
    const sw = P(t, T.wrong - .13, .12);
    Q('#hkA').style.cssText = `opacity:${(1 - sw).toFixed(3)};transform:translateX(${(-90 * sw * sw).toFixed(1)}px)`;
    Q('#hkB').style.cssText = `opacity:${P(t, T.wrong, .1).toFixed(3)};transform:translateX(${(110 * (1 - out(P(t, T.wrong - .02, .35)))).toFixed(1)}px)`;
    const FLR = 1180;
    const cm = walk(t, T.wrong + .04, .62, 540, 898);
    let o = box(60, FLR, 960, 10, 5, '#3B2C5E') + `<ellipse cx="${cm.x}" cy="${FLR + 4}" rx="125" ry="16" fill="${C.ld}" opacity=".18"/>`;
    // 4 helpers pop in left-to-right on "four helpers translate first"
    ['cpp', 'cc1', 'as', 'ld'].forEach((n, i) => {
      const k = P(t, T.push[i] - .14, .32);
      if (k > 0) o += g(`translate(${128 + i * 172} ${FLR}) scale(${(0.95 * back(k)).toFixed(3)})`, person(n, 0, 0, { tag: '?' }), k * 4);
    });
    o += cpuMascot(cm.x, FLR, { s: 1.12, mv: cm.mv, confused: t > T.wrong ? 1 : 0, arm: t > T.wrong ? 30 : 0 });
    Q('#hkSvg').innerHTML = o;
  };

  // ── kitchen (top): recipe counter ──
  const KX = x => 75 + .75 * x, KY = y => 328 + .75 * y, FL = 540, LAMP = 620;
  function kitchen(t) {
    const rec = t >= SC.recap.start;
    const lit = io(P(t, SC.recipe.start + .1, .7));
    let r = '<defs><radialGradient id="warm" gradientUnits="userSpaceOnUse" cx="620" cy="60" r="760"><stop offset="0" stop-color="#285878"/><stop offset=".45" stop-color="#3E2A5C"/><stop offset="1" stop-color="#21143B"/></radialGradient>'
      + '<linearGradient id="cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67E8F9" stop-opacity=".28"/><stop offset="1" stop-color="#22D3EE" stop-opacity=".03"/></linearGradient><clipPath id="room"><rect x="3" y="3" width="1234" height="554" rx="30"/></clipPath></defs>';
    let b = box(0, 0, 1240, 560, 0, '#0C0A1E') + box(0, 462, 1240, 98, 0, '#090716');
    b += g('', box(0, 0, 1240, 560, 0, 'url(#warm)') + box(0, 462, 1240, 98, 0, '#2B1F42', 'opacity=".9"') + `<path d="M${LAMP - 50} 42L${LAMP - 340} 560H${LAMP + 340}L${LAMP + 50} 42z" fill="url(#cone)"/>`, lit);
    b += line(LAMP, 0, LAMP, 26, '#6B5A8E', 8) + `<path d="M${LAMP - 58} 48q8 -32 58 -32t58 32z" fill="${lit > .5 ? '#A5F3FC' : '#4B3F68'}"/>`;

    // Desk / recipe stand (only during non-recap)
    if (!rec) {
      const stageColor = t >= SC.ld.start ? C.ld : t >= SC.as.start ? C.as : t >= SC.cc1.start ? C.cc1 : t >= SC.cpp.start ? C.cpp : C.file;
      const cardLbl = t >= T.out6 ? 'a.out' : t >= T.builds ? 'hello.o' : t >= T.asm ? 'hello.s' : t >= T.copies ? 'hello.i' : 'hello.c';
      const subLbl = t >= T.out6 ? 'ready for Pt 2' : t >= T.builds ? 'bytes + hole' : t >= T.asm ? 'assembly' : t >= T.copies ? '845 lines' : '7 lines';
      const deskPop = back(P(t, T.recipe - .2, .4));
      b += g(`translate(335 ${FL}) scale(${deskPop.toFixed(3)})`,
        box(-168, -148, 336, 148, 16, '#3B2C5E', 'stroke="#6B5A8E" stroke-width="4"')
        + box(-186, -168, 372, 26, 10, '#A78BFA')
        + g(`translate(0 ${(-265 + 10 * Math.sin(t * 2.4)).toFixed(1)})`,
          box(-145, -86, 290, 150, 20, '#120B20', `stroke="${stageColor}" stroke-width="6"`)
          + txt(0, -14, cardLbl, 56, stageColor, 'm')
          + txt(0, 38, subLbl, 34, '#E2E8F0', 'm')));
      // Tiny stage pulse on desk when each helper finishes
      const pulse = bump(t, T.copies, .45) + bump(t, T.asm, .45) + bump(t, T.builds, .45) + bump(t, T.out6, .45);
      if (pulse > 0) b += `<circle cx="335" cy="275" r="${(120 + 80 * pulse).toFixed(1)}" fill="none" stroke="${stageColor}" stroke-width="${(6 * (1 - pulse * .5)).toFixed(1)}" opacity="${(pulse * .7).toFixed(3)}"/>`;
    }

    let p = '';
    if (rec) {
      ['cpp', 'cc1', 'as', 'ld'].forEach((n, i) => {
        const k = P(t, T.r[i] - .1, .34), base = lerp(1, .36, P(t, T.how - .1, .35));
        const prop = n === 'cpp' ? pages : n === 'cc1' ? pen : n === 'as' ? stamp : '';
        p += person(n, 175 + i * 297, FL, { o: lerp(base, 1, k), s: 1 + .06 * bump(t, T.r[i] - .1, .5), held: prop });
      });
    } else {
      // One helper at a time walks in on stage right
      if (t > SC.cpp.start && t < SC.cc1.start + .35) {
        const a = walk(t, SC.cpp.start + .05, .95, 1380, 790), z = walk(t, SC.cc1.start - .25, .6, 790, 1380), n = t < SC.cc1.start - .25 ? a : z;
        p += person('cpp', n.x, FL, { mv: n.mv, look: -6, held: pages, arm: 80 * bump(t, T.copies - .05, .85) });
      }
      if (t > SC.cc1.start && t < SC.as.start + .35) {
        const a = walk(t, SC.cc1.start + .05, .95, 1380, 790), z = walk(t, SC.as.start - .25, .6, 790, 1380), n = t < SC.as.start - .25 ? a : z;
        const scribble = Math.sin((t - T.rewrites) * 18) * 14 * bump(t, T.rewrites, 1.1);
        p += person('cc1', n.x, FL, { mv: n.mv, look: -6, held: pen, arm: 60 * clamp(P(t, T.rewrites - .1, .3)) + scribble });
      }
      if (t > SC.as.start && t < SC.ld.start + .35) {
        const a = walk(t, SC.as.start + .05, .95, 1380, 790), z = walk(t, SC.ld.start - .25, .6, 790, 1380), n = t < SC.ld.start - .25 ? a : z;
        const slam = 95 * bump(t, T.stamps - .08, .55) + 80 * bump(t, T.builds - .08, .5);
        p += person('as', n.x, FL, { mv: n.mv, look: -6, held: stamp, arm: slam });
      }
      if (t > SC.ld.start && t < SC.recap.start + .1) {
        const a = walk(t, SC.ld.start + .05, .95, 1380, 790), n = a;
        const lift = 65 * bump(t, T.plugs - .05, .7) + 75 * bump(t, T.out6 - .05, .7);
        p += person('ld', n.x, FL, { mv: n.mv, look: -6, held: t < T.lib - .1 ? crate : '', arm: lift });
      }
    }
    Q('#kitSvg').innerHTML = r + `<g clip-path="url(#room)">${b}${p}</g>`
      + box(3, 3, 1234, 554, 30, 'none', `stroke="${lit > .5 ? '#22D3EE' : '#4B3F68'}" stroke-opacity="${lit > .5 ? .72 : 1}" stroke-width="5"`);
  }

  // ── world: headlines, kitchen, 3D build board ──
  const IDS = ['recipe', 'cpp', 'cc1', 'as', 'ld', 'recap'], heads = QA('#sc-world .hd');
  const E = Object.fromEntries(['kit', 'low', 'disk', 'card', 'brd', 'rig', 'bCpp', 'bCc1', 'bAs', 'bLd', 'lineCount', 'hole', 'hLbl', 'pLib', 'pStart', 'readyB'].map(i => [i, Q('#' + i)]));

  F.world = t => {
    heads.forEach((h, i) => {
      const s = SC[IDS[i]], on = t >= s.start && t < s.end; h.style.display = on ? 'block' : 'none'; if (!on) return;
      const a = i ? P(t, s.start, .4) : 1, z = i < 5 ? P(t, s.end - .18, .18) : 0;
      h.style.transform = `translateX(${(a < 1 ? 210 * Math.pow(1 - a, 3) : -210 * z * z * z).toFixed(1)}px)`;
      h.style.opacity = Math.min(i ? .25 + .75 * P(t, s.start, .16) : 1, 1 - .75 * z * z).toFixed(3);
    });

    const rec = t >= SC.recap.start, [ks, bs] = keys(t, STAR, .4);
    E.kit.style.opacity = ks.toFixed(3); E.kit.style.transform = `scale(${lerp(.97, 1.01, (ks - .42) / .58).toFixed(4)})`;
    E.low.style.opacity = bs.toFixed(3); E.low.style.transform = `scale(${lerp(.97, 1, (bs - .42) / .58).toFixed(4)})`;
    kitchen(t);

    // hello.c waits on disk during recipe, shrinks away when board opens
    const dOut = P(t, T.copies - .05, .38);
    E.disk.style.transform = `translate(230px,${(1110 + 180 * dOut).toFixed(1)}px) scale(${lerp(1.16, .6, dOut).toFixed(4)})`;
    E.disk.style.opacity = (1 - dOut).toFixed(3);

    // 3D board unfolds cleanly when cpp copies headers
    const open = io(P(t, T.copies - .1, .75));
    E.rig.style.opacity = clamp(open * 1.7).toFixed(3);
    E.rig.style.transform = `translateY(${(-55 * (1 - open)).toFixed(1)}px) rotateX(${lerp(68, 12, open).toFixed(2)}deg) rotateZ(-1.2deg) scale(${lerp(.58, .975, open).toFixed(4)})`;

    // 4 blocks pop in on their spoken trigger
    const off = rec ? P(t, T.how - .1, .35) : 0;
    const on = i => lerp(lerp(1, .32, off), 1, rec ? P(t, T.r[i] - .1, .32) : 0);
    const pops = [T.copies + .05, T.rewrites + .05, T.raw + .05, T.plugs + .05];
    const blocks = [['bCpp', 0, C.cpp], ['bCc1', 1, C.cc1], ['bAs', 2, C.as], ['bLd', 3, C.ld]];
    blocks.forEach(([id, i, c]) => {
      const k = P(t, pops[i], .34);
      const focusGlow = rec ? (t > T.r[i] - .05 && (i === 3 || t < T.r[i + 1] - .05))
        : (t > pops[i] && t < (pops[i + 1] ?? 99));
      E[id].style.opacity = (clamp(k * 3) * on(i)).toFixed(3);
      E[id].style.transform = `translate3d(0,0,${(120 * (1 - k * k)).toFixed(1)}px) scale(${(1 + .035 * bump(t, pops[i] + .1, .45)).toFixed(3)})`;
      E[id].querySelector('.top').style.boxShadow = focusGlow
        ? `0 0 0 4px ${c}88, 0 0 36px ${c}66, inset 0 1px 0 rgba(255,255,255,.35)` : '';
      ring(mid(E[id]).x, mid(E[id]).y, (t - pops[i] - .18) / .52, c, 95);
    });

    // Live line counter 7 -> 845 inside hello.i (starts on "seven", lands on "845")
    const cnt = Math.round(lerp(7, 845, io(P(t, T.seven - .05, Math.max(.4, T.eight - T.seven + .15)))));
    E.lineCount.textContent = t < T.seven - .1 ? '7 lines' : `7 → ${cnt} lines`;

    // Blank hole in hello.o pulses red, turns lime checkmark after linker snaps library
    const linked = t > T.lib + .25;
    const hPulse = bump(t, T.blank - .05, .5) + bump(t, T.pf - .05, .55);
    E.hole.textContent = linked ? '✓ linked' : '?? ?? ?? ??';
    E.hole.style.borderStyle = linked ? 'solid' : 'dashed';
    E.hole.style.borderColor = E.hole.style.color = linked ? '#BEF264' : C.red;
    E.hole.style.background = linked ? 'rgba(163,230,53,.24)' : `rgba(251,113,133,${(.14 + .32 * hPulse).toFixed(3)})`;
    E.hole.style.transform = `scale(${(1 + .14 * hPulse).toFixed(3)})`;
    E.hLbl.style.opacity = linked ? '0' : '1';
    if (!linked) ring(mid(E.hole).x, mid(E.hole).y, (t - T.pf) / .55, C.red, 85);

    // Linker pills + Part 2 badge
    const pLibK = back(P(t, T.lib - .05, .36)), pStK = back(P(t, T.start - .05, .36)), rdyK = back(P(t, T.ready - .12, .38));
    E.pLib.style.opacity = clamp(pLibK * 2).toFixed(3); E.pLib.style.transform = `scale(${clamp(pLibK, .5, 1.2).toFixed(3)})`;
    E.pStart.style.opacity = clamp(pStK * 2).toFixed(3); E.pStart.style.transform = `scale(${clamp(pStK, .5, 1.2).toFixed(3)})`;
    E.readyB.style.opacity = clamp(rdyK * 2).toFixed(3); E.readyB.style.transform = `scale(${clamp(rdyK, .5, 1.2).toFixed(3)})`;

    // Flying handoffs between kitchen and board
    send(t, T.copies - .25, .48, 'stdio.h', { x: KX(760), y: KY(350) }, mid(E.bCpp), C.cpp);
    send(t, T.rewrites - .2, .48, 'hello.s', mid(E.bCpp), mid(E.bCc1), C.cc1, -24);
    send(t, T.raw - .2, .48, 'bytes', { x: KX(760), y: KY(350) }, mid(E.bAs), C.as);
    // C library crate swings around right edge of caption (matching Part 2!)
    const u = P(t, T.lib - .2, .52), LD = mid(E.bLd);
    if (u > 0 && u < 1) {
      const e = u * u * (3 - 2 * u), q = (a, c, b) => (1 - e) ** 2 * a + 2 * e * (1 - e) * c + e * e * b;
      fly('C library', q(KX(760), 1190, LD.x), q(KY(410), 790, LD.y), C.as, 1 - P(u, .8, .2), lerp(.65, 1.0, e), 'crate');
    }
    // Clean gap-routed connectors (never cross over card text!)
    const drawDot = (x, y, c, o) => { if (o > 0) art += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${c}" opacity="${clamp(o).toFixed(3)}"/>`; };
    const r1 = mid(E.bCpp), r2 = mid(E.bCc1), r3 = mid(E.bAs), r4 = mid(E.bLd);
    const k12 = io(P(t, T.rewrites + .1, .35));
    if (k12 > 0) {
      const d12 = `M${r1.r - 4} ${r1.y}L${r2.l + 4} ${r2.y}`;
      path(d12, C.cc1, .45 * bs, 14, k12); path(d12, '#FEF08A', .95 * bs, 5, k12);
      if (k12 > .85) drawDot(r2.l + 2, r2.y, '#FEF08A', bs);
    }
    const k23 = io(P(t, T.raw + .1, .42));
    if (k23 > 0) {
      // S-channel straight down the gap between rows (y = mid between r2.b and r3.t)
      const gy = (r2.b + r3.t) / 2;
      const sx = r2.x - 95, ex = r3.x + 95;
      const d23 = `M${sx} ${r2.b - 2}L${sx} ${gy}L${ex} ${gy}L${ex} ${r3.t + 2}`;
      path(d23, C.as, .45 * bs, 14, k23); path(d23, '#F5D0FE', .95 * bs, 5, k23);
      if (k23 > .85) drawDot(ex, r3.t + 2, '#F5D0FE', bs);
    }
    const k34 = io(P(t, T.lib + .05, .35));
    if (k34 > 0) {
      const d34 = `M${r3.r - 4} ${r3.y}L${r4.l + 4} ${r4.y}`;
      path(d34, C.ld, .45 * bs, 14, k34); path(d34, '#D9F99D', .95 * bs, 5, k34);
      if (k34 > .85) drawDot(r4.l + 2, r4.y, '#D9F99D', bs);
    }
  };

  // ── end card ──
  F.end = t => {
    const a = back(P(t, T.com - .25, .4)), b = back(P(t, T.fol - .2, .4));
    Q('#endSvg').innerHTML = person('ld', 540, 930, { s: 1.3, arm: 105 * io(P(t, T.com - .2, .4)) });
    Q('#cta').style.cssText = `opacity:${clamp(a * 1.5).toFixed(3)};transform:scale(${(.8 + .2 * a).toFixed(4)})`;
    Q('#follow').style.cssText = `opacity:${clamp(b * 1.5).toFixed(3)};transform:translateY(${(40 * (1 - b)).toFixed(1)}px)`;
    Q('#sheen').style.left = `${(-200 + 1300 * io(P(t, T.sheet - .1, 1.1))).toFixed(0)}px`;
  };

  // ── captions: one phrase, one line ──
  const PAGES = TL.lines.flatMap(l => {
    const len = p => p.reduce((a, k) => a + k.text.length + 1, -1), pg = [[]];
    l.tokens.forEach((k, i) => {
      pg.at(-1).push(k);
      if (i < l.tokens.length - 1 && /[.?:,]$/.test(k.text) && pg.at(-1).length > 1) pg.push([]);
    });
    const halve = p => {
      if (len(p) <= 29) return [p];
      let c = 1;
      for (let i = 1; i < p.length; i++) if (Math.abs(len(p.slice(0, i)) - len(p.slice(i))) <= Math.abs(len(p.slice(0, c)) - len(p.slice(c)))) c = i;
      return [...halve(p.slice(0, c)), ...halve(p.slice(c))];
    };
    return pg.flatMap(halve);
  });
  function caption(t, top, since) {
    const pg = PAGES.filter(p => t >= p[0].start - .06).pop() || PAGES[0];
    const cur = pg.filter(k => t >= k.start).length - 1;
    Q('#captions').style.top = `${top}px`;
    Q('#captions').className = t >= SC.as.start && t < SC.ld.start ? 'calm' : '';
    Q('#captions').innerHTML = pg !== PAGES[0] && pg[0].start < since ? '' : pg.map((k, i) =>
      `<span class="tok${i === cur ? ' active' : i < cur ? ' past' : ''}${/hello\.|stdio\.|a\.out|_start|printf/.test(k.text) ? ' mono' : ''}">${k.text}</span>`).join('');
  }

  const G = [['hook', 0, SC.hook.end, 1290], ['world', SC.recipe.start, SC.recap.end, 820], ['end', SC.end.start, TL.duration + 1, 1370]];
  window.renderAt = t => {
    t = clamp(t, 0, TL.duration); used = 0; art = '';
    const gi = G.findLastIndex(x => t >= x[1]), [id, s, e, top] = G[gi];
    const kin = gi ? P(t, s, .42) : 1, kout = gi < 2 ? P(t, e - .2, .2) : 0;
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
    window.renderAt(T.ready + .6);
    for (const q of ['#hud', '#rail', '#captions', '#scanlines', '#kit']) Q(q).style.display = 'none';
    heads.forEach(h => { h.style.display = 'none'; });
    pool.fly.forEach(p => { p.style.display = 'none'; });
    E.low.style.opacity = 1; E.low.style.transform = 'none';
    Q('#cover').style.display = 'block';
    Q('#cvSvg').innerHTML = cpuMascot(540, 930, { s: 1.05, tag: '' });
  };

  window.renderAt(0); window.__ready = true;
})();
