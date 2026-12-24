(function () {
  const TL = window.TIMELINE;
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
  const LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = t => Math.pow(clamp(t), 2);
  const easeOutBack = t => {
    const c1 = 1.70158, c3 = c1 + 1, x = clamp(t);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };
  const prog = (t, t0, d) => clamp((t - t0) / d);
  const Q = (s, p = document) => p.querySelector(s);

  function wtWord(lid, word) {
    const ln = LN[lid], re = new RegExp(word, 'i');
    for (const w of ln.words) if (re.test(w.text)) return w.t0;
    return ln.start;
  }

  const cover = Q('#cover'), hud = Q('#hud');
  const flashEl = Q('#flash'), beatGlow = Q('#beatGlow'), scanEl = Q('#scanlines');
  const capWrap = Q('#capWrap'), capEl = Q('#captions');
  const SU = [];

  // 1. HOOK (instant Frame 0 readability + clear ~2.1s visual reveal beat)
  (function () {
    const el = Q('#sc-hook'), S = SC.hook;
    const disk = Q('#hkDisk'), proc = Q('#hkProc'), mid = Q('#hkMid');
    const wProc = wtWord('L1', 'Actually') - S.start;
    const flipAt = Math.min(2.3, Math.max(1.6, wProc));
    function update(t) {
      const T = t - S.start;
      const punch = 1 + 0.045 * (1 - easeOut(prog(T, 0, 0.25)));
      el.style.transform = `scale(${punch.toFixed(4)})`;

      const bookHot = T < flipAt;
      disk.style.transform = `translateY(${(Math.sin(T * 1.2) * 4).toFixed(1)}px) scale(${bookHot ? 1.02 : 0.99})`;
      disk.style.borderColor = bookHot ? '#22D3EE' : 'rgba(34,211,238,0.40)';
      disk.style.boxShadow = bookHot ? '0 0 32px rgba(34,211,238,0.24)' : '0 20px 44px rgba(0,0,0,0.42)';

      const procK = easeOutBack(prog(T, flipAt - 0.15, 0.42));
      const procHot = T >= flipAt;
      proc.style.opacity = T < 0.05 ? '0.92' : (0.62 + 0.38 * clamp(procK)).toFixed(2);
      proc.style.transform = `translateY(${(Math.sin(T * 1.2 + 1.4) * 4).toFixed(1)}px) scale(${procHot ? (0.98 + 0.045 * clamp(procK)).toFixed(3) : '0.98'})`;
      proc.style.boxShadow = procHot ? '0 0 42px rgba(245,158,11,0.30)' : '0 20px 44px rgba(0,0,0,0.42)';

      const kMid = procHot ? (1.0 + 0.14 * Math.exp(-Math.pow((T - flipAt) * 4.5, 2))) : 0.94;
      mid.style.transform = `scale(${kMid.toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // 2. PASSIVE PROGRAM ON DISK (badges gently visible early, light crimson on cue)
  (function () {
    const el = Q('#sc-program'), S = SC.program;
    const tray = Q('#pgTray'), bpCode = Q('#bpCode'), bpData = Q('#bpData'), zeros = Q('#pgZeros');
    const wInst = wtWord('L2', 'instructions') - S.start;
    const wData = wtWord('L2', 'data') - S.start;
    const wZero = wtWord('L2', 'Zero') - S.start;
    function update(t) {
      const T = t - S.start;
      const kt = easeOut(prog(T, 0.05, 0.45));
      tray.style.opacity = kt.toFixed(2);
      tray.style.transform = `translateY(${((1 - kt) * 20).toFixed(1)}px)`;
      bpCode.style.borderColor = (T >= wInst - 0.1 && T < wData - 0.1) ? '#22D3EE' : 'rgba(255,255,255,0.12)';
      bpCode.style.boxShadow = (T >= wInst - 0.1 && T < wData - 0.1) ? '0 0 26px rgba(34,211,238,0.28)' : 'none';
      bpData.style.borderColor = (T >= wData - 0.1 && T < wZero - 0.1) ? '#F59E0B' : 'rgba(255,255,255,0.12)';
      bpData.style.boxShadow = (T >= wData - 0.1 && T < wZero - 0.1) ? '0 0 26px rgba(245,158,11,0.28)' : 'none';
      const kz = easeOut(prog(T, wZero - 0.15, 0.42));
      zeros.style.opacity = (0.34 + 0.66 * kz).toFixed(2);
      zeros.style.transform = `translateY(${((1 - kz) * 6).toFixed(1)}px) scale(${(0.98 + 0.03 * kz).toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // 3. FOUR MEMORY ZONES
  (function () {
    const el = Q('#sc-memory'), S = SC.memory;
    const boxes = [0, 1, 2, 3].map(i => Q('#memBox' + i));
    const fill = Q('#heapFill');
    const cues = [
      wtWord('L3', 'text') - S.start,
      wtWord('L3', 'data') - S.start,
      wtWord('L3', 'heap') - S.start,
      wtWord('L3', 'stack') - S.start,
    ];
    const colors = ['#22D3EE', '#F59E0B', '#A3E635', '#A78BFA'];
    function update(t) {
      const T = t - S.start;
      for (let i = 0; i < 4; i++) {
        const k = easeOut(prog(T, 0.08 + i * 0.18, 0.45));
        const hot = T >= cues[i] - 0.15 && (i === 3 || T < cues[i + 1] - 0.15);
        boxes[i].style.opacity = (0.45 + 0.55 * k).toFixed(2);
        boxes[i].style.borderColor = hot ? colors[i] : 'rgba(255,255,255,0.14)';
        boxes[i].style.transform = `scale(${(hot ? 1.025 : 1.0).toFixed(3)})`;
        boxes[i].style.boxShadow = hot ? `0 0 28px ${colors[i]}44` : 'none';
      }
      const kh = easeOut(prog(T, cues[2] - 0.1, 1.3));
      fill.style.width = `${(20 + 68 * kh).toFixed(1)}%`;
    }
    SU.push({ el, def: S, update });
  })();

  // 4. TWO WINDOWS OF ONE EDITOR (animated wires + heap expansion)
  (function () {
    const el = Q('#sc-two_windows'), S = SC.two_windows;
    const w1 = Q('#twWin1'), w2 = Q('#twWin2'), bar = Q('#twBigBar'), rule = Q('#twRule');
    const wl = Q('#wireL'), wr = Q('#wireR');
    const wTwo = wtWord('L4', 'two') - S.start;
    const wHuge = wtWord('L4', 'huge') - S.start;
    function update(t) {
      const T = t - S.start;
      const kw = clamp(prog(T, 0.1, 0.9));
      if (wl && wr) {
        wl.style.strokeDashoffset = (280 * (1 - kw)).toFixed(1);
        wr.style.strokeDashoffset = (280 * (1 - kw)).toFixed(1);
      }
      const k1 = easeOut(prog(T, Math.max(0.15, wTwo - 0.2), 0.45));
      w1.style.opacity = (0.45 + 0.55 * k1).toFixed(2);
      w1.style.transform = `translateY(${((1 - k1) * 16).toFixed(1)}px)`;
      const k2 = easeOut(prog(T, Math.max(0.3, wTwo + 0.2), 0.45));
      w2.style.opacity = (0.45 + 0.55 * k2).toFixed(2);
      w2.style.transform = `translateY(${((1 - k2) * 16).toFixed(1)}px)`;
      const kh = easeOut(prog(T, wHuge - 0.1, 1.1));
      bar.style.height = `${(22 + 96 * kh).toFixed(1)}px`;
      rule.style.opacity = (0.35 + 0.65 * easeOut(prog(T, wHuge + 0.4, 0.45))).toFixed(2);
    }
    SU.push({ el, def: S, update });
  })();

  // 5. PYTHON TWIST (with active arrow glow)
  (function () {
    const el = Q('#sc-python'), S = SC.python;
    const eng = Q('#pyEng'), scr = Q('#pyScr'), zt = Q('#pyZoneText'), zh = Q('#pyZoneHeap');
    const pa0 = Q('.pa.cy'), pa1 = Q('.pa.am');
    const wText = wtWord('L5', 'text') - S.start;
    const wHeap = wtWord('L5', 'heap') - S.start;
    function update(t) {
      const T = t - S.start;
      eng.style.opacity = (0.48 + 0.52 * easeOut(prog(T, 0.15, 0.45))).toFixed(2);
      scr.style.opacity = (0.48 + 0.52 * easeOut(prog(T, 0.45, 0.45))).toFixed(2);
      const tHot = T >= wText - 0.2 && T < wHeap - 0.2;
      const hHot = T >= wHeap - 0.2;
      zt.style.boxShadow = T >= wText - 0.2 ? '0 0 30px rgba(34,211,238,0.34)' : 'none';
      zh.style.boxShadow = hHot ? '0 0 32px rgba(245,158,11,0.36)' : 'none';
      zt.style.transform = `scale(${(tHot ? 1.03 : 1.0).toFixed(3)})`;
      zh.style.transform = `scale(${(hHot ? 1.03 : 1.0).toFixed(3)})`;
      if (pa0 && pa1) {
        pa0.style.transform = `translateX(${tHot ? 8 : 0}px)`;
        pa0.style.opacity = T >= wText - 0.2 ? '1' : '0.45';
        pa1.style.transform = `translateX(${hHot ? 8 : 0}px)`;
        pa1.style.opacity = hHot ? '1' : '0.45';
      }
    }
    SU.push({ el, def: S, update });
  })();

  // 6. END CARD
  (function () {
    const el = Q('#sc-end'), S = SC.end;
    const disk = Q('#esDisk'), proc = Q('#esProc'), cta = Q('#endCta'), cmt = Q('#endComment');
    const wProc = wtWord('L6', 'active') - S.start;
    const wCom = wtWord('L6', 'Comment') - S.start;
    function update(t) {
      const T = t - S.start;
      disk.style.opacity = (0.48 + 0.52 * easeOut(prog(T, 0.08, 0.42))).toFixed(2);
      proc.style.opacity = (0.48 + 0.52 * easeOut(prog(T, Math.max(0.4, wProc - 0.3), 0.42))).toFixed(2);
      const kc = clamp(easeOutBack(prog(T, wCom - 0.1, 0.48)));
      cta.style.opacity = (0.45 + 0.55 * clamp(kc * 1.35)).toFixed(2);
      cta.style.transform = `scale(${(0.95 + 0.05 * kc).toFixed(4)})`;
      cmt.style.opacity = (0.45 + 0.55 * easeOut(prog(T, wCom + 0.15, 0.42))).toFixed(2);
    }
    SU.push({ el, def: S, update });
  })();

  // CHUNKED 1-2 LINE KARAOKE CAPTIONS (6-9 words per chunk, easy mobile reading)
  const PHRASES = [];
  TL.lines.forEach((ln, li) => {
    const nextLn = TL.lines[li + 1];
    const lineEndMax = nextLn ? Math.min(ln.end + 0.32, nextLn.start - 0.05) : Math.min(ln.end + 0.40, TL.duration - 0.04);
    const toks = ln.tokens;
    let cur = [], curChars = 0;
    const chunks = [];
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i];
      cur.push(tk);
      curChars += tk.text.length + 1;
      const endsPunct = /[.?!:;]$/.test(tk.text);
      const commaSplit = /,$/.test(tk.text) && cur.length >= 4;
      const fullChunk = cur.length >= 7 || curChars >= 42;
      const remaining = toks.length - 1 - i;
      if (i === toks.length - 1 || endsPunct || commaSplit || (fullChunk && remaining >= 2)) {
        chunks.push(cur);
        cur = [];
        curChars = 0;
      }
    }
    if (cur.length) chunks.push(cur);
    chunks.forEach((ch, ci) => {
      const st = ci === 0 ? Math.max(0, ln.start - 0.06) : ch[0].start - 0.03;
      const en = ci < chunks.length - 1 ? chunks[ci + 1][0].start - 0.03 : lineEndMax;
      PHRASES.push({ id: `${ln.id}_${ci}`, start: st, end: Math.max(st + 0.15, en), tokens: ch });
    });
  });

  let capPhraseId = null, capActive = -2, capSpans = [];
  function updateCaptions(t) {
    let cur = null;
    for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].start && t < PHRASES[i].end) { cur = PHRASES[i]; break; }
    if (!cur) {
      if (capPhraseId !== null) { capEl.innerHTML = ''; capPhraseId = null; capSpans = []; capActive = -2; }
      capWrap.style.opacity = 0; return;
    }
    capWrap.style.opacity = 1;
    if (cur.id !== capPhraseId) {
      capPhraseId = cur.id; capActive = -2; capEl.innerHTML = ''; capSpans = [];
      cur.tokens.forEach(tok => {
        const sp = document.createElement('span');
        sp.className = 'tok' + (tok.mono ? ' mono' : '');
        sp.textContent = tok.text;
        capEl.appendChild(sp); capSpans.push(sp);
      });
    }
    let act = 0;
    for (let i = 0; i < cur.tokens.length; i++) if (t >= cur.tokens[i].start - 0.02) act = i;
    if (act !== capActive) {
      for (let i = 0; i < capSpans.length; i++) {
        capSpans[i].classList.toggle('active', i === act);
        capSpans[i].classList.toggle('past', i < act);
      }
      capActive = act;
    }
  }

  function renderAt(t) {
    t = clamp(t, 0, TL.duration);
    cover.style.display = 'none'; hud.style.display = 'flex'; scanEl.style.display = 'block'; capWrap.style.display = 'flex';
    beatGlow.style.opacity = (0.45 + 0.45 * Math.pow(1 - ((t % 0.625) / 0.625), 3)).toFixed(3);
    let fl = 0;
    for (let i = 1; i < TL.scenes.length; i++) {
      const d = t - TL.scenes[i].start;
      if (d >= 0 && d < 0.24) fl = Math.max(fl, 1 - d / 0.24);
    }
    flashEl.style.opacity = (fl * 0.12).toFixed(3);

    for (let i = 0; i < SU.length; i++) {
      const s = SU[i], def = s.def, on = t >= def.start && t < def.end;
      if (on) {
        const T = t - def.start;
        const fin = (i === 0) ? 1 : easeOut(clamp(T / 0.28));
        const fout = 1 - easeIn(clamp((T - ((def.end - def.start) - 0.20)) / 0.20));
        s.el.style.display = 'block';
        s.el.style.opacity = Math.min(fin, fout).toFixed(3);
        s.el.style.transform = `translateY(${((1 - fin) * 18).toFixed(1)}px)`;
        s.update(t);
      } else s.el.style.display = 'none';
    }
    updateCaptions(t);
  }

  function renderCover() {
    for (let i = 0; i < SU.length; i++) SU[i].el.style.display = 'none';
    capWrap.style.display = 'none'; hud.style.display = 'none'; scanEl.style.display = 'none';
    flashEl.style.opacity = 0; cover.style.display = 'block';
  }

  window.renderAt = renderAt;
  window.renderCover = renderCover;
  window.__ready = true;
  renderAt(0);
})();
