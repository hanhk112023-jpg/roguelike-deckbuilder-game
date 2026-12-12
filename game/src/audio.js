// Tiny WebAudio synth: no audio files, everything is oscillators + noise.
// Sounds only start after a user gesture, so autoplay policies stay happy.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.2, freq = 900) {
  if (muted || !ensure()) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}

export const sfx = {
  card() { tone(520, 0.09, 'triangle', 0.12, 760); },
  hit() { noise(0.14, 0.28, 700); tone(150, 0.16, 'square', 0.12, 70); },
  block() { tone(300, 0.12, 'triangle', 0.14, 210); noise(0.06, 0.08, 2400); },
  burn() { noise(0.3, 0.16, 1600); tone(220, 0.25, 'sawtooth', 0.05, 90); },
  heal() { tone(440, 0.22, 'sine', 0.14); tone(660, 0.3, 'sine', 0.12, null, 0.1); },
  gold() { tone(1180, 0.1, 'square', 0.07); tone(1560, 0.16, 'square', 0.07, null, 0.07); },
  power() { tone(196, 0.35, 'sawtooth', 0.09, 392); tone(392, 0.3, 'triangle', 0.12, null, 0.08); },
  turn() { tone(392, 0.14, 'triangle', 0.12); tone(523, 0.18, 'triangle', 0.12, null, 0.09); },
  death() { tone(320, 0.7, 'sawtooth', 0.12, 55); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.15, null, i * 0.13)); },
  click() { tone(700, 0.05, 'triangle', 0.08); },
};

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
