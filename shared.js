/* ============================================================
   KidGames shared.js  —  キッズゲームランド 共有ユーティリティ
   window.KidGames 名前空間に全ユーティリティを格納する
   ============================================================ */
window.KidGames = (() => {

  // ── Design system ────────────────────────────────────────
  const PALETTE = [
    '#FF0044','#FF5500','#FF9900','#FFD700',
    '#88FF00','#00FF88','#00CCFF','#0066FF',
    '#7700FF','#CC00FF','#FF00AA','#FF4488',
  ];

  const GAME_ACCENTS = {
    'ink-splash': '#FF0044',
    'bubble':     '#00CCFF',
    'drum':       '#FF5500',
    'match':      '#FFD700',
    'drawing':    '#FF00AA',
    'fireworks':  '#FFD700',
    'catch':      '#88FF00',
    'echo':       '#7700FF',
  };

  // ── Star / dot background ────────────────────────────────
  function drawStarBg(ctx, W, H) {
    const grad = ctx.createRadialGradient(W*.5, H*.5, 0, W*.5, H*.5, Math.max(W,H)*.7);
    grad.addColorStop(0, '#10102a');
    grad.addColorStop(1, '#080810');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(255,255,255,.07)';
    const gs = 45;
    for (let x = gs; x < W; x += gs)
      for (let y = gs; y < H; y += gs) {
        ctx.beginPath();
        ctx.arc(x, y, .9, 0, Math.PI*2);
        ctx.fill();
      }

    for (let i = 0; i < 90; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const r = Math.random() * 1.5 + .4;
      ctx.globalAlpha = .25 + Math.random() * .65;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ── Easing ───────────────────────────────────────────────
  function easeOut(t, p = 3) {
    t = Math.min(1, Math.max(0, t));
    return 1 - Math.pow(1 - t, p);
  }

  function easeOutBounce(t) {
    t = Math.min(1, Math.max(0, t));
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1/d1)        return n1*t*t;
    if (t < 2/d1)  { t -= 1.5/d1;   return n1*t*t + .75; }
    if (t < 2.5/d1){ t -= 2.25/d1;  return n1*t*t + .9375; }
    t -= 2.625/d1; return n1*t*t + .984375;
  }

  // ── Audio ────────────────────────────────────────────────
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    return audioCtx;
  }

  function _tone({ type='sine', freq, freqEnd, dur=.28, gainPeak=.28,
                   filterFreq=null, startTime=null }) {
    const ac = initAudio();
    const t0 = startTime ?? ac.currentTime;
    try {
      const osc  = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur);

      if (filterFreq) {
        const f = ac.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = filterFreq;
        osc.connect(f); f.connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ac.destination);
      gain.gain.setValueAtTime(gainPeak, t0);
      gain.gain.exponentialRampToValueAtTime(.001, t0 + dur);
      osc.start(t0); osc.stop(t0 + dur);
    } catch(_) {}
  }

  function playPlop() {
    const base = 120 + Math.random() * 120;
    _tone({ freq: base*1.6, freqEnd: base*.45, dur:.28, gainPeak:.28, filterFreq:700 });
  }

  function playPop() {
    const base = 300 + Math.random() * 200;
    _tone({ freq: base*1.4, freqEnd: base*.6, dur:.15, gainPeak:.22, filterFreq:2000 });
  }

  function playChime() {
    // 上昇アルペジオ（ペンタトニック）
    const ac = initAudio();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      _tone({ freq: f, freqEnd: f*.98, dur:.35, gainPeak:.18,
              startTime: ac.currentTime + i*.09 });
    });
  }

  function playDrum(type) {
    const ac = initAudio();
    try {
      if (type === 'kick') {
        _tone({ freq:150, freqEnd:40, dur:.35, gainPeak:.5, filterFreq:300 });
      } else if (type === 'snare') {
        // ノイズバースト
        const buf = ac.createBuffer(1, ac.sampleRate*.15, ac.sampleRate);
        const d   = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;
        const src  = ac.createBufferSource();
        const gain = ac.createGain();
        const filt = ac.createBiquadFilter();
        filt.type = 'bandpass'; filt.frequency.value = 2500; filt.Q.value = .8;
        src.buffer = buf;
        src.connect(filt); filt.connect(gain); gain.connect(ac.destination);
        gain.gain.setValueAtTime(.4, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .15);
        src.start();
      } else if (type === 'hihat') {
        const buf = ac.createBuffer(1, ac.sampleRate*.08, ac.sampleRate);
        const d   = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random()*2-1;
        const src  = ac.createBufferSource();
        const gain = ac.createGain();
        const filt = ac.createBiquadFilter();
        filt.type = 'highpass'; filt.frequency.value = 8000;
        src.buffer = buf;
        src.connect(filt); filt.connect(gain); gain.connect(ac.destination);
        gain.gain.setValueAtTime(.25, ac.currentTime);
        gain.gain.exponentialRampToValueAtTime(.001, ac.currentTime + .08);
        src.start();
      } else { // tom
        _tone({ freq:180, freqEnd:70, dur:.22, gainPeak:.4, filterFreq:600 });
      }
    } catch(_) {}
  }

  // ペンタトニック音階（C4 = semitone 0）
  const PENTA_FREQS = [261.63, 293.66, 329.63, 392.00, 440.00,
                       523.25, 587.33, 659.25, 783.99, 880.00];
  function playNote(idx) {
    const f = PENTA_FREQS[Math.abs(idx) % PENTA_FREQS.length];
    _tone({ freq:f, freqEnd:f*.98, dur:.5, gainPeak:.22 });
  }

  // ── Canvas resize helper ─────────────────────────────────
  function makeResizer(canvases, onResize) {
    let W, H;
    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      canvases.forEach(c => { c.width = W; c.height = H; });
      if (onResize) onResize(W, H);
    }
    window.addEventListener('resize', resize);
    resize();
    return () => ({ W, H });
  }

  // ── Back button ─────────────────────────────────────────
  function createBackButton() {
    const btn = document.createElement('button');
    btn.className  = 'pill pill-ghost';
    btn.id         = 'back-btn';
    btn.textContent = '🏠 ホームへ';
    btn.onclick    = () => { location.href = 'index.html'; };
    return btn;
  }

  // ── Public API ───────────────────────────────────────────
  return {
    PALETTE, GAME_ACCENTS,
    drawStarBg,
    easeOut, easeOutBounce,
    initAudio, playPlop, playPop, playChime, playDrum, playNote,
    makeResizer, createBackButton,
  };
})();
