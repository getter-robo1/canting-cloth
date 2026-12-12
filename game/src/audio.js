// Synthesized sound effects via WebAudio: no audio files, no network.
// Short oscillator blips for clicks, hits, wax blocks, dye ticks and victory.

let audioContext = null;

function ensureAudioContext() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioContext = new Ctor();
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function playTone(freq, seconds, type = 'sine', gain = 0.08, slideTo = null, delay = 0) {
  const ctx = ensureAudioContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  amp.gain.setValueAtTime(gain, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

export function playSoundEffect(name) {
  try {
    switch (name) {
      case 'click': playTone(620, 0.06, 'triangle', 0.05); break;
      case 'card': playTone(440, 0.09, 'triangle', 0.06, 660); break;
      case 'hit': playTone(160, 0.14, 'sawtooth', 0.09, 70); break;
      case 'bigHit': playTone(110, 0.24, 'sawtooth', 0.12, 45); playTone(320, 0.1, 'square', 0.05, 90); break;
      case 'wax': playTone(300, 0.16, 'sine', 0.08, 520); break;
      case 'dye': playTone(520, 0.2, 'sine', 0.06, 240); break;
      case 'pattern': [523, 659, 784].forEach((f, i) => playTone(f, 0.16, 'triangle', 0.07, null, i * 0.07)); break;
      case 'hurt': playTone(220, 0.18, 'square', 0.07, 130); break;
      case 'gold': playTone(988, 0.1, 'triangle', 0.06); playTone(1319, 0.14, 'triangle', 0.06, null, 0.08); break;
      case 'win': [392, 523, 659, 784].forEach((f, i) => playTone(f, 0.22, 'triangle', 0.08, null, i * 0.11)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => playTone(f, 0.26, 'triangle', 0.08, null, i * 0.14)); break;
      default: break;
    }
  } catch { /* sound is decoration; never break the game for it */ }
}
