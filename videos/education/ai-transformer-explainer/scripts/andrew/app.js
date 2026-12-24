(function () {
  const TL = window.TIMELINE;
  const SC = Object.fromEntries(TL.scenes.map(s => [s.id, s]));
  const LN = Object.fromEntries(TL.lines.map(l => [l.id, l]));
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = t => Math.pow(clamp(t), 2);
  const easeInOut = t => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const lerp = (a, b, k) => a + (b - a) * k;
  const prog = (t, t0, d) => clamp((t - t0) / Math.max(0.001, d));
  const Q = (s, p = document) => p.querySelector(s);

  function wtWord(lid, word) {
    const ln = LN[lid], re = new RegExp(word, 'i');
    for (const w of ln.words) if (re.test(w.text)) return w.t0;
    return ln.start;
  }

  // Deterministic violet/slate daylight motes on canvas
  const fxCanvas = Q('#fxParticles');
  const ctx = fxCanvas.getContext('2d');
  const PARTS = Array.from({ length: 40 }, (_, i) => {
    const s1 = Math.sin(i * 12.9898) * 43758.5453;
    const s2 = Math.sin(i * 78.233 + 1.7) * 19341.123;
    const f1 = s1 - Math.floor(s1), f2 = s2 - Math.floor(s2);
    return { x0: f1 * 1080, y0: f2 * 1920, z: 0.4 + ((i * 7) % 10) * 0.06, spd: 26 + (i % 5) * 12, r: 2.2 + (i % 4) * 1.1, ph: i * 0.8 };
  });
  function drawParticles(t) {
    ctx.clearRect(0, 0, 1080, 1920);
    for (let i = 0; i < PARTS.length; i++) {
      const p = PARTS[i];
      const py = ((p.y0 - t * p.spd * p.z) % 1920 + 1920) % 1920;
      const px = p.x0 + Math.sin(t * 1.1 + p.ph) * 24 * p.z;
      const al = (0.09 + 0.14 * p.z) * (0.7 + 0.3 * Math.sin(t * 2.2 + p.ph));
      ctx.fillStyle = i % 3 === 0 ? `rgba(109,40,217,${al.toFixed(3)})` : `rgba(15,23,42,${(al * 0.55).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, p.r * p.z, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const cover = Q('#cover'), hud = Q('#hud'), hudDot = Q('#hudDot'), stage = Q('#stage'), softbox = Q('#softbox'), flashEl = Q('#flash'), capWrap = Q('#capWrap'), capEl = Q('#captions');
  const scLive = Q('#sc-live'), scCta = Q('#sc-cta'), liveTag = Q('#liveTag'), liveH1 = Q('#liveH1'), uiCard = Q('#uiCard'), liveImg = Q('#liveUiImg'), docsMask = Q('#docsMask'), winMode = Q('#winMode'), callout = Q('#focusCallout'), footTxt = Q('#liveFootTxt');

  const MAX_SEQ = Math.max(0, (TL.seq_count || 414) - 1);
  const M = TL.marks || { start: 0, prompt_ai_set: 2.7, prompt_switch: 4.1, tokens_flowing: 5.85, attention_start: 7.95, attention_end: 13.45, temp_start: 13.45, temp_low: 15.15, temp_high: 18.0, end: 20.7 };
  const CAP_FPS = TL.capture_fps || 20;

  let curImgPath = '';
  async function setUiFrame(seqTimeSec) {
    const fidx = Math.min(MAX_SEQ, Math.max(0, Math.round(seqTimeSec * CAP_FPS)));
    const p = `../raw_capture/seq/f_${String(fidx).padStart(5, '0')}.jpg`;
    if (p !== curImgPath) {
      curImgPath = p;
      liveImg.src = p;
      try { await liveImg.decode(); } catch (_) {}
    }
  }

  function updateCtaScene(t) {
    const S = SC.cta, T = Math.max(0, t - S.start);
    const cards = [Q('#cc0'), Q('#cc1'), Q('#cc2')], btn = Q('#ctaBtn'), sheen = Q('#ctaSheen'), sub = Q('#ctaSub'), kwEl = Q('#ctaKw');
    const hi = Math.floor(T / 1.15) % 3;
    for (let i = 0; i < 3; i++) {
      const k = easeOut(prog(T, 0.08 + i * 0.42, 0.40));
      cards[i].style.opacity = clamp(0.4 + 0.6 * k).toFixed(2);
      cards[i].style.transform = `translate3d(${((1 - k) * -44).toFixed(1)}px, 0, ${((1 - k) * -55).toFixed(1)}px) rotateY(${((1 - k) * -10).toFixed(1)}deg) scale(${(1 + 0.015 * Math.sin(T * 2.4 - i * 0.9)).toFixed(3)})`;
      cards[i].classList.toggle('hi', i === hi);
    }
    const wAI = wtWord('L7', 'AI') - S.start;
    const boost = 1.0 + 0.045 * Math.sin(clamp(prog(T, wAI - 0.2, 0.45)) * Math.PI);
    btn.style.transform = `scale(${((1 + 0.024 * Math.sin(T * 4.2)) * boost).toFixed(4)})`;
    sheen.style.left = `${(-180 + ((T * 520) % 1250)).toFixed(0)}px`;
    sub.style.opacity = clamp(0.75 + 0.25 * easeOut(prog(T, 0.4, 0.4))).toFixed(2);
    kwEl.style.transform = `translateY(${(Math.sin(T * 5.0) * 4).toFixed(1)}px)`;
  }

  let curLiveScene = '';
  async function updateLiveBrowser(t) {
    let scId = 'hook', seqT = 0, zoom = 1.65, tx = 0, ty = 0;
    if (t < SC.hook.end) {
      scId = 'hook';
      const T = Math.max(0, t - SC.hook.start), dur = SC.hook.end - SC.hook.start;
      seqT = lerp(M.start, 1.05, prog(T, 0, dur));
      const kz = easeInOut(prog(T, 0.10, Math.max(0.8, dur - 0.3)));
      zoom = lerp(1.88, 2.12, kz);
      tx = 1032 - 1032 * zoom;
      ty = lerp(-46, -72, kz);
      if (curLiveScene !== scId) {
        liveTag.textContent = 'LIVE INTERACTIVE WEBSITE';
        liveH1.innerHTML = 'How does AI pick<br><span class="vio">the very next word?</span>';
        winMode.textContent = 'LIVE PREDICTIONS';
        callout.textContent = 'Watch Each Word Choice Score Live';
        footTxt.textContent = 'Pull back the curtain on how AI finishes a sentence';
      }
    } else if (t < SC.tokens.end) {
      scId = 'tokens';
      const T = t - SC.tokens.start, dur = SC.tokens.end - SC.tokens.start;
      seqT = lerp(5.45, M.attention_start - 0.05, prog(T, 0, dur));
      const kz = easeInOut(prog(T, 0.2, Math.max(1.0, dur - 0.4)));
      zoom = lerp(1.90, 2.14, kz);
      tx = lerp(0, -16, kz);
      ty = lerp(-44, -76, kz);
      if (curLiveScene !== scId) {
        liveTag.textContent = 'STEP 1 · INSIDE THE WEBSITE';
        liveH1.innerHTML = 'See the AI steps:<br><span class="vio">small numbered parts.</span>';
        winMode.textContent = 'WORD PARTS';
        callout.textContent = 'Sentence Splits Into Numbered Building Blocks';
        footTxt.textContent = 'Type any line on the site to trace it step by step';
      }
    } else if (t < SC.attention.end) {
      scId = 'attention';
      const T = t - SC.attention.start, dur = SC.attention.end - SC.attention.start;
      seqT = lerp(M.attention_start, M.attention_end, prog(T, 0, dur));
      const kz = easeInOut(prog(T, 0.2, Math.max(1.0, dur - 0.5)));
      zoom = lerp(1.82, 1.96, kz);
      tx = lerp(-400, -438, kz);
      ty = lerp(-235, -268, kz);
      if (curLiveScene !== scId) {
        liveTag.textContent = 'STEP 2 · CONTEXT SPOTLIGHT';
        liveH1.innerHTML = 'Connects clues<br><span class="vio">between real words.</span>';
        winMode.textContent = 'CONTEXT SPOTLIGHT';
        callout.textContent = '"approaching" Links Back to "spaceship"';
        footTxt.textContent = 'Instead of random guessing, it finds helpful word clues';
      }
    } else if (t < SC.layers.end) {
      scId = 'layers';
      const T = t - SC.layers.start, dur = SC.layers.end - SC.layers.start;
      seqT = lerp(M.attention_end - 1.2, M.attention_end + 0.35, prog(T, 0, dur));
      const kz = easeInOut(prog(T, 0.15, Math.max(1.0, dur - 0.4)));
      zoom = lerp(1.70, 1.98, kz);
      tx = 1032 - 1032 * zoom - 4;
      ty = lerp(-18, -2, kz);
      if (curLiveScene !== scId) {
        liveTag.textContent = 'STEP 3 · 12 CHECKING LAYERS';
        liveH1.innerHTML = '12 layers check<br><span class="vio">50,000+ next words.</span>';
        winMode.textContent = 'FINAL WORD SCORES';
        callout.textContent = '"planet" Wins First Place at 62.24%';
        footTxt.textContent = 'Twelve layers carry those clues forward to rank the winner';
      }
    } else if (t < SC.temp.end) {
      scId = 'temp';
      const T = t - SC.temp.start, dur = SC.temp.end - SC.temp.start;
      const wSlide = Math.max(2.0, wtWord('L5', 'high') - SC.temp.start - 0.2);
      if (T < wSlide) {
        seqT = lerp(M.temp_start, M.temp_low + 0.15, easeOut(prog(T, 0, Math.max(0.8, wSlide * 0.65))));
      } else {
        seqT = lerp(M.temp_low + 0.15, M.temp_high + 0.45, easeInOut(prog(T, wSlide, Math.max(0.8, dur - wSlide - 0.25))));
      }
      const kz = easeInOut(prog(T, 0.18, Math.max(1.0, dur - 0.4)));
      zoom = lerp(1.88, 2.12, kz);
      tx = 1032 - 1032 * zoom - 4;
      ty = lerp(-4, -14, kz);
      if (curLiveScene !== scId) {
        liveTag.textContent = 'STEP 4 · CONTROL DIAL';
        liveH1.innerHTML = 'Low picks safe.<br><span class="vio">High adds variety.</span>';
        winMode.textContent = 'TEMPERATURE: 0.2 → 1.6';
        callout.textContent = '0.2 Picks 99.75% Safe vs 1.6 Opens Creative Choices';
        footTxt.textContent = 'Turn Temperature high so words like moon & station appear';
      }
    } else {
      scId = 'caveat';
      const T = t - SC.caveat.start, dur = SC.caveat.end - SC.caveat.start;
      seqT = lerp(M.temp_high, M.end - 0.05, prog(T, 0, dur));
      const kz = easeOut(prog(T, 0.1, Math.max(0.8, dur - 0.3)));
      zoom = lerp(1.06, 1.00, kz);
      tx = lerp(-28, 0, kz);
      ty = lerp(-10, 0, kz);
      if (curLiveScene !== scId) {
        liveTag.textContent = 'BROWSER SANDBOX · NOT CHATGPT';
        liveH1.innerHTML = 'Small GPT-2 model<br><span class="vio">live in your browser.</span>';
        winMode.textContent = 'FULL FLOW OVERVIEW';
        callout.textContent = 'Small GPT-2 Sandbox — Not ChatGPT';
        footTxt.textContent = 'Runs right in your browser so you can test every dial';
      }
    }
    curLiveScene = scId;
    docsMask.style.display = scId === 'caveat' ? 'block' : 'none';

    await setUiFrame(seqT);
    liveImg.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${zoom.toFixed(3)})`;
    uiCard.style.transform = `rotateY(${(Math.sin(t * 0.7) * 3.0).toFixed(2)}deg) rotateX(${(Math.cos(t * 0.6) * 1.8).toFixed(2)}deg)`;
  }

  const PHRASES = [];
  TL.lines.forEach((ln, li) => {
    const nextLn = TL.lines[li + 1];
    const lineEndMax = nextLn ? Math.min(ln.end + 0.14, nextLn.start - 0.02) : TL.duration;
    const toks = ln.tokens;
    let cur = [], curChars = 0; const chunks = [];
    for (let i = 0; i < toks.length; i++) {
      const tk = toks[i]; cur.push(tk); curChars += tk.text.length + 1;
      const endsP = /[.?!:;—]$/.test(tk.text), comma = /,$/.test(tk.text) && cur.length >= 4, full = cur.length >= 6 || curChars >= 36;
      if (i === toks.length - 1 || endsP || comma || (full && toks.length - 1 - i >= 2)) { chunks.push(cur); cur = []; curChars = 0; }
    }
    if (cur.length) chunks.push(cur);
    chunks.forEach((ch, ci) => {
      const st = ci === 0 ? Math.max(0, ln.start - 0.04) : ch[0].start - 0.03;
      const en = ci < chunks.length - 1 ? chunks[ci + 1][0].start - 0.03 : lineEndMax;
      PHRASES.push({ id: `${ln.id}_${ci}`, start: st, end: Math.max(st + 0.14, en), tokens: ch });
    });
  });

  const KW_RE = /(?:^|[^a-z0-9])(choose|next|interactive|website|inside|step|splits|numbered|parts|spotlight|clues|approaching|spaceship|layers|50,000|planet|62%|Temperature|control|dial|99%|creative|moon|station|GPT-2|ChatGPT|prefer|safe|DM|AI)(?:$|[^a-z0-9])/i;
  let capPhraseId = null, capPhraseStart = 0, capActive = -2, capSpans = [];
  function updateCaptions(t) {
    let cur = null;
    for (let i = 0; i < PHRASES.length; i++) if (t >= PHRASES[i].start && t < PHRASES[i].end) { cur = PHRASES[i]; break; }
    if (!cur) { if (capPhraseId !== null) { capEl.innerHTML = ''; capPhraseId = null; capSpans = []; capActive = -2; } capWrap.style.opacity = 0; return; }
    capWrap.style.opacity = 1;
    if (cur.id !== capPhraseId) {
      capPhraseId = cur.id; capPhraseStart = cur.start; capActive = -2; capEl.innerHTML = ''; capSpans = [];
      cur.tokens.forEach(tok => {
        const sp = document.createElement('span');
        const isKw = !tok.mono && KW_RE.test(tok.text);
        sp.className = 'tok' + (tok.mono ? ' mono' : '') + (isKw ? ' kw-pop' : '');
        sp.textContent = tok.text;
        capEl.appendChild(sp);
        capSpans.push(sp);
      });
    }
    const pk = Math.min(1, Math.max(0, (t - capPhraseStart) / 0.22));
    const bounce = pk < 1 ? (1 + 1.70158 * Math.pow(pk - 1, 3) + 1.0 * Math.pow(pk - 1, 2)) : 1;
    const sc = 0.90 + 0.10 * bounce;
    capEl.style.transform = `translate3d(0, ${((1 - bounce) * 12).toFixed(1)}px, 0) scale(${sc.toFixed(3)})`;

    let act = 0;
    for (let i = 0; i < cur.tokens.length; i++) if (t >= cur.tokens[i].start - 0.02) act = i;
    if (act !== capActive) {
      for (let i = 0; i < capSpans.length; i++) { capSpans[i].classList.toggle('active', i === act); capSpans[i].classList.toggle('past', i < act); }
      capActive = act;
    }
  }

  async function renderAt(t) {
    t = clamp(t, 0, TL.duration);
    cover.style.display = 'none'; hud.style.display = 'flex'; fxCanvas.style.display = 'block'; capWrap.style.display = 'flex';
    stage.style.transform = `translate3d(${(Math.sin(t * 0.8) * 7).toFixed(1)}px, ${(Math.cos(t * 0.6) * 5).toFixed(1)}px, 0) rotateY(${(Math.sin(t * 0.5) * 1.2).toFixed(2)}deg)`;
    softbox.style.transform = `translateX(calc(-50% + ${(Math.sin(t * 0.5) * 80).toFixed(1)}px))`;
    hudDot.style.opacity = (0.55 + 0.45 * Math.sin(t * 5.0)).toFixed(2);

    let fl = 0;
    for (let i = 1; i < TL.scenes.length; i++) { const d = t - TL.scenes[i].start; if (d >= 0 && d < 0.20) fl = Math.max(fl, 1 - d / 0.20); }
    flashEl.style.opacity = (fl * 0.14).toFixed(3);

    const onCta = t >= SC.cta.start;
    if (!onCta) {
      scCta.style.display = 'none';
      scLive.style.display = 'block';
      scLive.style.opacity = (1 - easeIn(clamp((t - (SC.cta.start - 0.14)) / 0.14))).toFixed(3);
      await updateLiveBrowser(t);
    } else {
      scLive.style.display = 'none';
      const T = t - SC.cta.start;
      scCta.style.display = 'flex';
      scCta.style.opacity = easeOut(clamp(T / 0.22)).toFixed(3);
      updateCtaScene(t);
    }
    drawParticles(t);
    updateCaptions(t);
  }

  async function renderCover() {
    scLive.style.display = 'none'; scCta.style.display = 'none';
    capWrap.style.display = 'none'; hud.style.display = 'none'; fxCanvas.style.display = 'none'; flashEl.style.opacity = 0; stage.style.transform = 'none';
    cover.style.display = 'block';
    const cvImg = Q('#coverImg');
    try { await cvImg.decode(); } catch (_) {}
  }
  window.renderAt = renderAt; window.renderCover = renderCover; window.__ready = true; renderAt(0);
})();
