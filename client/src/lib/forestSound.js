// Sonido del bosque generado en el navegador (Web Audio): río, viento y pájaros. Sin archivos de audio.

function noiseBuffer(ctx, kind) {
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let last = 0;
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (kind === 'brown') {
        last = (last + white * 0.02) / 1.02;
        data[i] = last * 3.2;
      } else {
        b0 = b0 * 0.99765 + white * 0.099;
        b1 = b1 * 0.963 + white * 0.2965;
        b2 = b2 * 0.57 + white * 1.0527;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
      }
    }
  }
  return buf;
}

/** Arranca el paisaje sonoro. onScene recibe "Río" | "Pájaros" | "Viento". Devuelve { ctx, stop() }. */
export function startForest(onScene) {
  const AC = window.AudioContext || window.webkitAudioContext;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2.5);
  const bus = () => {
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(master);
    return g;
  };
  const riverBus = bus();
  const windBus = bus();
  const birdBus = bus();

  // Río: ruido café filtrado con vaivén lento
  const river = ctx.createBufferSource();
  river.buffer = noiseBuffer(ctx, 'brown');
  river.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 700;
  const riverGain = ctx.createGain();
  riverGain.gain.value = 0.32;
  const lfo1 = ctx.createOscillator();
  lfo1.frequency.value = 0.09;
  const lfo1Gain = ctx.createGain();
  lfo1Gain.gain.value = 0.08;
  lfo1.connect(lfo1Gain).connect(riverGain.gain);
  river.connect(lp).connect(riverGain).connect(riverBus);

  // Viento: ruido rosa en banda
  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuffer(ctx, 'pink');
  wind.loop = true;
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 2600;
  bp.Q.value = 0.6;
  const windGain = ctx.createGain();
  windGain.gain.value = 0.09;
  const lfo2 = ctx.createOscillator();
  lfo2.frequency.value = 0.05;
  const lfo2Gain = ctx.createGain();
  lfo2Gain.gain.value = 0.07;
  lfo2.connect(lfo2Gain).connect(windGain.gain);
  wind.connect(bp).connect(windGain).connect(windBus);

  river.start();
  wind.start();
  lfo1.start();
  lfo2.start();

  // Pájaros: silbidos sinusoidales
  const chirp = (at, f1, f2, dur, vol, pan) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const g = ctx.createGain();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    osc.frequency.setValueAtTime(f1, at);
    osc.frequency.exponentialRampToValueAtTime(f2, at + dur);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + dur * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    osc.connect(g);
    if (panner) {
      panner.pan.value = pan;
      g.connect(panner).connect(birdBus);
    } else {
      g.connect(birdBus);
    }
    osc.start(at);
    osc.stop(at + dur + 0.05);
  };
  const songs = [
    (at, pan) => {
      for (let i = 0; i < 4; i++) chirp(at + i * 0.16, 3400 - i * 260, 2900 - i * 260, 0.12, 0.05, pan);
    },
    (at, pan) => {
      chirp(at, 2200, 3600, 0.18, 0.06, pan);
      chirp(at + 0.25, 3600, 2400, 0.22, 0.05, pan);
    },
    (at, pan) => {
      for (let i = 0; i < 7; i++) chirp(at + i * 0.07, 4200, 3800, 0.05, 0.035, pan);
    },
    (at, pan) => {
      chirp(at, 1500, 1400, 0.35, 0.05, pan);
      chirp(at + 0.45, 1300, 1150, 0.4, 0.045, pan);
    }
  ];
  let birdTimer;
  const sing = () => {
    const at = ctx.currentTime + 0.05;
    const pan = Math.random() * 1.6 - 0.8;
    songs[Math.floor(Math.random() * songs.length)](at, pan);
    if (Math.random() < 0.35) songs[Math.floor(Math.random() * songs.length)](at + 0.9 + Math.random(), -pan);
    birdTimer = setTimeout(sing, scene === 1 ? 900 + Math.random() * 1800 : 2500 + Math.random() * 4000);
  };
  birdTimer = setTimeout(sing, 1200);

  // Escenas que se van alternando
  const scenes = [
    { name: 'Río', rio: 1, viento: 0, pajaros: 0 },
    { name: 'Pájaros', rio: 0.08, viento: 0.12, pajaros: 1 },
    { name: 'Viento', rio: 0.06, viento: 1, pajaros: 0.2 }
  ];
  let scene = 0;
  let sceneTimer;
  const setScene = (i) => {
    scene = i;
    const s = scenes[i];
    const now = ctx.currentTime;
    [
      [riverBus, s.rio],
      [windBus, s.viento],
      [birdBus, s.pajaros]
    ].forEach(([g, v]) => g.gain.setTargetAtTime(v, now, 1.1));
    onScene?.(s.name);
    sceneTimer = setTimeout(() => setScene((i + 1) % scenes.length), 11000 + Math.random() * 4000);
  };
  setScene(0);

  return {
    ctx,
    stop() {
      clearTimeout(birdTimer);
      clearTimeout(sceneTimer);
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      setTimeout(() => ctx.close(), 900);
    }
  };
}
