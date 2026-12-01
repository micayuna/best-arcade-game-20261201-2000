// Tide Rush — all sound is synthesized with WebAudio. No audio files,
// no network: every blip, sweep and bass note is an oscillator.

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicStep = 0;
  let nextBeat = 0;
  const BASS = [55.0, 55.0, 65.41, 49.0, 55.0, 82.41, 65.41, 49.0];

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.42;
      master.connect(ctx.destination);
    } catch (err) {
      ctx = null;
    }
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    const c = ensure();
    if (!c || !master) return;
    const t0 = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.18, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, freq) {
    const c = ensure();
    if (!c || !master) return;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = freq || 900;
    const g = c.createGain();
    g.gain.value = vol || 0.25;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start();
  }

  return {
    unlock() { ensure(); },
    collect(combo) {
      const step = Math.min(combo || 1, 8);
      tone(520 + step * 55, 0.12, 'sine', 0.16);
      tone(780 + step * 55, 0.1, 'sine', 0.1, null, 0.05);
    },
    golden() {
      tone(660, 0.14, 'triangle', 0.2);
      tone(990, 0.16, 'triangle', 0.2, null, 0.07);
      tone(1320, 0.22, 'sine', 0.16, null, 0.14);
    },
    nearMiss() { tone(1180, 0.07, 'square', 0.07); },
    dash() { tone(300, 0.18, 'sawtooth', 0.1, 900); },
    hit() {
      noiseBurst(0.28, 0.3, 700);
      tone(160, 0.3, 'sawtooth', 0.2, 50);
    },
    powerup() {
      tone(523, 0.12, 'triangle', 0.18);
      tone(659, 0.12, 'triangle', 0.18, null, 0.09);
      tone(784, 0.2, 'triangle', 0.18, null, 0.18);
    },
    waveStart() {
      tone(392, 0.12, 'square', 0.08);
      tone(523, 0.12, 'square', 0.08, null, 0.1);
      tone(659, 0.2, 'square', 0.08, null, 0.2);
    },
    gameOver() {
      tone(392, 0.25, 'triangle', 0.2, 370);
      tone(311, 0.25, 'triangle', 0.2, 294, 0.22);
      tone(233, 0.5, 'triangle', 0.2, 220, 0.44);
    },
    click() { tone(880, 0.06, 'sine', 0.12); },
    // A soft 8-step bass pulse, scheduled a little ahead each frame.
    musicTick() {
      const c = ensure();
      if (!c || !master) return;
      const now = c.currentTime;
      if (nextBeat === 0) nextBeat = now + 0.05;
      while (nextBeat < now + 0.12) {
        const f = BASS[musicStep % BASS.length];
        const osc = c.createOscillator();
        const g = c.createGain();
        osc.type = 'triangle';
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0001, nextBeat);
        g.gain.exponentialRampToValueAtTime(0.09, nextBeat + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, nextBeat + 0.42);
        osc.connect(g);
        g.connect(master);
        osc.start(nextBeat);
        osc.stop(nextBeat + 0.45);
        musicStep++;
        nextBeat += 0.46;
      }
    },
  };
}
