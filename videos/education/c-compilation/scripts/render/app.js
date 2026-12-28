/* How C Becomes Bytes — deterministic 3D + viral-motion Reel engine.
   window.renderAt(t) paints the exact frame for time t (seconds). No CSS animations,
   no timers, no randomness at render time. window.renderCover() paints the cover. */
(function () {
  'use strict';
  const TL = window.TIMELINE;
  if (!TL) { document.body.innerHTML = '<pre style="color:#fff;font:30px monospace;padding:40px">timeline.js missing — run build_video.py --tts-only</pre>'; return; }

  // ───────── math helpers ─────────
  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); };
  const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
  const easeIn = k => Math.pow(clamp(k), 3);
  const easeInOut = k => { k = clamp(k); return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const easeOutBack = k => { k = clamp(k); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); };
  const prog = (t, s, d) => clamp((t - s) / d);
  function keyframes(t, ts, vs, ease = true) {
    if (t <= ts[0]) return vs[0];
    for (let i = 0; i < ts.length - 1; i++) {
      if (t <= ts[i + 1]) {
        let k = (t - ts[i]) / Math.max(1e-6, ts[i + 1] - ts[i]);
        if (ease) k = easeInOut(k);
        return lerp(vs[i], vs[i + 1], k);
      }
    }
    return vs[vs.length - 1];
  }
  const Q = (s, el = document) => el.querySelector(s);
  const QA = (s, el = document) => Array.prototype.slice.call(el.querySelectorAll(s));

  const SC = {}; TL.scenes.forEach(s => { SC[s.id] = s; });
  const LN = {}; TL.lines.forEach(l => { LN[l.id] = l; });
  // t0 of the first word in line `lid` whose cleaned text matches `word` (absolute seconds)
  function wtWord(lid, word, occ = 0) {
    const norm = x => x.toLowerCase().replace(/[^a-z0-9]/g, '');
    const target = norm(word), ws = LN[lid].words;
    let n = 0;
    for (let i = 0; i < ws.length; i++) {
      if (norm(ws[i].text) === target) { if (n === occ) return ws[i].t0; n++; }
    }
    return ws[Math.min(ws.length - 1, occ)].t0;
  }
  // absolute start of a caption token by its DISPLAY text (e.g. "hello.s", "a.out", "ELF").
  // Use this whenever the on-screen token was spoken as several words ("hello dot S", "E L F").
  function wtTok(lid, disp) {
    const t = LN[lid].tokens.find(tk => tk.text === disp);
    return t ? t.start + 0.03 : LN[lid].words[0].t0;
  }

  // ───────── 3D chip factory ─────────
  function chipHTML(S) {
    const R = Math.round(S * 0.72);
    const pkgInset = Math.round(R * 0.19);
    const pkgSize = R - pkgInset * 2;
    const dieInset = Math.round(R * 0.305);
    const dieSize = R - dieInset * 2;
    let layers = '';
    for (let i = 5; i >= 1; i--) {
      layers += `<div class="board-layer" style="transform:translateZ(${-i * 3}px);background:#0e0919;border-color:rgba(232,121,249,${(0.24 - i * 0.025).toFixed(2)})"></div>`;
    }
    let pkg = '';
    for (let i = 0; i < 6; i++) {
      pkg += `<div class="pkg-layer" style="left:${pkgInset}px;top:${pkgInset}px;width:${pkgSize}px;height:${pkgSize}px;transform:translateZ(${9 + i * 3}px)"></div>`;
    }
    const pinH = Math.max(6, Math.round(R * 0.021));
    const pinX = Math.round(pkgInset + pkgSize * 0.09);
    const pinW = Math.round(pkgSize * 0.82);
    const pinY = Math.round(pkgInset + pkgSize * 0.09);
    const pins = `
      <div class="chip-pins pins-t" style="left:${pinX}px;top:${pkgInset - pinH - 3}px;width:${pinW}px;height:${pinH}px"></div>
      <div class="chip-pins pins-b" style="left:${pinX}px;top:${pkgInset + pkgSize + 3}px;width:${pinW}px;height:${pinH}px"></div>
      <div class="chip-pins pins-l vert" style="left:${pkgInset - pinH - 3}px;top:${pinY}px;width:${pinH}px;height:${pinW}px"></div>
      <div class="chip-pins pins-r vert" style="left:${pkgInset + pkgSize + 3}px;top:${pinY}px;width:${pinH}px;height:${pinW}px"></div>`;
    const traces = [
      [0.04, 0.30, 0.28, 'h'], [0.68, 0.20, 0.26, 'h'], [0.05, 0.80, 0.22, 'h'], [0.72, 0.76, 0.22, 'h'],
      [0.19, 0.05, 0.26, 'v'], [0.80, 0.64, 0.26, 'v'], [0.10, 0.52, 0.22, 'v']
    ].map(([x, y, len, dir]) => dir === 'h'
      ? `<div class="trace" style="left:${Math.round(R * x)}px;top:${Math.round(R * y)}px;width:${Math.round(R * len)}px"></div>`
      : `<div class="trace v" style="left:${Math.round(R * x)}px;top:${Math.round(R * y)}px;height:${Math.round(R * len)}px"></div>`).join('');
    const smds = [[0.10, 0.16], [0.80, 0.50], [0.16, 0.68], [0.86, 0.90], [0.42, 0.93]].map(([x, y], i) =>
      `<div class="smd" style="left:${Math.round(R * x)}px;top:${Math.round(R * y)}px;width:${Math.round(R * 0.085)}px;height:${Math.round(R * 0.035)}px;transform:translateZ(2px) rotate(${i % 2 ? 90 : 0}deg)"></div>`).join('');
    const vias = [[0.36, 0.16], [0.63, 0.66], [0.90, 0.30], [0.08, 0.50]].map(([x, y]) =>
      `<div class="via" style="left:${Math.round(R * x)}px;top:${Math.round(R * y)}px;width:${Math.round(R * 0.03)}px;height:${Math.round(R * 0.03)}px;transform:translateZ(1.5px)"></div>`).join('');
    return `<div class="chip-scene">
      <div class="chip-rig">
        <div class="chip-halo"></div>
        ${layers}
        <div class="board-layer b0"></div>
        ${traces}${smds}${vias}${pins}${pkg}
        <div class="pkg-top" style="left:${pkgInset}px;top:${pkgInset}px;width:${pkgSize}px;height:${pkgSize}px;transform:translateZ(28px)"></div>
        <div class="chip-die" style="left:${dieInset}px;top:${dieInset}px;width:${dieSize}px;height:${dieSize}px;transform:translateZ(32px)">
          <div class="die-grid"></div>
          <div class="die-cores"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="die-scan"></div>
        </div>
      </div>
    </div>`;
  }
  function initChip(mount, size) {
    mount.innerHTML = chipHTML(size);
    const chip = { mount, scene: Q('.chip-scene', mount), cores: QA('.die-cores i', mount) };
    mount._chip = chip;
    return chip;
  }
  function setChip(chip, o, T) {
    const c = chip.scene;
    c.style.setProperty('--rz', (o.rz === undefined ? -38 : o.rz).toFixed(2) + 'deg');
    c.style.setProperty('--rx', (o.rx === undefined ? 56 : o.rx).toFixed(2) + 'deg');
    c.style.setProperty('--glow', (o.glow === undefined ? 0.55 : o.glow).toFixed(3));
    const scan = o.scan === undefined ? 0.3 : o.scan;
    c.style.setProperty('--scanX', (scan * 380 - 80).toFixed(1) + '%');
    const pulse = o.pulse === undefined ? 0.3 : o.pulse;
    const ph = o.phase === undefined ? T * 2.4 : o.phase;
    for (let i = 0; i < chip.cores.length; i++) {
      chip.cores[i].style.opacity = (0.2 + 0.8 * pulse * (0.33 + 0.67 * Math.abs(Math.sin(ph + i * 1.9)))).toFixed(2);
    }
  }

  function makeSparks(container, n, r0base) {
    const arr = [];
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div'); el.className = 'spark'; container.appendChild(el);
      arr.push({ el, ang: (i / n) * Math.PI * 2 + (i % 3) * 0.34, r0: r0base + (i % 4) * 16 });
    }
    return arr;
  }

  // ───────── global elements ─────────
  const cover = Q('#cover'), hud = Q('#hud');
  const flashEl = Q('#flash'), beatGlow = Q('#beatGlow'), scanEl = Q('#scanlines');
  const capWrap = Q('#capWrap'), capEl = Q('#captions');

  const SU = [];

  // ═══════════════ SCENE 1 · HOOK ═══════════════
  (function () {
    const el = Q('#sc-hook');
    const chip = initChip(Q('#hookChip'), 440);
    const S = SC.hook;
    const H = {
      words: QA('#hookTitle .tw'), never: Q('#hookTitle .hl'), slabWrap: Q('#hookSlabWrap'),
      x: Q('#hookX'), tagA: Q('#hookTagA'), tagB: Q('#hookTagB'), cmd: Q('#hookCmd'), caret: Q('#hookCaret'),
      res: Q('#hookRes'), gbars: QA('#hookGlitch .gbar'), term: Q('#hookTerm'),
      sparks: makeSparks(Q('#hookSparks'), 14, 224)
    };
    const xT = wtWord('L1', 'numbers') - S.start + 0.18;
    const cmdText = 'gcc hello.c';
    const typeStart = LN.L2.start - S.start + 0.20;

    function update(t) {
      const T = t - S.start;
      const punch = 1 + 0.06 * (1 - easeOut(prog(T, 0, 0.22)));
      el.style.transform = `scale(${punch.toFixed(4)})`;
      for (let i = 0; i < H.words.length; i++) {
        const w = H.words[i];
        w.style.opacity = '1';
        w.style.transform = 'none';
      }
      const gk = (T > 0.08 && T < 0.85) ? (1 - prog(T, 0.35, 0.50)) : 0;
      H.gbars.forEach((g, i) => {
        const flick = Math.sin(T * 41 + i * 2.1) > 0.1 ? 1 : 0;
        g.style.opacity = (0.8 * gk * flick).toFixed(2);
        g.style.transform = `translateX(${(Math.sin(T * 27 + i * 1.7) * 42).toFixed(1)}px) translateY(${(Math.sin(T * 19 + i) * 5).toFixed(1)}px)`;
      });
      const nv = T > (wtWord('L1', 'never') - S.start - 0.15) ? 1 : 0;
      H.never.style.textShadow = nv ? `0 0 ${(20 + 10 * Math.sin(T * 5)).toFixed(1)}px rgba(232,121,249,.8), 0 0 54px rgba(232,121,249,.4)` : 'none';

      H.slabWrap.style.opacity = '1';
      H.slabWrap.style.transform = `rotateY(${(24 + 2 * Math.sin(T * 1.2)).toFixed(2)}deg) rotateX(${(6 + 2 * Math.sin(T * 0.9)).toFixed(2)}deg) rotateZ(-2deg) translateY(${(Math.sin(T * 0.8) * 6).toFixed(2)}px)`;

      const kx = easeOutBack(prog(T, xT, 0.36));
      H.x.style.opacity = clamp(kx * 1.4).toFixed(2);
      H.x.style.transform = `scale(${kx.toFixed(3)}) rotate(${((1 - clamp(kx)) * 90).toFixed(1)}deg)`;
      const xPulse = clamp(prog(T, xT, 0.3));

      setChip(chip, {
        rz: -38 + 9 * Math.sin(T * 0.85),
        rx: 56 + 2.2 * Math.sin(T * 0.6),
        glow: 0.45 + 0.15 * Math.sin(T * 2.3) + 0.16 * xPulse,
        pulse: 0.22 + 0.38 * xPulse * (0.6 + 0.4 * Math.sin(T * 7)),
        scan: (T * 0.42) % 1, phase: T * 2.6
      }, T);

      H.tagA.style.opacity = '1'; H.tagA.style.transform = 'none';
      H.tagB.style.opacity = '1'; H.tagB.style.transform = 'none';

      for (let i = 0; i < H.sparks.length; i++) {
        const s = H.sparks[i];
        const a = s.ang + T * 0.42;
        const r = s.r0 + 10 * Math.sin(T * 1.4 + i);
        const x = 758 + Math.cos(a) * r, y = 818 + Math.sin(a) * r * 0.86;
        s.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(0.65 + 0.55 * Math.abs(Math.sin(T * 2 + i))).toFixed(2)})`;
        s.el.style.opacity = clamp(0.16 + 0.42 * Math.max(0, Math.sin(T * 2.2 + i * 1.3)) + 0.3 * xPulse).toFixed(2);
      }

      H.term.style.opacity = '1';
      H.term.style.transform = 'none';
      const nType = Math.floor(clamp((T - typeStart) / 0.78) * cmdText.length + 0.0001);
      H.cmd.textContent = cmdText.slice(0, nType);
      const kRes = easeOut(prog(T, typeStart + 0.86, 0.35));
      H.res.style.opacity = kRes.toFixed(2);
      H.res.style.transform = `translateX(${((1 - kRes) * 14).toFixed(1)}px)`;
      H.caret.style.opacity = (T < typeStart + 0.95 ? 1 : (Math.sin(T * 9) > 0 ? 1 : 0)).toFixed(2);
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 2 · PIPELINE ═══════════════
  (function () {
    const el = Q('#sc-pipeline');
    const S = SC.pipeline;
    const rows = QA('.pl-row', el), tools = QA('.pl-tool', el), packet = Q('#plPacket');
    const cols = ['#CBD5E1', '#22D3EE', '#FBBF24', '#E879F9', '#A3E635'];
    const w = ['preprocessor', 'compiler', 'assembler', 'linker'].map(x => wtWord('L3', x) - S.start);
    const arr = [0.55, w[0] + 0.22, w[1] + 0.22, w[2] + 0.22, w[3] + 0.22];
    const kft = [w[0] - 0.75, w[0], w[1], w[2], w[3], w[3] + 0.55];
    const kfv = [48, 188, 328, 468, 608, 608];

    function update(t) {
      const T = t - S.start;
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const k = easeOut(prog(T, 0.16 + i * 0.11, 0.5));
        const lit = T >= arr[i];
        const pulse = lit ? 0.5 + 0.5 * Math.sin(T * 4 + i) : 0;
        row.style.opacity = k.toFixed(3);
        row.style.transform = `translate3d(${((1 - k) * 74).toFixed(1)}px,0,0) rotateY(${lerp(20, -9, k).toFixed(2)}deg) rotateX(3deg) scale(${(0.95 + 0.05 * k).toFixed(3)})`;
        row.style.boxShadow = lit
          ? `0 18px 36px rgba(0,0,0,.38), 0 0 0 1.5px ${cols[i]}88, 0 0 ${(26 + 14 * pulse).toFixed(0)}px ${cols[i]}44`
          : '0 18px 36px rgba(0,0,0,.38)';
        row.style.filter = lit ? `brightness(${(1.07 + 0.06 * pulse).toFixed(2)})` : 'brightness(1)';
      }
      for (let i = 0; i < tools.length; i++) {
        const k = easeOut(prog(T, 0.42 + i * 0.13, 0.42));
        const lit = T >= w[i] - 0.06;
        tools[i].style.opacity = k.toFixed(2);
        tools[i].style.transform = `translateX(${((1 - k) * 36).toFixed(1)}px) translateY(${((1 - k) * 14).toFixed(1)}px)`;
        tools[i].classList.toggle('lit', lit);
      }
      const py = keyframes(T, kft, kfv, true);
      packet.style.opacity = easeOut(prog(T, w[0] - 0.8, 0.35)).toFixed(2);
      packet.style.transform = `translateY(${(py - 48).toFixed(1)}px) scale(${(1 + 0.12 * Math.sin(T * 9)).toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 3 · PREPROCESS ═══════════════
  (function () {
    const el = Q('#sc-preprocess');
    const S = SC.preprocess;
    const deck = Q('#ppDeck'), face = Q('.pp-face', deck);
    const CHUNK_LINES = [
      '<span class="lm"># 1 "hello.c"</span>',
      '<span class="lm"># 1 "/usr/include/stdio.h"</span> 1 3 4',
      '<span class="lm"># 27 "/usr/include/stdio.h"</span> 3 4',
      'typedef struct _IO_FILE FILE;',
      'extern int printf (const char *__restrict __format, ...);',
      'extern int puts (const char *__s);',
      '<span class="lm"># 1 "/usr/include/x86_64-linux-gnu/bits/types.h"</span> 1 3 4',
      'typedef unsigned char __u_char;',
      'typedef unsigned long int size_t;',
      'extern int printf (const char *__restrict __format, ...);',
      '<span class="lm"># 1 "/usr/include/stdio.h"</span> 3 4',
      '<span class="our"># 4 "hello.c"</span> 2',
      '<span class="our">int main(void)</span>',
      '<span class="our">{</span>',
      '<span class="our">    </span><span class="hit">printf("Hello, World!\\n");</span>',
      '<span class="our">    return 0;</span>',
      '<span class="our">}</span>'
    ];
    const CHUNK_H = 17 * 23;
    const chunkHTML = CHUNK_LINES.map(l => '  ' + l).join('\n') + '\n';
    const scroll = Q('#ppScroll');
    scroll.innerHTML = `<div class="pp-chunk">${chunkHTML}</div><div class="pp-chunk">${chunkHTML}</div>`;
    const sheets = [];
    const sheetCount = 8;
    for (let i = sheetCount; i >= 1; i--) {
      const sh = document.createElement('div');
      sh.className = 'pp-sheet';
      sh.style.transform = `translateZ(${i * 6}px)`;
      deck.insertBefore(sh, face);
      sheets.push({ el: sh, i });
    }
    face.style.transform = 'translateZ(56px)';

    const P = {
      srcWrap: Q('#ppSrcWrap'), note: Q('#ppNote'), count: Q('#ppCount'),
      flys: [0, 1, 2, 3].map(i => Q('#ppFly' + i)),
      pills: [0, 1, 2].map(i => Q('#ppPill' + i))
    };
    const flyT0 = wtTok('L4', '#include') - S.start - 0.20;
    const pillT = flyT0 + 0.30;

    function update(t) {
      const T = t - S.start;
      const kIn = easeOut(prog(T, 0.12, 0.6));
      P.srcWrap.style.opacity = kIn.toFixed(2);
      P.srcWrap.style.transform = `rotateY(${lerp(34, 18, kIn).toFixed(2)}deg) rotateX(4deg) translateX(${((1 - kIn) * -60).toFixed(1)}px)`;
      const kn = easeOut(prog(T, 0.5, 0.4));
      P.note.style.opacity = kn.toFixed(2); P.note.style.transform = `translateY(${((1 - kn) * 14).toFixed(1)}px)`;

      for (let j = 0; j < 4; j++) {
        const f = P.flys[j];
        const st = flyT0 + j * 0.21;
        const u = prog(T, st, 0.58);
        if (u <= 0 || u >= 1) { f.style.opacity = 0; continue; }
        const e = easeInOut(u);
        const x0 = 250 + j * 34, y0 = 610 + j * 26, x1 = 668, y1 = 770;
        const x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(Math.PI * e) * 60;
        f.style.opacity = (Math.sin(Math.PI * u) * 0.95).toFixed(2);
        f.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${lerp(-7, 5, e).toFixed(1)}deg) scale(${lerp(0.86, 1.04, e).toFixed(3)})`;
      }

      const kD = easeOut(prog(T, 0.92, 0.78));
      deck.style.opacity = kD.toFixed(2);
      deck.style.transform = `rotateY(${lerp(-46, -15, kD).toFixed(2)}deg) rotateX(${lerp(13, 7, kD).toFixed(2)}deg) translateX(${((1 - kD) * 60).toFixed(1)}px) translateY(${(Math.sin(T * 0.7) * 4).toFixed(2)}px) scale(${(0.93 + 0.07 * kD).toFixed(3)})`;
      sheets.forEach((sh) => {
        sh.el.style.transform = `translateZ(${(sh.i * 6 + 2.2 * Math.sin(T * 2.1 + sh.i * 0.6)).toFixed(2)}px)`;
        sh.el.style.opacity = kD.toFixed(2);
      });

      const cnt = Math.round(lerp(5, 812, easeOut(prog(T, 1.05, 2.35))));
      if (P.count.textContent !== String(cnt)) P.count.textContent = String(cnt);
      scroll.style.transform = `translateY(${(-((T * 24) % CHUNK_H)).toFixed(2)}px)`;

      for (let i = 0; i < P.pills.length; i++) {
        const k = easeOutBack(prog(T, pillT + i * 0.58, 0.42));
        P.pills[i].style.opacity = clamp(k * 1.4).toFixed(2);
        P.pills[i].style.transform = `translateY(${((1 - clamp(k)) * 18).toFixed(1)}px) scale(${(0.92 + 0.08 * clamp(k)).toFixed(3)})`;
      }
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 4 · COMPILE ═══════════════
  (function () {
    const el = Q('#sc-compile');
    const S = SC.compile;
    const C = {
      inWrap: Q('#cpInWrap'), arrow: Q('#cpArrow'), out: Q('#cpOut'),
      lines: QA('.asm .ln', el), putsLine: Q('#cpPutsLine'), note: Q('#cpNote')
    };
    const wS = wtTok('L5', 'hello.s') - S.start - 0.02;

    function update(t) {
      const T = t - S.start;
      const kIn = easeOut(prog(T, 0.1, 0.55));
      C.inWrap.style.opacity = kIn.toFixed(2);
      C.inWrap.style.transform = `rotateY(${lerp(36, 20, kIn).toFixed(2)}deg) rotateX(4deg) translateX(${((1 - kIn) * -50).toFixed(1)}px) translateY(${(Math.sin(T * 0.9) * 4).toFixed(2)}px)`;

      const kA = easeOutBack(prog(T, 0.42, 0.45));
      C.arrow.style.opacity = clamp(kA * 1.3).toFixed(2);
      C.arrow.style.transform = `translateX(${((1 - clamp(kA)) * -18).toFixed(1)}px) scale(${(0.85 + 0.15 * clamp(kA)).toFixed(3)})`;

      const kO = easeOut(prog(T, 0.55, 0.75));
      C.out.style.opacity = clamp(kO * 1.25).toFixed(2);
      C.out.style.transform = `rotateY(${lerp(-46, -13, kO).toFixed(2)}deg) rotateX(${lerp(11, 5, kO).toFixed(2)}deg) translateX(${((1 - kO) * 42).toFixed(1)}px) translateY(${(Math.sin(T * 0.8 + 1) * 4).toFixed(2)}px)`;

      for (let i = 0; i < C.lines.length; i++) {
        const k = easeOut(prog(T, 0.82 + i * 0.135, 0.34));
        C.lines[i].style.opacity = k.toFixed(2);
        C.lines[i].style.transform = `translateX(${((1 - k) * -18).toFixed(1)}px)`;
      }
      const hk = prog(T, wS, 0.3);
      const hp = 0.5 + 0.5 * Math.sin(T * 7);
      C.putsLine.style.background = hk > 0 ? `rgba(251,191,36,${(0.10 + 0.09 * hp).toFixed(3)})` : 'transparent';
      C.putsLine.style.boxShadow = hk > 0 ? `inset 4px 0 0 rgba(251,191,36,.95), 0 0 ${(18 + 8 * hp).toFixed(0)}px rgba(251,191,36,.25)` : 'none';

      const kN = easeOutBack(prog(T, wS, 0.48));
      C.note.style.opacity = clamp(kN * 1.3).toFixed(2);
      C.note.style.transform = `translateY(${((1 - clamp(kN)) * 22).toFixed(1)}px)`;
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 5 · ASSEMBLE ═══════════════
  (function () {
    const el = Q('#sc-assemble');
    const S = SC.assemble;
    const A = {
      panel: Q('#asPanel'), rows: QA('.as-row', el), chips: QA('.as-chip', el),
      relocs: [Q('#asReloc0'), Q('#asReloc1')]
    };
    A.rows.forEach(r => { r.style.transformOrigin = '50% 0%'; });
    const relocT = wtWord('L6', 'unresolved') - S.start - 0.08;

    function update(t) {
      const T = t - S.start;
      const kP = easeOut(prog(T, 0.1, 0.62));
      A.panel.style.opacity = kP.toFixed(3);
      A.panel.style.transform = `rotateY(${lerp(-22, -8, kP).toFixed(2)}deg) rotateX(${lerp(10, 5, kP).toFixed(2)}deg) translateY(${((1 - kP) * 28).toFixed(1)}px) scale(${(0.96 + 0.04 * kP).toFixed(3)})`;

      for (let i = 0; i < A.rows.length; i++) {
        const k = easeOut(prog(T, 0.5 + i * 0.17, 0.4));
        A.rows[i].style.opacity = k.toFixed(3);
        A.rows[i].style.transform = `rotateX(${((1 - k) * 80).toFixed(2)}deg) translateZ(${((1 - k) * 22).toFixed(1)}px)`;
      }
      const hot = T >= relocT;
      A.relocs.forEach(r => r.classList.toggle('hot', hot));

      for (let i = 0; i < A.chips.length; i++) {
        const k = easeOutBack(prog(T, 1.55 + i * 0.11, 0.4));
        A.chips[i].style.opacity = clamp(k * 1.4).toFixed(2);
        A.chips[i].style.transform = `translateY(${((1 - clamp(k)) * 16).toFixed(1)}px) scale(${(0.9 + 0.1 * clamp(k)).toFixed(3)})`;
      }
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 6 · LINK ═══════════════
  (function () {
    const el = Q('#sc-link');
    const S = SC.link;
    const L = {
      ins: [Q('#lkIn0'), Q('#lkIn1'), Q('#lkIn2')], links: Q('#lkLinks'), tool: Q('.lk-tool', el),
      out: Q('#lkOut'), rows: [0, 1, 2, 3, 4].map(i => Q('#lkRow' + i))
    };
    const cols = ['#E879F9', '#FBBF24', '#22D3EE'];
    const hotAt = ['linker', 'startup', 'resolves'].map(x => wtWord('L7', x) - S.start);
    const wProd = wtWord('L7', 'writes') - S.start;
    const wOut = wProd - 0.34;
    const wELF = wtTok('L7', 'a.out') - S.start;
    const mergeStart = wProd - 0.42;

    function update(t) {
      const T = t - S.start;
      const m = easeInOut(prog(T, mergeStart, 0.78));
      for (let i = 0; i < 3; i++) {
        const k = easeOut(prog(T, 0.12 + i * 0.12, 0.5));
        const hot = clamp(1 - Math.abs(T - hotAt[i]) / 0.44);
        const cx = i * 327 + 143;
        const dx = (470 - cx) * 0.28 * m, dy = 46 * m;
        const ry = [-12, 0, 12][i] * (1 - 0.5 * m);
        L.ins[i].style.opacity = (k * (1 - m)).toFixed(3);
        L.ins[i].style.transform = `translate(${dx.toFixed(1)}px,${((1 - k) * 26 + dy).toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(4deg) scale(${(1 - 0.16 * m).toFixed(3)})`;
        L.ins[i].style.boxShadow = `0 18px 36px rgba(0,0,0,.42), 0 0 0 ${hot > 0 ? '1.5px' : '0px'} ${cols[i]}aa, 0 0 ${(18 + 26 * hot).toFixed(0)}px ${cols[i]}55`;
      }
      const kL = easeOut(prog(T, 0.5, 0.45));
      L.links.style.opacity = (kL * (1 - 0.5 * m)).toFixed(2);
      const kT = easeOutBack(prog(T, 0.72, 0.45));
      L.tool.style.opacity = clamp(kT * 1.3).toFixed(2);
      L.tool.style.transform = `translateX(-50%) translateY(${((1 - clamp(kT)) * 14).toFixed(1)}px) scale(${(0.9 + 0.1 * clamp(kT)).toFixed(3)})`;

      const kO = easeOut(prog(T, wOut - 0.14, 0.6));
      const kOb = clamp(easeOutBack(prog(T, wOut - 0.14, 0.6)));
      L.out.style.opacity = clamp(kO * 1.5).toFixed(3);
      L.out.style.transform = `rotateY(${lerp(-40, -8, kO).toFixed(2)}deg) rotateX(${lerp(12, 6, kO).toFixed(2)}deg) translateY(${((1 - kO) * 46).toFixed(1)}px) scale(${(0.9 + 0.1 * kOb).toFixed(3)})`;

      for (let i = 0; i < L.rows.length; i++) {
        const st = wProd - 0.42 + i * 0.18;
        const k = easeOut(prog(T, st, 0.30));
        L.rows[i].style.opacity = k.toFixed(2);
        L.rows[i].style.transform = `translateX(${((1 - k) * 14).toFixed(1)}px)`;
        if (i === 4) {
          const p = clamp(easeOut(prog(T, wELF - 0.35, 0.3)) * (0.7 + 0.3 * Math.sin(T * 7)));
          L.rows[4].style.textShadow = `0 0 ${(16 * p).toFixed(1)}px rgba(163,230,53,${(0.6 * p).toFixed(2)})`;
        }
      }
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 7 · LOAD ═══════════════
  (function () {
    const el = Q('#sc-load');
    const S = SC.load;
    const L = {
      pills: [Q('#ldPill0'), Q('#ldPill1'), Q('#ldPill2')],
      stage: Q('.ld-stage', el), rig: Q('#ldRig'),
      blocks: [0, 1, 2, 3, 4, 5, 6].map(i => Q('#mb' + i)),
      path: Q('#ldLinkPath'), aslr: Q('#ldAslr'), entry: Q('#ldEntry'), res: Q('#ldRes'),
      legend: QA('.ld-lg', el)
    };
    const p1 = wtWord('L8', 'kernel') - S.start;    // "kernel"
    const p2 = wtWord('L8', 'dynamic') - S.start;   // "dynamic"
    const p3 = wtWord('L8', 'jumps') - S.start;     // "jumps"
    // [startTime, maxHeightZ] for mb0..mb6
    const rise = [
      [0.22, 30], [p1 + 0.62, 20], [p1 - 0.22, 36], [p2 - 0.15, 46],
      [p1 + 0.24, 22], [p1 + 0.40, 24], [p3 - 0.12, 46]
    ];

    function update(t) {
      const T = t - S.start;
      const active = T < p2 ? 0 : T < p3 ? 1 : 2;
      for (let i = 0; i < 3; i++) {
        L.pills[i].classList.toggle('on', i === active && T > 0.18);
        L.pills[i].classList.toggle('done', i < active);
      }
      const kS = easeOut(prog(T, 0.18, 0.62));
      L.stage.style.opacity = kS.toFixed(3);
      L.rig.style.transform = `rotateX(${(57 + 1.4 * Math.sin(T * 0.8)).toFixed(2)}deg) rotateZ(${(-38 + 3.2 * Math.sin(T * 0.5)).toFixed(2)}deg) scale(${(0.94 + 0.06 * kS).toFixed(3)})`;

      for (let i = 0; i < 7; i++) {
        const b = L.blocks[i];
        const k = easeOut(prog(T, rise[i][0], 0.58));
        const pulse = 0.5 + 0.5 * Math.sin(T * 5 + i * 0.7);
        b.style.opacity = clamp(k * 5).toFixed(3);
        b.style.transform = `translateZ(${(rise[i][1] * k * (1 + 0.05 * pulse)).toFixed(1)}px)`;
        b.style.filter = `brightness(${(0.95 + 0.22 * pulse * k).toFixed(3)})`;
      }
      const lk = clamp(prog(T, p2, 0.5) * (0.55 + 0.45 * Math.sin(T * 6)));
      L.path.style.opacity = (lk * (T < p3 + 0.35 ? 1 : 0.4)).toFixed(2);
      L.path.style.strokeDashoffset = (-(T * 20) % 5.2).toFixed(2);

      const ka = easeOut(prog(T, p1 + 0.42, 0.4));
      L.aslr.style.opacity = ka.toFixed(2);
      L.aslr.style.transform = `translateY(${((1 - ka) * 14).toFixed(1)}px)`;

      const kE = clamp(easeOutBack(prog(T, p3 - 0.08, 0.46)));
      L.entry.style.opacity = clamp(kE * 1.5).toFixed(2);
      L.entry.style.transform = `translateX(-50%) translateY(${((1 - kE) * 18).toFixed(1)}px) scale(${(0.86 + 0.14 * kE).toFixed(3)})`;

      for (let i = 0; i < L.legend.length; i++) {
        const k = easeOut(prog(T, 0.55 + i * 0.12, 0.4));
        L.legend[i].style.opacity = k.toFixed(2);
        L.legend[i].style.transform = `translateY(${((1 - k) * 12).toFixed(1)}px)`;
      }
      const txt = T < p1 - 0.1 ? 'execve → ELF loader' : T < p2 - 0.05 ? 'binfmt_elf · mmap PT_LOAD' : T < p3 - 0.05 ? 'ld.so links libc → _start' : 'entry _start → main → puts';
      if (L.res.textContent !== txt) L.res.textContent = txt;
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 8 · EXECUTE (CPU internals) ═══════════════
  (function () {
    const el = Q('#sc-execute');
    const S = SC.execute;
    const E = {
      board: Q('#exBoard'), fetch: Q('#exFetch'), decode: Q('#exDecode'), exec: Q('#exExec'), regs: Q('#exRegs'),
      cyc: [Q('#cyc0'), Q('#cyc1'), Q('#cyc2')], clk: Q('#exClkWave'), sig: Q('#exSig'),
      pc: Q('#exRip'), mrows: [0, 1, 2, 3].map(i => Q('#exMr' + i)), led: Q('#exFetchLed'),
      ir: Q('#exIr'), fields: Q('#exFields'), dec: Q('#exDec'), decSub: Q('#exDecSub'),
      act: Q('#exAct'), act2: Q('#exAct2'),
      rg: [0, 1, 2, 3, 4, 5].map(i => Q('#exRg' + i)), rgB: [0, 1, 2, 3, 4, 5].map(i => Q('#exRg' + i + ' b')),
      pk: Q('#exPk'), ring: Q('#exRing'),
      wr: Q('#exWr'), out: Q('#exOut'), cur: Q('#exCur'), hex: Q('#exHex'),
      sparks: makeSparks(Q('#exSparks'), 14, 234)
    };
    const MSG = 'Hello, World!';
    const BYTES = ['48', '65', '6c', '6c', '6f', '2c', '20', '57', '6f', '72', '6c', '64', '21', '0a'];
    E.hex.innerHTML = BYTES.map(b => `<span class="hb">${b}</span>`).join('');
    E.hbs = QA('.hb', E.hex);

    const tDec = wtWord('L9', 'decode') - S.start;     // decode step
    const tExe = wtWord('L9', 'execute') - S.start;    // execute step
    const tWrite = wtWord('L9', 'write') - S.start;    // write syscall spoken
    const tCall = tExe + Math.max(0.34, Math.min(0.62, (tWrite - tExe) * 0.42)); // switch to "call puts@plt" inside the natural pause
    const tSys = Math.min(tWrite + 0.10, wtWord('L9', 'syscall') - S.start); // "0f 05" syscall
    const tPrint = wtWord('L9', 'prints') - S.start;   // terminal starts typing
    const tHello = wtWord('L9', 'Hello') - S.start;    // "Hello, World!" spoken
    const tBurst = tHello - 0.30;

    // scan rows (addr, bytes, mnemonic, packet label)
    const ROWS = [
      { addr: '0x1148', bytes: '48 8d 3d ac 0e 00 00', pk: '48 8d 3d', dec: '<span class="op">lea</span>    <span class="rg">rdi</span>, [<span class="rg">rip</span>+<span class="nm">0xeac</span]>' },
      { addr: '0x114f', bytes: 'e8 03 ff ff ff', pk: 'e8 03 ff', dec: '<span class="op">call</span>   <span class="lb">puts@plt</span>' },
      { addr: '0x1154', bytes: '31 c0', pk: '31 c0', dec: '<span class="op">xor</span>    <span class="rg">eax</span>, <span class="rg">eax</span>' },
      { addr: '0x115a', bytes: 'c3', pk: 'c3', dec: '<span class="op">ret</span>' }
    ];

    // per-phase IR content
    const IR = {
      scan: r => `<span class="bf raw">${r.bytes}</span>`,
      lea: '<span class="bf rex">48</span><span class="bf op">8d</span><span class="bf md">3d</span><span class="bf dp">ac 0e 00 00</span>',
      call: '<span class="bf op">e8</span><span class="bf dp">03 ff ff ff</span>',
      sys: '<span class="bf op">0f&nbsp;05</span>'
    };
    const FLD = {
      lea: '<span class="fd rex"><b>48</b>REX.W · 64-bit</span><span class="fd op"><b>8d</b>LEA · load address</span><span class="fd md"><b>3d</b>rdi ← [rip+disp32]</span><span class="fd dp"><b>ac 0e 00 00</b>disp = 0xeac</span>',
      call: '<span class="fd op"><b>e8</b>CALL rel32</span><span class="fd dp"><b>03 ff ff ff</b>−0xfd → puts@plt</span>',
      sys: '<span class="fd op"><b>0f 05</b>SYSCALL · inside libc</span>'
    };
    const ACT = {
      fetch: ['<span class="cy">loop</span> <span class="dim">fetch → decode → execute</span>', 'RIP walks <b>.text</b>, one instruction at a time'],
      decode: ['bytes <span class="cy">→</span> opcode <span class="cy">+</span> operands', '<span class="rg">lea</span> = load address, no jump yet'],
      exec: ['<span class="pk">RDI</span> <span class="dim">←</span> <span class="lm">.LC0</span> <span class="dim">"Hello, World!"</span>', 'ALU adds RIP + 0xeac → address in .rodata'],
      call: ['<span class="pk">call</span> <span class="lm">puts@plt</span>', 'push return address · jump into libc puts'],
      sys: ['<span class="pk">write</span>(<span class="cy">1</span>, buf, <span class="cy">14</span>)', 'RAX=1 RDI=1 RSI=buf RDX=14 → <b>0f 05</b>']
    };
    const DEC = {
      lea: ROWS[0].dec,
      call: ROWS[1].dec,
      sys: '<span class="op">syscall</span> <span class="dim">→ write(1, buf, 14)</span>'
    };

    let lastIRKey = '', lastActKey = '', fieldEls = [];
    let lastPC = '', lastRegs = ['', '', '', '', '', ''], lastHot = [false, false, false, false, false, false];

    function setIf(el, txt) { if (el.textContent !== txt) el.textContent = txt; }

    function update(t) {
      const T = t - S.start;
      const phase = T < tDec ? 'fetch' : T < tExe ? 'decode' : T < tCall ? 'exec' : T < tSys ? 'call' : 'sys';
      const activeStep = T < tDec ? 0 : T < tExe ? 1 : 2;
      for (let i = 0; i < 3; i++) E.cyc[i].classList.toggle('on', i === activeStep);

      // scanning index during fetch
      let si = 0;
      if (phase === 'fetch') {
        if (T < tDec - 0.55) si = Math.max(0, Math.floor((T - 0.15) / 0.72)) % 4;
        else si = 0;
      } else si = phase === 'call' ? 1 : phase === 'sys' ? -1 : 0;
      const memIdx = phase === 'fetch' ? si : phase === 'sys' ? -1 : phase === 'call' ? 1 : 0;

      // module glow
      E.fetch.classList.toggle('on', T < tExe);
      E.decode.classList.toggle('on', T >= tDec && T < tExe);
      E.exec.classList.toggle('on', T >= tExe);
      E.regs.classList.toggle('on', T >= tExe);
      E.fetch.style.setProperty('--hc', '#22D3EE');
      E.decode.style.setProperty('--hc', '#E879F9');
      E.exec.style.setProperty('--hc', '#FBBF24');
      E.regs.style.setProperty('--hc', '#A3E635');

      // 3D board entrance + gentle sway
      const kIn = easeOut(prog(T, 0.08, 0.6));
      E.board.style.opacity = kIn.toFixed(3);
      E.board.style.transform = `translateY(${((1 - kIn) * 26).toFixed(1)}px) rotateX(${lerp(16, 7, kIn).toFixed(2)}deg) rotateY(${(1.4 * Math.sin(T * 0.7)).toFixed(2)}deg)`;

      // memory rows + PC
      for (let i = 0; i < 4; i++) E.mrows[i].classList.toggle('on', i === memIdx);
      const pcTxt = phase === 'fetch' ? ROWS[si].addr : phase === 'call' ? '0x114f' : phase === 'sys' ? 'libc' : '0x1148';
      if (pcTxt !== lastPC) { E.pc.textContent = pcTxt; lastPC = pcTxt; }
      E.led.style.opacity = (phase === 'fetch' ? (0.55 + 0.45 * Math.sin(T * 14)) : 0.25).toFixed(2);

      // instruction register + fields + decoded line
      const irKey = phase === 'fetch' ? 'scan:' + si : phase;
      if (irKey !== lastIRKey) {
        lastIRKey = irKey;
        if (phase === 'fetch') {
          E.ir.innerHTML = IR.scan(ROWS[si]);
          E.fields.innerHTML = '<span class="fd">bytes from <b style="color:#67E8F9">.text</b> → instruction register</span>';
          E.dec.innerHTML = ROWS[si].dec;
          E.decSub.textContent = 'instruction register';
        } else {
          const key = phase === 'decode' || phase === 'exec' ? 'lea' : phase;
          E.ir.innerHTML = IR[key];
          E.fields.innerHTML = FLD[key];
          E.dec.innerHTML = DEC[key];
          E.decSub.textContent = key === 'sys' ? 'inside libc write' : key === 'call' ? 'call puts@plt' : 'split bytes into fields';
        }
        fieldEls = QA('.fd', E.fields);
      }
      // decode stagger: each field lights up one after another
      for (let i = 0; i < fieldEls.length; i++) {
        const f = fieldEls[i];
        if (phase === 'decode') {
          const k = easeOut(prog(T, tDec + 0.03 + i * 0.10, 0.24));
          f.style.opacity = (0.25 + 0.75 * k).toFixed(2);
          f.style.transform = `translateY(${((1 - k) * 6).toFixed(1)}px) scale(${(0.94 + 0.06 * k).toFixed(3)})`;
        } else {
          f.style.opacity = '1'; f.style.transform = 'none';
        }
      }

      // action block
      if (phase !== lastActKey) {
        lastActKey = phase;
        E.act.innerHTML = ACT[phase][0];
        E.act2.innerHTML = ACT[phase][1];
      }
      const actPulse = 0.5 + 0.5 * Math.sin(T * 9);
      E.exec.style.boxShadow = phase === 'exec' || phase === 'call' || phase === 'sys'
        ? `0 12px 26px rgba(0,0,0,.36), 0 0 ${(20 + 14 * actPulse).toFixed(0)}px rgba(251,191,36,${(0.16 + 0.10 * actPulse).toFixed(2)}), inset 0 1px 0 rgba(255,255,255,.08)`
        : '';

      // registers
      let rv, hot;
      if (phase === 'fetch') {
        rv = [ROWS[si].addr, '0x7ffd4a20', '0x0', '0x0', '0x0', '0x0'];
        hot = [true, false, false, false, false, false];
      } else if (phase === 'decode') {
        rv = ['0x1148', '0x7ffd4a20', '0x0', '0x0', '0x0', '0x0'];
        hot = [true, false, false, false, false, false];
      } else if (phase === 'exec') {
        rv = ['0x114f', '0x7ffd4a20', '.LC0 "Hello…"', '0x0', '0x0', '0x0'];
        hot = [true, false, true, false, false, false];
      } else if (phase === 'call') {
        rv = ['libc puts', '0x7ffd4a18', '.LC0 "Hello…"', '.LC0 "Hello…"', '14', '1'];
        hot = [true, false, true, true, false, false];
      } else {
        rv = ['syscall', '0x7ffd4a18', '1 = stdout', '.LC0 "Hello…"', '14 bytes', '1 = write'];
        hot = [true, false, true, true, true, true];
      }
      for (let i = 0; i < 6; i++) {
        if (rv[i] !== lastRegs[i]) { E.rgB[i].textContent = rv[i]; lastRegs[i] = rv[i]; }
        if (hot[i] !== lastHot[i]) { E.rg[i].classList.toggle('hot', hot[i]); lastHot[i] = hot[i]; }
      }

      // clock wave + signal LED
      E.clk.style.strokeDashoffset = (-(T * 70) % 12).toFixed(1);
      const sig = Math.sin(T * 22) > 0 ? '▮▮▮▮' : '▮▮▮▯';
      if (E.sig.textContent !== sig) E.sig.textContent = sig;

      // flying byte packet (fetch → decode)
      let flyU = -1, flyRow = 0;
      if (phase === 'fetch') {
        if (T < tDec - 0.55) {
          const cyc = (T - 0.15) / 0.72;
          if (cyc >= 0) {
            const u = (cyc % 1) / 0.62;
            if (u <= 1) { flyU = u; flyRow = Math.floor(cyc) % 4; }
          }
        } else {
          const u = prog(T, tDec - 0.52, 0.36);
          if (u > 0 && u < 1) { flyU = u; flyRow = 0; }
        }
      }
      if (flyU > 0 && flyU < 1) {
        const e = easeInOut(flyU);
        const x0 = 254, y0 = 148 + flyRow * 84.6, x1 = 330, y1 = 92;
        const x = lerp(x0, x1, e), y = lerp(y0, y1, e) - Math.sin(Math.PI * e) * 16;
        E.pk.textContent = ROWS[flyRow].pk;
        E.pk.style.opacity = (Math.sin(Math.PI * flyU) * 1.5).toFixed(2);
        E.pk.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${(0.86 + 0.18 * e).toFixed(3)}) rotate(${(lerp(-6, 4, e)).toFixed(1)}deg)`;
      } else E.pk.style.opacity = 0;

      // ring pulse on decode start & syscall
      let ring = null;
      if (T >= tDec && T < tDec + 0.46) ring = { u: (T - tDec) / 0.46, x: 455, y: 92, c: '232,121,249' };
      else if (T >= tWrite && T < tWrite + 0.5) ring = { u: (T - tWrite) / 0.5, x: 470, y: 386, c: '251,191,36' };
      if (ring) {
        const sc = 1 + ring.u * 2.6;
        E.ring.style.opacity = ((1 - ring.u) * 0.85).toFixed(2);
        E.ring.style.borderColor = `rgba(${ring.c},0.85)`;
        E.ring.style.transform = `translate(${(ring.x - 32).toFixed(1)}px,${(ring.y - 32).toFixed(1)}px) scale(${sc.toFixed(3)})`;
      } else E.ring.style.opacity = 0;

      // terminal — typing stretches across "prints" → "Hello," so the text lands on the voice
      E.wr.classList.toggle('on', T >= tWrite - 0.26);
      const tType = Math.max(0.55, Math.min(1.35, (tHello - tPrint) * 0.94));
      const n = Math.floor(clamp((T - tPrint) / tType) * MSG.length + 0.0001);
      const shown = MSG.slice(0, n);
      if (E.out.textContent !== shown) E.out.textContent = shown;
      E.cur.style.opacity = (T < tHello + 0.55 && Math.sin(T * 11) > -0.35) ? '1' : '0';
      for (let i = 0; i < E.hbs.length; i++) {
        const k = easeOut(prog(T, tHello - 0.10 + i * 0.04, 0.22));
        E.hbs[i].style.opacity = k.toFixed(2);
        E.hbs[i].style.transform = `translateY(${((1 - k) * 7).toFixed(1)}px)`;
      }

      // sparks around the terminal burst
      const burst = Math.exp(-Math.pow((T - tHello) / 0.34, 2)) + 0.7 * Math.exp(-Math.pow((T - tBurst) / 0.38, 2)) + 0.10 * clamp((T - tExe) / 0.8);
      for (let i = 0; i < E.sparks.length; i++) {
        const s = E.sparks[i];
        const a = s.ang + T * 0.55;
        const r = s.r0 + 36 * clamp(burst) + 8 * Math.sin(T * 1.6 + i);
        const x = 540 + Math.cos(a) * r, y = 1052 + Math.sin(a) * r * 0.74;
        s.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(0.55 + 0.7 * Math.abs(Math.sin(T * 2.4 + i)) * (0.45 + 0.55 * clamp(burst))).toFixed(2)})`;
        s.el.style.opacity = clamp(0.06 + 0.72 * clamp(burst) * (0.45 + 0.55 * Math.abs(Math.sin(T * 3 + i * 1.2)))).toFixed(2);
      }
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ SCENE 9 · END CARD ═══════════════
  (function () {
    const el = Q('#sc-end');
    const S = SC.end;
    const En = {
      myths: QA('.myth', el), badges: [Q('#mythB0'), Q('#mythB1'), Q('#mythB2')],
      tks: [Q('#tk0'), Q('#tk1'), Q('#tk2')], cli: Q('#endCli'), cta: Q('#endCta'), comment: Q('#endComment')
    };
    const s10 = LN.L10.start - S.start;
    const s11 = LN.L11.start - S.start;
    const wHex = wtWord('L10', 'HEX') - S.start;
    const wLin = wtWord('L10', 'Linux') - S.start;
    const bT = [s10 + 0.45, wHex, wHex + 0.55];

    function update(t) {
      const T = t - S.start;
      for (let i = 0; i < 3; i++) {
        const k = easeOut(prog(T, s10 + 0.12 + i * 0.24, 0.45));
        En.myths[i].style.opacity = k.toFixed(3);
        En.myths[i].style.transform = `translateX(${((1 - k) * 42).toFixed(1)}px)`;
        const kb = easeOutBack(prog(T, bT[i], 0.42));
        En.badges[i].style.opacity = clamp(kb * 1.5).toFixed(2);
        En.badges[i].style.transform = `scale(${kb.toFixed(3)})`;
      }
      for (let i = 0; i < 3; i++) {
        const k = easeOut(prog(T, s10 + 1.20 + i * 0.34, 0.45));
        En.tks[i].style.opacity = k.toFixed(3);
        En.tks[i].style.transform = `translateX(${((1 - k) * -32).toFixed(1)}px)`;
      }
      const kC = easeOut(prog(T, wLin + 0.25, 0.5));
      En.cli.style.opacity = kC.toFixed(2);
      En.cli.style.transform = `translateY(${((1 - kC) * 20).toFixed(1)}px)`;

      const k1 = clamp(easeOutBack(prog(T, s11 - 0.04, 0.55)));
      const k2 = clamp(easeOutBack(prog(T, wtWord('L11', 'follow') - S.start - 0.04, 0.46)));
      En.cta.style.opacity = clamp(k1 * 1.6).toFixed(2);
      En.cta.style.transform = `translateY(${((1 - k1) * 32).toFixed(1)}px) scale(${((0.84 + 0.16 * k1) * (1 + 0.012 * Math.sin(T * 4.6))).toFixed(4)})`;
      En.cta.style.boxShadow = `0 22px 50px rgba(232,121,249,${(0.34 + 0.14 * (0.5 + 0.5 * Math.sin(T * 4.6))).toFixed(2)}), inset 0 1px 0 rgba(255,255,255,.45)`;
      En.comment.style.opacity = clamp(k2 * 1.4).toFixed(2);
      En.comment.style.transform = `translateY(${((1 - k2) * 24).toFixed(1)}px) scale(${(0.9 + 0.1 * k2).toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // ═══════════════ captions ═══════════════
  const CAPS = TL.lines.map((ln, i) => {
    const next = TL.lines[i + 1];
    let end = ln.end + 0.40;
    if (next) end = Math.min(end, next.start - 0.07);
    end = Math.min(end, TL.duration - 0.05);
    return { line: ln, start: Math.max(0, ln.start - 0.10), end, tokens: ln.tokens };
  });
  let capLineId = null, capActive = -2, capSpans = [];
  function updateCaptions(t) {
    let cur = null;
    for (let i = 0; i < CAPS.length; i++) { if (t >= CAPS[i].start && t < CAPS[i].end) { cur = CAPS[i]; break; } }
    if (!cur) {
      if (capLineId !== null) { capEl.innerHTML = ''; capLineId = null; capSpans = []; capActive = -2; capEl.classList.remove('long'); }
      capWrap.style.opacity = 0;
      return;
    }
    capWrap.style.opacity = 1;
    if (cur.line.id !== capLineId) {
      capLineId = cur.line.id; capActive = -2; capEl.innerHTML = ''; capSpans = [];
      const nchar = cur.tokens.reduce((a, tk) => a + tk.text.length, 0);
      capEl.classList.toggle('long', nchar > 88);
      cur.tokens.forEach((tok) => {
        const sp = document.createElement('span');
        sp.className = 'tok' + (tok.mono ? ' mono' : '');
        sp.textContent = tok.text;
        capEl.appendChild(sp);
        capSpans.push(sp);
      });
    }
    const toks = cur.tokens;
    let act = 0;
    for (let i = 0; i < toks.length; i++) { if (t >= toks[i].start - 0.02) act = i; }
    if (act !== capActive) {
      for (let i = 0; i < capSpans.length; i++) {
        const c = capSpans[i];
        c.classList.toggle('active', i === act);
        c.classList.toggle('past', i < act);
      }
      capActive = act;
    }
  }

  // ═══════════════ global update ═══════════════
  function updateGlobal(t) {
    beatGlow.style.opacity = (0.5 + 0.5 * Math.pow(1 - ((t % 0.5) / 0.5), 3)).toFixed(3);
    flashEl.style.opacity = 0; // no flash on cuts
  }

  function renderAt(t) {
    t = clamp(t, 0, TL.duration);
    cover.style.display = 'none';
    hud.style.display = 'flex';
    scanEl.style.display = 'block';
    capWrap.style.display = 'flex';
    updateGlobal(t);
    for (let i = 0; i < SU.length; i++) {
      const s = SU[i], def = s.def;
      const on = t >= def.start && t < def.end;
      if (on) {
        const T = t - def.start;
        const fin = (i === 0) ? 1 : easeOut(clamp(T / 0.32));
        const fout = 1 - easeIn(clamp((T - ((def.end - def.start) - 0.22)) / 0.22));
        s.el.style.display = 'block';
        s.el.style.opacity = Math.min(fin, fout).toFixed(3);
        s.el.style.transform = `translateY(${((1 - fin) * 20).toFixed(1)}px)`;
        // panels arrive already moving in at the cut; the lead is gone before the word-timed moments
        const [lead, over] = i === 0 ? [0, 1] : def.id === 'load' ? [0.5, 0.9] : [0.75, 1.6];
        s.update(t + lead * (1 - clamp((T - 0.2) / over)));
      } else {
        s.el.style.display = 'none';
      }
    }
    updateCaptions(t);
  }

  // ═══════════════ cover ═══════════════
  const cvChipMount = Q('#cvChip');
  const cvChip = initChip(cvChipMount, 480);
  function renderCover() {
    for (let i = 0; i < SU.length; i++) SU[i].el.style.display = 'none';
    capWrap.style.display = 'none';
    hud.style.display = 'none';
    scanEl.style.display = 'none';
    flashEl.style.opacity = 0;
    cover.style.display = 'block';
    setChip(cvChip, { rz: -37, rx: 56, glow: 0.7, pulse: 0.55, scan: 0.34, phase: 1.4 }, 0);
  }

  window.renderAt = renderAt;
  window.renderCover = renderCover;
  window.__ready = true;
  renderAt(0);
})();
