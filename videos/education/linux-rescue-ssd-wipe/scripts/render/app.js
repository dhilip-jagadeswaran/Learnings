(function () {
  const TL = window.TIMELINE;
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
  const LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = t => Math.pow(clamp(t), 2);
  const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1, x = clamp(t); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const prog = (t, t0, d) => clamp((t - t0) / Math.max(0.001, d));
  const Q = (s, p = document) => p.querySelector(s);

  function wtWord(lid, word) {
    const ln = LN[lid], re = new RegExp(word, 'i');
    for (const w of ln.words) if (re.test(w.text)) return w.t0;
    return ln.start;
  }

  // The blue screen stays up while the voice explains it; the laptop appears on "So I pulled it out".
  SC.hook.end = SC.connect.start = wtWord('L2', '^So$') - 0.05;

  // Deterministic 3D Particle Field (0 requestAnimationFrame loops)
  const fxCanvas = Q('#fxParticles');
  const ctx = fxCanvas.getContext('2d');
  const PARTS = Array.from({ length: 44 }, (_, i) => {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233 + 1.3) * 19341.123;
    const f1 = s1 - Math.floor(s1), f2 = s2 - Math.floor(s2);
    return { x0: f1 * 1080, y0: f2 * 1920, z: 0.35 + ((i * 7) % 10) * 0.065, spd: 32 + (i % 6) * 14, r: 1.8 + (i % 4) * 1.1, ph: i * 0.7 };
  });

  function drawParticles(t, scId) {
    ctx.clearRect(0, 0, 1080, 1920);
    const warmMode = (scId === 'hook' || scId === 'wipe');
    for (let i = 0; i < PARTS.length; i++) {
      const p = PARTS[i];
      const py = ((p.y0 - t * p.spd * p.z) % 1920 + 1920) % 1920;
      const px = p.x0 + Math.sin(t * 1.2 + p.ph) * 26 * p.z;
      const al = (0.14 + 0.22 * p.z) * (0.7 + 0.3 * Math.sin(t * 2.4 + p.ph));
      ctx.fillStyle = warmMode ? (i % 3 === 0 ? `rgba(255,46,84,${al.toFixed(3)})` : `rgba(250,250,250,${(al*0.7).toFixed(3)})`)
                               : (i % 3 === 0 ? `rgba(212,255,0,${al.toFixed(3)})` : `rgba(250,250,250,${(al*0.7).toFixed(3)})`);
      ctx.beginPath();
      ctx.arc(px, py, p.r * p.z, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cover = Q('#cover'), hud = Q('#hud'), hudDot = Q('#hudDot'), stage = Q('#stage'), softbox = Q('#softbox'), flashEl = Q('#flash'), capWrap = Q('#capWrap'), capEl = Q('#captions');
  const SU = [];

  // 1. HOOK (0..~3.35s): BSOD Monitor continuous orbit + USB probe impact + <=1.5s Linux rescue flip
  (function () {
    const el = Q('#sc-hook'), S = SC.hook, mon = Q('#hkMon'), usb = Q('#hkUsbX'), probe = Q('#hkUsbProbe'), impact = Q('#hkImpact'), scan = Q('#hkScan'), glitch = Q('#hkGlitch'), pop = Q('#hkLinuxPop'), pct = Q('#hkPct');
    const flipAt = Math.max(2.0, wtWord('L1', 'reinstall') - S.start);
    function update(t) {
      const T = Math.max(0, t - S.start);
      const ry = 8 - 10 * easeOut(prog(T, 0, 1.4)) + 4.5 * Math.sin(T * 1.1);
      const rx = 4 * Math.cos(T * 0.9);
      const sc = 0.97 + 0.05 * easeOut(prog(T, 0, 1.2));
      const jolt = (T > 0.62 && T < 1.22) ? Math.sin(T * 36) * 4.5 : 0;
      mon.style.transform = `scale(${sc.toFixed(3)}) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) translateX(${jolt.toFixed(1)}px)`;
      scan.style.top = `${(-84 + ((T * 300) % 620)).toFixed(0)}px`;
      glitch.style.opacity = ((T > 0.55 && T < 1.25) || (T > 2.1 && T < 2.55)) ? '0.52' : '0';
      pct.textContent = `${Math.min(100, Math.floor(T * 46))}% · LOADING BROKEN WINDOWS ⟳`;

      // USB probe strikes monitor bottom-left at T=0.65, recoils, then hovers alive
      const px = T < 0.65 ? 68 * easeOut(prog(T, 0.12, 0.52)) : 68 - 70 * easeOutBack(prog(T, 0.65, 0.48));
      const py = T >= 1.1 ? Math.sin(T * 4.2) * 6 : 0;
      const prz = T < 0.65 ? -4 * prog(T, 0.12, 0.52) : 12 + 3 * Math.sin(T * 3.0);
      probe.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 42px) rotateZ(${prz.toFixed(1)}deg)`;
      const wi = (T >= 0.62) ? ((T - 0.62) % 1.15) / 0.58 : 1;
      impact.style.opacity = (T >= 0.62 && wi < 1) ? (1 - wi).toFixed(2) : '0';
      impact.style.transform = `scale(${(0.5 + 1.15 * easeOut(Math.min(1, wi))).toFixed(2)})`;

      const ku = easeOutBack(prog(T, 0.62, 0.36));
      usb.style.opacity = clamp(0.22 + 0.78 * ku).toFixed(2);
      usb.style.transform = `scale(${(0.96 + 0.03 * Math.sin(T * 4.2)).toFixed(3)})`;

      const pk = easeOutBack(prog(T, flipAt, 0.38));
      pop.style.opacity = clamp(0.32 + 0.68 * pk).toFixed(2);
      pop.style.transform = `translate3d(0, ${((1 - clamp(pk)) * 16).toFixed(1)}px, ${(24 * clamp(pk)).toFixed(1)}px) scale(${(0.95 + 0.05 * clamp(pk)).toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // 2. CONNECT: Opened laptop bay orbit + 3D NVMe SSD gliding & locking straight into slot + lsblk toast
  (function () {
    const el = Q('#sc-connect'), S = SC.connect, ssd = Q('#cnSsd'), tag = Q('#cnSsdTag'), deck = Q('#cnDeck'), ring = Q('#cnSlotRing'), listed = Q('#cnListed'), pill = Q('#cnBanner');
    const wPlug = wtWord('L2', 'plugged') - S.start;
    const wList = wtWord('L2', 'showed') - S.start;
    function update(t) {
      const T = t - S.start;
      const deckTiltX = 14 - 5 * easeOut(prog(T, 0.1, 1.3)) + 2.2 * Math.sin(T * 0.95);
      const deckTiltY = -4 + 2.8 * Math.cos(T * 0.75);
      const deckSc = 1.0 + 0.035 * easeOut(prog(T, wPlug + 0.8, 1.8));
      deck.style.transform = `scale(${deckSc.toFixed(3)}) rotateX(${deckTiltX.toFixed(1)}deg) rotateY(${deckTiltY.toFixed(1)}deg)`;

      // Phase 1 hover above slot -> Phase 2 glide cleanly -> Phase 3 snap lock
      const kMove = easeOut(prog(T, Math.max(0.45, wPlug - 0.55), 1.45));
      const bob = kMove < 0.08 ? Math.sin(T * 4.2) * 7 : 0;
      const tx = -195 * (1 - kMove);
      const ty = -155 * (1 - kMove) - 26 * Math.sin(kMove * Math.PI) + bob;
      const tz = 105 * (1 - kMove) + 6 * kMove;
      const rx = 18 * (1 - kMove), ry = -16 * (1 - kMove), rz = -15 * (1 - kMove) - 5;
      const sc = 1.30 - 0.34 * kMove;
      ssd.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      tag.style.opacity = clamp(1 - prog(T, wPlug + 0.15, 0.30)).toFixed(2);

      const locked = kMove > 0.88;
      ring.style.borderColor = '#D4FF00';
      ring.style.background = locked ? 'rgba(212,255,0,0.24)' : `rgba(212,255,0,${(0.06 + 0.12 * Math.abs(Math.sin(T * 5.2))).toFixed(2)})`;
      ring.style.transform = `rotateZ(22deg) scale(${(locked ? 1.02 : 1 + 0.03 * Math.sin(T * 5)).toFixed(3)})`;

      const kl = easeOutBack(prog(T, wList - 0.1, 0.4));
      listed.style.opacity = clamp(kl).toFixed(2);
      listed.style.transform = `translateY(${((1 - clamp(kl)) * 18).toFixed(1)}px)`;

      const kp = easeOutBack(prog(T, wPlug + 0.65, 0.4));
      pill.style.opacity = clamp(0.25 + 0.75 * kp).toFixed(2);
      pill.style.background = locked ? '#D4FF00' : '#121216';
      pill.style.color = locked ? '#09090B' : '#D4FF00';
      pill.style.border = locked ? '2px solid #D4FF00' : '2px solid #3F3F46';
      pill.style.transform = `scale(${(0.96 + 0.04 * clamp(kp) + (locked ? 0.015 * Math.sin(T * 4) : 0)).toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // 3. WIPE: Continuous 3D terminal micro-orbit + 3 commands typing + Laser sweep + Scrolling hazard stripe
  (function () {
    const el = Q('#sc-wipe'), S = SC.wipe, term = Q('#wpTerm'), badge = Q('#wpSsdBadge');
    const c1 = Q('#wpC1'), c2 = Q('#wpC2'), c3 = Q('#wpC3'), r1 = Q('#wpR1'), r2 = Q('#wpR2'), r3 = Q('#wpR3');
    const cur1 = Q('#wpCur1'), cur2 = Q('#wpCur2'), cur3 = Q('#wpCur3');
    const clean = Q('#wpClean'), laser = Q('#wpLaser'), pct = Q('#wpPct'), stat = Q('#wpStat'), warn = Q('#wpWarn');
    const s1 = Q('#wpS1'), s2 = Q('#wpS2'), s3 = Q('#wpS3');

    const cmd1 = 'lsblk -o NAME,SIZE,MODEL,TRAN,MOUNTPOINTS';
    const cmd2 = 'sudo umount /dev/nvme1n1p*';
    const cmd3 = 'sudo wipefs --all /dev/nvme1n1';

    const tUm = Math.max(2.2, wtWord('L3', 'unmount') - S.start - 0.2);
    const tWipe = Math.max(4.4, wtWord('L3', 'wipe') - S.start - 0.15);

    function update(t) {
      const T = t - S.start;
      term.style.transform = `rotateY(${(-6 + 6 * easeOut(prog(T, 0, 0.65)) + 2.2 * Math.sin(T * 0.85)).toFixed(2)}deg) rotateX(${(4 - 4 * easeOut(prog(T, 0, 0.65)) + 1.5 * Math.cos(T * 1.0)).toFixed(2)}deg)`;
      badge.style.transform = `rotateZ(${(Math.sin(T * 2.6) * 7).toFixed(1)}deg)`;

      const blink = Math.floor(T * 4) % 2 === 0;
      c1.textContent = cmd1.slice(0, Math.floor(prog(T, 0.05, 1.05) * cmd1.length + 0.01));
      r1.style.opacity = clamp(0.08 + 0.92 * easeOut(prog(T, 0.95, 0.35))).toFixed(2);

      c2.textContent = cmd2.slice(0, Math.floor(prog(T, tUm, 0.95) * cmd2.length + 0.01));
      r2.style.opacity = clamp(0.06 + 0.94 * easeOut(prog(T, tUm + 0.85, 0.35))).toFixed(2);

      c3.textContent = cmd3.slice(0, Math.floor(prog(T, tWipe, 0.95) * cmd3.length + 0.01));
      const kw = easeOut(prog(T, tWipe + 0.55, 1.25));
      r3.style.opacity = clamp(0.06 + 0.94 * easeOut(prog(T, tWipe + 0.65, 0.35))).toFixed(2);

      cur1.style.opacity = (T < tUm && blink) ? '1' : '0';
      cur2.style.opacity = (T >= tUm && T < tWipe && blink) ? '1' : '0';
      cur3.style.opacity = (T >= tWipe && blink) ? '1' : '0';

      s1.style.borderColor = T < tUm ? '#D4FF00' : '#27272A';
      s2.style.borderColor = (T >= tUm && T < tWipe) ? '#D4FF00' : '#27272A';
      s3.style.borderColor = T >= tWipe ? '#D4FF00' : '#27272A';

      clean.style.width = `${(100 * kw).toFixed(1)}%`;
      laser.style.left = `${(100 * kw).toFixed(1)}%`;
      laser.style.opacity = (kw > 0.02 && kw < 0.99) ? '1' : '0';

      const pNum = Math.round(kw * 100);
      if (kw >= 0.98) { pct.textContent = '100% CLEAN ✓'; pct.className = 'volt'; stat.textContent = 'WIPED CLEAN ✓'; stat.className = 'volt'; }
      else { pct.textContent = pNum > 0 ? `WIPING: ${pNum}%` : 'CORRUPT BOOT'; pct.className = 'rd'; stat.textContent = 'CORRUPT BOOT'; stat.className = 'rd'; }

      warn.style.backgroundPosition = `${((T * 42) % 51).toFixed(1)}px 0`;
      warn.style.transform = `scale(${(1.0 + 0.018 * Math.sin(T * 5)).toFixed(3)})`;
    }
    SU.push({ el, def: S, update });
  })();

  // 4. FRESH: Real Windows 11 Setup monitor continuous 3D sweep + glossy shimmer + flash completion
  (function () {
    const el = Q('#sc-fresh'), S = SC.fresh, mon = Q('#frMon'), shine = Q('#frShine'), bar = Q('#frBarFill'), donePill = Q('#frDonePill'), note = Q('#frNote');
    const wFlash = wtWord('L4', 'installed') - S.start;
    function update(t) {
      const T = t - S.start;
      const kt = easeOut(prog(T, 0, 1.4));
      mon.style.transform = `scale(${(0.95 + 0.065 * kt).toFixed(3)}) rotateY(${(-10 + 10 * kt + 2.5 * Math.sin(T * 0.9)).toFixed(1)}deg) rotateX(${(5 - 4 * kt + 1.5 * Math.cos(T * 1.1)).toFixed(1)}deg)`;
      const kb = easeOut(prog(T, 0.15, 2.1));
      bar.style.width = `${(18 + 82 * kb).toFixed(1)}%`;
      shine.style.left = `${(-220 + ((T * 560) % 1300)).toFixed(0)}px`;
      const kd = easeOutBack(prog(T, Math.max(0.8, wFlash), 0.42));
      donePill.style.opacity = clamp(0.25 + 0.75 * kd).toFixed(2);
      donePill.style.transform = `translateY(${(Math.sin(T * 3.4) * 4).toFixed(1)}px) scale(${(0.94 + 0.06 * clamp(kd)).toFixed(3)})`;
      note.style.opacity = clamp(0.45 + 0.55 * easeOut(prog(T, wFlash, 0.45))).toFixed(2);
    }
    SU.push({ el, def: S, update });
  })();

  // 5. CTA: Staggered 3-command 3D cards + pulsing Volt button with diagonal sheen + loop bridge
  (function () {
    const el = Q('#sc-cta'), S = SC.cta, rls = [Q('#rl0'), Q('#rl1'), Q('#rl2')], btn = Q('#ctaBtn'), sheen = Q('#ctaSheen'), sub = Q('#ctaSub'), kwEl = Q('#ctaKw');
    const wFol = wtWord('L5', 'follow') - S.start;
    function update(t) {
      const T = t - S.start;
      const hiIdx = Math.floor(T / 1.1) % 3;
      for (let i = 0; i < 3; i++) {
        const k = easeOut(prog(T, 0.08 + i * 0.45, 0.42));
        rls[i].style.opacity = clamp(0.35 + 0.65 * k).toFixed(2);
        rls[i].style.transform = `translate3d(${((1 - k) * -48).toFixed(1)}px, 0, ${((1 - k) * -60).toFixed(1)}px) rotateY(${((1 - k) * -12).toFixed(1)}deg) scale(${(1 + 0.015 * Math.sin(T * 2.5 - i * 0.9)).toFixed(3)})`;
        rls[i].classList.toggle('hi', i === hiIdx);
      }
      const pulse = 1.0 + 0.025 * Math.sin(T * 4.2);
      const folBoost = 1.0 + 0.04 * Math.sin(clamp(prog(T, wFol - 0.15, 0.45)) * Math.PI);
      btn.style.transform = `scale(${(pulse * folBoost).toFixed(4)})`;
      sheen.style.left = `${(-180 + ((T * 520) % 1250)).toFixed(0)}px`;
      sub.style.opacity = clamp(0.75 + 0.25 * easeOut(prog(T, 0.5, 0.4))).toFixed(2);
      kwEl.style.transform = `translateY(${(Math.sin(T * 5.0) * 4).toFixed(1)}px)`;
    }
    SU.push({ el, def: S, update });
  })();

  const PHRASES = [];
  TL.lines.forEach((ln, li) => {
    const nextLn = TL.lines[li + 1];
    const lineEndMax = nextLn ? Math.min(ln.end + 0.14, nextLn.start - 0.02) : TL.duration;
    const toks = ln.tokens;
    let cur = [], curChars = 0; const chunks = [];
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i]; cur.push(tk); curChars += tk.text.length + 1;
      const endsP = /[.?!:;—]$/.test(tk.text), comma = /,$/.test(tk.text) && cur.length >= 4, full = cur.length >= 6 || curChars >= 36;
      if (i === toks.length - 1 || endsP || comma || (full && toks.length - 1 - i >= 2 && !/[.?!]$/.test(toks[i + 1].text))) { chunks.push(cur); cur = []; curChars = 0; }
    }
    if (cur.length) chunks.push(cur);
    chunks.forEach((ch, ci) => {
      const st = ci === 0 ? Math.max(0, ln.start - 0.04) : ch[0].start - 0.03;
      const en = ci < chunks.length - 1 ? chunks[ci + 1][0].start - 0.03 : lineEndMax;
      PHRASES.push({ id: `${ln.id}_${ci}`, start: st, end: Math.max(st + 0.14, en), tokens: ch });
    });
  });

  let capPhraseId = null, capActive = -2, capSpans = [];
  function updateCaptions(t) {
    let cur = null;
    for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].start && t < PHRASES[i].end) { cur = PHRASES[i]; break; }
    if (!cur) { if (capPhraseId !== null) { capEl.innerHTML = ''; capPhraseId = null; capSpans = []; capActive = -2; } capWrap.style.opacity = 0; return; }
    capWrap.style.opacity = 1;
    if (cur.id !== capPhraseId) {
      capPhraseId = cur.id; capActive = -2; capEl.innerHTML = ''; capSpans = [];
      cur.tokens.forEach(tok => { const sp = document.createElement('span'); sp.className = 'tok' + (tok.mono ? ' mono' : ''); sp.textContent = tok.text; capEl.appendChild(sp); capSpans.push(sp); });
    }
    let act = 0;
    for (let i = 0; i < cur.tokens.length; i++) if (t >= cur.tokens[i].start - 0.02) act = i;
    if (act !== capActive) {
      for (let i = 0; i < capSpans.length; i++) { capSpans[i].classList.toggle('active', i === act); capSpans[i].classList.toggle('past', i < act); }
      capActive = act;
    }
  }

  function renderAt(t) {
    t = clamp(t, 0, TL.duration);
    cover.style.display = 'none'; hud.style.display = 'flex'; fxCanvas.style.display = 'block'; capWrap.style.display = 'flex';
    // Continuous subtle 3D studio drift & overhead lighting shift
    stage.style.transform = `translate3d(${(Math.sin(t * 0.85) * 8).toFixed(1)}px, ${(Math.cos(t * 0.65) * 6).toFixed(1)}px, 0) rotateY(${(Math.sin(t * 0.55) * 1.4).toFixed(2)}deg) rotateX(${(Math.cos(t * 0.45) * 1.0).toFixed(2)}deg)`;
    softbox.style.transform = `translateX(calc(-50% + ${(Math.sin(t * 0.5) * 90).toFixed(1)}px)) scale(${(1 + 0.04 * Math.sin(t * 0.7)).toFixed(3)})`;
    hudDot.style.opacity = (0.55 + 0.45 * Math.sin(t * 5.2)).toFixed(2);

    let activeScId = 'hook';
    let fl = 0;
    for (let i = 1; i < TL.scenes.length; i++) { const d = t - TL.scenes[i].start; if (d >= 0 && d < 0.20) fl = Math.max(fl, 1 - d / 0.20); }
    flashEl.style.opacity = (fl * 0.14).toFixed(3);
    for (let i = 0; i < SU.length; i++) {
      const s = SU[i], def = s.def;
      const on = (i === 0) ? (t < def.end) : ((i === SU.length - 1) ? (t >= def.start) : (t >= def.start && t < def.end));
      if (on) {
        activeScId = def.id;
        const T = Math.max(0, t - def.start), fin = (i === 0) ? 1 : easeOut(clamp(T / 0.20)), fout = (i === SU.length - 1) ? 1 : 1 - easeIn(clamp((T - ((def.end - def.start) - 0.14)) / 0.14));
        s.el.style.display = 'block'; s.el.style.opacity = Math.min(fin, fout).toFixed(3); s.el.style.transform = `translateY(${((1 - fin) * 14).toFixed(1)}px)`; s.update(t);
      } else s.el.style.display = 'none';
    }
    drawParticles(t, activeScId);
    updateCaptions(t);
  }

  function renderCover() {
    for (let i = 0; i < SU.length; i++) SU[i].el.style.display = 'none';
    capWrap.style.display = 'none'; hud.style.display = 'none'; fxCanvas.style.display = 'none'; flashEl.style.opacity = 0; stage.style.transform = 'none'; cover.style.display = 'block';
  }
  window.renderAt = renderAt; window.renderCover = renderCover; window.__ready = true; renderAt(0);
})();
