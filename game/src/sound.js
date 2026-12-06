// Tiny sound effects from the Web Audio oscillator: no audio files, no network.
// Created lazily on the first user gesture, so autoplay rules never block play.
let context = null;

function audio() {
  if (context === null) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      return null;
    }
  }
  if (context.state === 'suspended') context.resume().catch(() => {});
  return context;
}

function blip(frequency, seconds, type = 'sine', gainValue = 0.08, when = 0) {
  const ctx = audio();
  if (ctx === null) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(gainValue, ctx.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + when + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(ctx.currentTime + when);
  oscillator.stop(ctx.currentTime + when + seconds);
}

/** One named sound: swap, tick, word (a real word pays), start, win, hint, undo. */
export function playSound(name) {
  if (name === 'swap') blip(320, 0.07, 'triangle', 0.05);
  else if (name === 'tick') blip(520, 0.04, 'sine', 0.03);
  else if (name === 'word') { blip(660, 0.09, 'sine', 0.07); blip(880, 0.12, 'sine', 0.07, 0.08); }
  else if (name === 'start') { blip(440, 0.08, 'triangle', 0.06); blip(660, 0.1, 'triangle', 0.06, 0.07); }
  else if (name === 'win') { blip(523, 0.12, 'sine', 0.07); blip(659, 0.12, 'sine', 0.07, 0.1); blip(784, 0.2, 'sine', 0.08, 0.2); }
  else if (name === 'hint') { blip(740, 0.08, 'sine', 0.06); blip(988, 0.1, 'sine', 0.06, 0.07); }
  else if (name === 'undo') { blip(440, 0.07, 'sine', 0.05); blip(330, 0.09, 'sine', 0.05, 0.06); }
}
