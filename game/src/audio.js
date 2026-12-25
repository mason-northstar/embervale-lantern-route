// Sound, synthesised in code with WebAudio — no audio files, no network.
// A tiny oscillator envelope; everything is optional and starts muted until
// the first user gesture (browsers require that).
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'sine', vol = 0.12, slideTo = null) {
    if (muted) return;
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    click() { tone(660, 0.07, 'triangle', 0.08); },
    pickup() { tone(880, 0.12, 'sine', 0.12); setTimeout(() => tone(1320, 0.18, 'sine', 0.1), 90); },
    coin() { tone(1175, 0.09, 'square', 0.05); setTimeout(() => tone(1568, 0.14, 'square', 0.04), 70); },
    hit() { tone(160, 0.25, 'sawtooth', 0.14, 70); },
    mount() { tone(330, 0.15, 'triangle', 0.1, 520); },
    talk() { tone(520, 0.1, 'sine', 0.08); },
    win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.12), i * 140)); },
  };
}
