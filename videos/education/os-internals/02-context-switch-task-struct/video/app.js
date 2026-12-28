(function () {
  const TL = window.TIMELINE;
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
  const LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = t => Math.pow(clamp(t), 2);
  const easeIO = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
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

  // 1. HOOK: Real Ubuntu Desktop Monitor with 4 real apps taking rapid CPU turns
  (function () {
    const el = Q('#sc-hook'), S = SC.hook;
    const coreApp = Q('#hkCoreApp'), sliceBar = Q('#hkSliceBar'), clockArc = Q('#hkClockArc');
    const wrs = [0, 1, 2, 3].map(i => Q('#hkWr' + i));
    const sts = [0, 1, 2, 3].map(i => Q('#hkSt' + i));
    const progs = [0, 1, 2, 3].map(i => Q('#hkProg' + i));
    const eqs = [0, 1, 2, 3, 4].map(i => Q('#eq' + i));
    const cursor = Q('#hkCursor'), termCs = Q('#hkTermCs');
    const names = ['Code Editor', 'Music Player', 'Browser', 'Terminal'];
    const colors = ['#22D3EE', '#F59E0B', '#A78BFA', '#A3E635'];
    const maxW = [400, 396, 400, 396];
    const wDozens = wtWord('L1', 'dozens') - S.start;
    function update(t) {
      const T = t - S.start;
      const period = T < wDozens ? 1.15 : 0.62;
      const turns = Math.floor(T / period);
      const step = turns % 4;
      const frac = (T % period) / period;
      const col = colors[step];
      coreApp.textContent = names[step];
      coreApp.setAttribute('fill', col);
      sliceBar.setAttribute('width', (frac * 580).toFixed(1));
      sliceBar.setAttribute('fill', col);
      clockArc.setAttribute('stroke-dashoffset', (151 * (1 - frac)).toFixed(1));
      clockArc.setAttribute('stroke', col);

      // Blinking code cursor + live terminal counter + dancing music equalizer
      cursor.setAttribute('opacity', (Math.floor(T * 5) % 2 === 0 || step === 0) ? '1' : '0.2');
      termCs.textContent = ` r  b   free     cs: ${(1420 + Math.floor(T * 85)).toLocaleString()} / sec`;
      for (let e = 0; e < 5; e++) {
        const h = step === 1 ? (16 + 30 * Math.abs(Math.sin(T * 12 + e * 1.2))) : (14 + (e % 3) * 7);
        eqs[e].setAttribute('height', h.toFixed(1));
        eqs[e].setAttribute('y', (162 - h).toFixed(1));
      }

      for (let i = 0; i < 4; i++) {
        const on = i === step;
        wrs[i].setAttribute('stroke', on ? colors[i] : 'rgba(255,255,255,0.14)');
        wrs[i].setAttribute('stroke-width', on ? '3.5' : '2');
        sts[i].textContent = on ? 'CPU ACTIVE ●' : 'READY';
        sts[i].setAttribute('fill', on ? colors[i] : '#64748B');
        const completed = Math.floor((turns + (3 - i)) / 4) + (on ? frac : 0);
        progs[i].setAttribute('width', Math.min(maxW[i], 45 + completed * 82).toFixed(1));
      }
    }
    SU.push({ el, def: S, update });
  })();

  // 2. INSIDE SILICON CPU CHIP: Registers slide in + Program Counter bookmark glides down
  (function () {
    const el = Q('#sc-desk'), S = SC.desk;
    const regBox = Q('#dkRegBox'), pcBox = Q('#dkPcBox');
    const v0 = Q('#dkVal0'), v1 = Q('#dkVal1');
    const hl = Q('#dkPcHighlight'), bm = Q('#dkBookmark');
    const l3 = Q('#dkLine3'), l4 = Q('#dkLine4');
    const wRegs = wtWord('L2', 'registers') - S.start;
    const wBook = wtWord('L2', 'bookmark') - S.start;
    function update(t) {
      const T = t - S.start;
      const k0 = easeOutBack(prog(T, wRegs - 0.15, 0.55));
      const k1 = easeOutBack(prog(T, wRegs + 0.12, 0.55));
      v0.setAttribute('transform', `translate(${((1 - k0) * 90).toFixed(1)}, 0)`);
      v0.setAttribute('opacity', clamp(k0 * 1.4).toFixed(2));
      v1.setAttribute('transform', `translate(${((1 - k1) * 90).toFixed(1)}, 0)`);
      v1.setAttribute('opacity', clamp(k1 * 1.4).toFixed(2));

      const rHot = T >= wRegs - 0.2 && T < wBook - 0.2;
      const pHot = T >= wBook - 0.2;
      regBox.setAttribute('stroke', rHot ? '#22D3EE' : 'rgba(255,255,255,0.12)');
      pcBox.setAttribute('stroke', pHot ? '#F59E0B' : 'rgba(255,255,255,0.12)');

      const kb = easeIO(prog(T, wBook - 0.1, 0.65));
      const yHl = lerp(356, 402, kb);
      hl.setAttribute('y', yHl.toFixed(1));
      bm.setAttribute('transform', `translate(74, ${(yHl + 4).toFixed(1)})`);
      l3.setAttribute('fill', kb < 0.5 ? '#FFFFFF' : '#94A3B8');
      l4.setAttribute('fill', kb >= 0.5 ? '#FFFFFF' : '#94A3B8');
    }
    SU.push({ el, def: S, update });
  })();

  // 3. COLLISION: Two Real Calculator Windows fighting over the same CPU registers -> Calc 1 prints 135!
  (function () {
    const el = Q('#sc-collision'), S = SC.collision;
    const c1 = Q('#colCard1 rect'), c2 = Q('#colCard2 rect');
    const st1 = Q('#colSt1'), st2 = Q('#colSt2');
    const lcd1 = Q('#colLcd1'), lcd1Val = Q('#colLcd1Val');
    const deskG = Q('#colDeskGroup'), deskRect = Q('#colDeskRect');
    const owner = Q('#colOwner'), bBg = Q('#colBadgeBg'), bTxt = Q('#colBadgeTxt');
    const resRect = Q('#colResRect'), resVal = Q('#colResVal'), banner = Q('#colBanner');
    const a1_0 = Q('#tokA1_0'), a1_1 = Q('#tokA1_1'), a2_0 = Q('#tokA2_0'), a2_1 = Q('#tokA2_1');
    const wPause = wtWord('L3', 'pauses') - S.start;
    const wWrite = wtWord('L3', 'writes') - S.start;
    const wResume = wtWord('L3', 'resumes') - S.start;
    function update(t) {
      const T = t - S.start;
      const kIn1 = easeOut(prog(T, 0.15, 0.7));
      const kCrash = easeIO(prog(T, wWrite - 0.1, 0.85));
      const kRes = easeOutBack(prog(T, wResume - 0.05, 0.5));

      let shakeX = 0;
      if (T >= wWrite + 0.35 && T < wWrite + 0.85) {
        const dt = T - (wWrite + 0.35);
        shakeX = Math.sin(dt * 44) * 7 * Math.exp(-dt * 5);
      } else if (T >= wResume && T < wResume + 0.5) {
        const dt = T - wResume;
        shakeX = Math.sin(dt * 46) * 9 * Math.exp(-dt * 6);
      }
      deskG.setAttribute('transform', `translate(${shakeX.toFixed(1)}, 0)`);

      const a1Y = lerp(210, 294, kIn1) + kCrash * 145;
      const a1Rot = kCrash * -18;
      const a1Op = clamp(kIn1 * 1.5) * (1 - kCrash * 0.92);
      a1_0.setAttribute('transform', `translate(${(64 - kCrash * 55).toFixed(1)}, ${a1Y.toFixed(1)}) rotate(${a1Rot.toFixed(1)})`);
      a1_0.setAttribute('opacity', a1Op.toFixed(2));
      a1_1.setAttribute('transform', `translate(${(368 - kCrash * 35).toFixed(1)}, ${a1Y.toFixed(1)}) rotate(${(-a1Rot).toFixed(1)})`);
      a1_1.setAttribute('opacity', a1Op.toFixed(2));

      const a2Op = kCrash > 0.02 ? clamp(kCrash * 2.2) : 0;
      a2_0.setAttribute('transform', `translate(${lerp(560, 64, kCrash).toFixed(1)}, ${lerp(150, 294, kCrash).toFixed(1)})`);
      a2_0.setAttribute('opacity', a2Op.toFixed(2));
      a2_1.setAttribute('transform', `translate(${lerp(660, 368, kCrash).toFixed(1)}, ${lerp(150, 294, kCrash).toFixed(1)})`);
      a2_1.setAttribute('opacity', a2Op.toFixed(2));

      if (T < wPause - 0.1) {
        c1.setAttribute('stroke', '#22D3EE'); c2.setAttribute('stroke', 'rgba(255,255,255,0.14)');
        st1.textContent = 'RUNNING ●'; st1.setAttribute('fill', '#22D3EE');
        st2.textContent = 'WAITING'; st2.setAttribute('fill', '#94A3B8');
        lcd1.setAttribute('stroke', 'rgba(34,211,238,0.4)'); lcd1Val.textContent = '...'; lcd1Val.setAttribute('fill', '#22D3EE');
        owner.textContent = 'SHARED CPU REGISTERS · APP 1 WRITING'; owner.setAttribute('fill', '#22D3EE');
        deskRect.setAttribute('stroke', '#22D3EE');
        bTxt.textContent = 'LIVE'; bTxt.setAttribute('fill', '#22D3EE'); bBg.setAttribute('fill', 'rgba(34,211,238,0.15)');
        resVal.textContent = '?'; resVal.setAttribute('fill', '#FFFFFF'); resRect.setAttribute('stroke', 'rgba(255,255,255,0.14)');
      } else if (T < wWrite - 0.1) {
        c1.setAttribute('stroke', '#F59E0B'); c2.setAttribute('stroke', 'rgba(255,255,255,0.2)');
        st1.textContent = '⏸ PAUSED'; st1.setAttribute('fill', '#F59E0B');
        st2.textContent = 'STEPPING IN'; st2.setAttribute('fill', '#F59E0B');
        lcd1.setAttribute('stroke', '#F59E0B'); lcd1Val.textContent = 'PAUSED'; lcd1Val.setAttribute('fill', '#F59E0B');
        owner.textContent = 'SHARED CPU REGISTERS · APP 1 PAUSED'; owner.setAttribute('fill', '#F59E0B');
        deskRect.setAttribute('stroke', '#F59E0B');
        bTxt.textContent = 'NOT SAVED'; bTxt.setAttribute('fill', '#F59E0B'); bBg.setAttribute('fill', 'rgba(245,158,11,0.16)');
        resVal.textContent = '?'; resVal.setAttribute('fill', '#FFFFFF'); resRect.setAttribute('stroke', 'rgba(255,255,255,0.14)');
      } else if (T < wResume - 0.1) {
        c1.setAttribute('stroke', 'rgba(255,255,255,0.14)'); c2.setAttribute('stroke', '#FB7185');
        st1.textContent = '⏸ PAUSED'; st1.setAttribute('fill', '#94A3B8');
        st2.textContent = 'OVERWRITING CPU!'; st2.setAttribute('fill', '#FB7185');
        lcd1.setAttribute('stroke', 'rgba(255,255,255,0.14)'); lcd1Val.textContent = 'PAUSED'; lcd1Val.setAttribute('fill', '#94A3B8');
        owner.textContent = 'SHARED CPU REGISTERS · APP 2 WIPED R0 & R1'; owner.setAttribute('fill', '#FB7185');
        deskRect.setAttribute('stroke', '#FB7185');
        bTxt.textContent = 'OVERWRITTEN'; bTxt.setAttribute('fill', '#FB7185'); bBg.setAttribute('fill', 'rgba(251,113,133,0.18)');
        resVal.textContent = '?'; resVal.setAttribute('fill', '#FFFFFF'); resRect.setAttribute('stroke', 'rgba(255,255,255,0.14)');
      } else {
        c1.setAttribute('stroke', '#FB7185'); c2.setAttribute('stroke', 'rgba(255,255,255,0.14)');
        st1.textContent = 'WRONG ANSWER!'; st1.setAttribute('fill', '#FB7185');
        st2.textContent = 'DONE'; st2.setAttribute('fill', '#94A3B8');
        lcd1.setAttribute('stroke', '#FB7185'); lcd1Val.textContent = '135 ✕'; lcd1Val.setAttribute('fill', '#FB7185');
        owner.textContent = 'SHARED CPU REGISTERS · APP 1 READS STALE R0+R1'; owner.setAttribute('fill', '#FB7185');
        deskRect.setAttribute('stroke', '#FB7185');
        bTxt.textContent = 'CORRUPTED'; bTxt.setAttribute('fill', '#FB7185'); bBg.setAttribute('fill', 'rgba(251,113,133,0.2)');
        resVal.textContent = '135'; resVal.setAttribute('fill', '#FB7185'); resRect.setAttribute('stroke', '#FB7185');
      }
      banner.setAttribute('opacity', T >= wResume - 0.05 ? clamp(0.2 + 0.8 * kRes).toFixed(2) : '0.12');
    }
    SU.push({ el, def: S, update });
  })();

  // 4. CONTEXT SWITCH: Real CPU Chip <-> Real RAM Stick via animated memory bus capsule
  (function () {
    const el = Q('#sc-switch'), S = SC.switch;
    const who = Q('#swDeskWho'), r0 = Q('#swR0'), r1 = Q('#swR1'), pc = Q('#swPC');
    const savePipe = Q('#swSavePipe'), loadPipe = Q('#swLoadPipe');
    const ts1 = Q('#tsRect1'), ts2 = Q('#tsRect2'), b1 = Q('#ts1Badge'), b2 = Q('#ts2Badge');
    const cap = Q('#swCapsule'), capRect = cap.querySelector('rect'), capTxt = Q('#swCapTxt');
    const wSave = wtWord('L4', 'saves') - S.start;
    const wLoad = wtWord('L4', 'loads') - S.start;
    function update(t) {
      const T = t - S.start;
      const saving = T >= wSave - 0.15 && T < wLoad - 0.15;
      const loading = T >= wLoad - 0.15;

      savePipe.setAttribute('stroke-dashoffset', (-T * 42).toFixed(1));
      loadPipe.setAttribute('stroke-dashoffset', (-T * 42).toFixed(1));
      savePipe.setAttribute('stroke', saving ? '#22D3EE' : 'rgba(34,211,238,0.24)');
      loadPipe.setAttribute('stroke', loading ? '#F59E0B' : 'rgba(245,158,11,0.24)');

      if (saving) {
        const k = easeIO(prog(T, wSave - 0.15, 1.35));
        const cx = lerp(260, 224, k), cy = lerp(166, 322, k);
        cap.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
        cap.setAttribute('opacity', (k < 0.92 ? 1 : (1 - (k - 0.92) / 0.08)).toFixed(2));
        capRect.setAttribute('fill', '#22D3EE'); capTxt.textContent = 'SAVE: 12 · 20 · 0x04';
      } else if (loading) {
        const k = easeIO(prog(T, wLoad - 0.15, 1.15));
        const cx = lerp(704, 668, k), cy = lerp(322, 166, k);
        cap.setAttribute('transform', `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
        cap.setAttribute('opacity', (k < 0.92 ? 1 : (1 - (k - 0.92) / 0.08)).toFixed(2));
        capRect.setAttribute('fill', '#F59E0B'); capTxt.textContent = 'LOAD: 100 · 35 · 0x02';
      } else {
        cap.setAttribute('opacity', '0');
      }

      const app2OnDesk = loading && prog(T, wLoad - 0.15, 1.15) > 0.75;
      if (!app2OnDesk) {
        who.textContent = saving ? 'SAVING CALC 1 → RAM' : 'CALCULATOR 1 ACTIVE'; who.setAttribute('fill', '#22D3EE');
        r0.textContent = '12'; r1.textContent = '20'; pc.textContent = '0x04';
        r0.setAttribute('fill', '#22D3EE'); r1.setAttribute('fill', '#22D3EE'); pc.setAttribute('fill', '#22D3EE');
        b1.textContent = saving ? 'SAVED ✓' : 'IN RAM'; b1.setAttribute('fill', saving ? '#A3E635' : '#94A3B8');
        b2.textContent = 'READY'; b2.setAttribute('fill', '#94A3B8');
        ts1.setAttribute('stroke', saving ? '#22D3EE' : 'rgba(255,255,255,0.16)');
        ts2.setAttribute('stroke', 'rgba(255,255,255,0.16)');
      } else {
        who.textContent = 'CALCULATOR 2 LOADED ✓'; who.setAttribute('fill', '#F59E0B');
        r0.textContent = '100'; r1.textContent = '35'; pc.textContent = '0x02';
        r0.setAttribute('fill', '#F59E0B'); r1.setAttribute('fill', '#F59E0B'); pc.setAttribute('fill', '#F59E0B');
        b1.textContent = 'SAFE IN RAM ✓'; b1.setAttribute('fill', '#A3E635');
        b2.textContent = 'RUNNING ●'; b2.setAttribute('fill', '#F59E0B');
        ts1.setAttribute('stroke', '#A3E635');
        ts2.setAttribute('stroke', '#F59E0B');
      }
    }
    SU.push({ el, def: S, update });
  })();

  // 5. READY QUEUE: Mini real app windows orbiting cleanly along DISPATCH & RE-QUEUE buses
  (function () {
    const el = Q('#sc-queues'), S = SC.queues;
    const cards = [0, 1, 2].map(i => Q('#qMov' + i));
    const sliceBar = Q('#qSliceBar');
    const slots = [
      { x: 464, y: 98 },
      { x: 300, y: 366 },
      { x: 628, y: 366 },
    ];
    const quad = (a, c, b, k) => {
      const m = 1 - k;
      return { x: m * m * a.x + 2 * m * k * c.x + k * k * b.x, y: m * m * a.y + 2 * m * k * c.y + k * k * b.y };
    };
    function update(t) {
      const T = t - S.start;
      const period = 2.05;
      const cycle = Math.floor(T / period);
      const frac = (T % period) / period;
      const moveK = frac < 0.65 ? 0 : easeIO((frac - 0.65) / 0.35);
      sliceBar.setAttribute('width', (clamp(frac / 0.65) * 340).toFixed(1));
      for (let i = 0; i < 3; i++) {
        const sFrom = ((i - cycle) % 3 + 3) % 3;
        const sTo = ((sFrom - 1) % 3 + 3) % 3;
        let pos;
        if (sFrom === 0 && sTo === 2) pos = quad(slots[0], { x: 760, y: 215 }, slots[2], moveK);
        else if (sFrom === 1 && sTo === 0) pos = quad(slots[1], { x: 168, y: 215 }, slots[0], moveK);
        else pos = { x: lerp(slots[sFrom].x, slots[sTo].x, moveK), y: lerp(slots[sFrom].y, slots[sTo].y, moveK) };
        const sc = sFrom === 0 ? lerp(1.02, 0.94, moveK) : sTo === 0 ? lerp(0.94, 1.02, moveK) : 0.94;
        cards[i].setAttribute('transform', `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)}) scale(${sc.toFixed(3)})`);
      }
    }
    SU.push({ el, def: S, update });
  })();

  // 6. END CARD
  (function () {
    const el = Q('#sc-end'), S = SC.end;
    const bad = Q('#esBad'), good = Q('#esGood'), cta = Q('#endCta'), cmt = Q('#endComment');
    const wCom = wtWord('L6', 'Comment') - S.start;
    function update(t) {
      const T = t - S.start;
      bad.style.opacity = (0.5 + 0.5 * easeOut(prog(T, 0.08, 0.4))).toFixed(2);
      good.style.opacity = (0.5 + 0.5 * easeOut(prog(T, 0.45, 0.4))).toFixed(2);
      const kc = clamp(easeOutBack(prog(T, wCom - 0.1, 0.45)));
      cta.style.opacity = (0.5 + 0.5 * clamp(kc * 1.3)).toFixed(2);
      cta.style.transform = `scale(${(0.96 + 0.04 * kc).toFixed(4)})`;
      cmt.style.opacity = (0.5 + 0.5 * easeOut(prog(T, wCom + 0.15, 0.4))).toFixed(2);
    }
    SU.push({ el, def: S, update });
  })();

  // CHUNKED 1-2 LINE KARAOKE CAPTIONS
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
    beatGlow.style.opacity = (0.45 + 0.40 * Math.pow(1 - ((t % 0.682) / 0.682), 3)).toFixed(3);
    let fl = 0;
    for (let i = 1; i < TL.scenes.length; i++) {
      const d = t - TL.scenes[i].start;
      if (d >= 0 && d < 0.22) fl = Math.max(fl, 1 - d / 0.22);
    }
    flashEl.style.opacity = (fl * 0.10).toFixed(3);

    for (let i = 0; i < SU.length; i++) {
      const s = SU[i], def = s.def, on = t >= def.start && t < def.end;
      if (on) {
        const T = t - def.start;
        const fin = (i === 0) ? 1 : easeOut(clamp(T / 0.26));
        const fout = 1 - easeIn(clamp((T - ((def.end - def.start) - 0.18)) / 0.18));
        s.el.style.display = 'block';
        s.el.style.opacity = Math.min(fin, fout).toFixed(3);
        s.el.style.transform = `translateY(${((1 - fin) * 16).toFixed(1)}px)`;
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
