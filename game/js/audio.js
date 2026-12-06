// audio.js — all sound is generated with WebAudio oscillators. No files, no network.
// Audio starts lazily on the first user gesture (browser autoplay rules).

let audioContext = null;
let masterGain = null;
let isMuted = false;

export function ensureAudioStarted() {
  if (audioContext) {
    if (audioContext.state === 'suspended') audioContext.resume();
    return;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  audioContext = new Ctx();
  masterGain = audioContext.createGain();
  masterGain.gain.value = isMuted ? 0 : 0.5;
  masterGain.connect(audioContext.destination);
}

export function toggleMute() {
  isMuted = !isMuted;
  if (masterGain) masterGain.gain.value = isMuted ? 0 : 0.5;
  return isMuted;
}

export function getIsMuted() { return isMuted; }

// Small helper: one enveloped tone.
function playTone({ frequency, duration = 0.15, type = 'sine', volume = 0.3, delay = 0, slideTo = null }) {
  if (!audioContext || !masterGain) return;
  const start = audioContext.currentTime + delay;
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(gain); gain.connect(masterGain);
  osc.start(start); osc.stop(start + duration + 0.05);
}

export function playPickupBlip() {
  playTone({ frequency: 660, duration: 0.09, type: 'triangle', volume: 0.25 });
  playTone({ frequency: 990, duration: 0.12, type: 'triangle', volume: 0.22, delay: 0.06 });
}

export function playDialogueTick() {
  playTone({ frequency: 1400, duration: 0.03, type: 'square', volume: 0.05 });
}

export function playFootstepTick() {
  playTone({ frequency: 180, duration: 0.05, type: 'sine', volume: 0.06, slideTo: 110 });
}

export function playSplashSound() {
  // A little descending "bloop" plus sparkle notes.
  playTone({ frequency: 500, duration: 0.25, type: 'sine', volume: 0.28, slideTo: 140 });
  playTone({ frequency: 1200, duration: 0.1, type: 'sine', volume: 0.12, delay: 0.08 });
  playTone({ frequency: 1600, duration: 0.1, type: 'sine', volume: 0.1, delay: 0.16 });
}

export function playCatMeow() {
  // Two-note chirp that reads as a meow-ish sound.
  playTone({ frequency: 620, duration: 0.16, type: 'sawtooth', volume: 0.08, slideTo: 880 });
  playTone({ frequency: 880, duration: 0.22, type: 'sawtooth', volume: 0.08, delay: 0.14, slideTo: 520 });
}

export function playClothPolishSound() {
  playTone({ frequency: 300, duration: 0.08, type: 'triangle', volume: 0.15, slideTo: 380 });
  playTone({ frequency: 300, duration: 0.08, type: 'triangle', volume: 0.15, delay: 0.12, slideTo: 380 });
  playTone({ frequency: 1560, duration: 0.25, type: 'sine', volume: 0.18, delay: 0.26 });
}

export function playClockTickTock() {
  playTone({ frequency: 900, duration: 0.04, type: 'square', volume: 0.1 });
  playTone({ frequency: 700, duration: 0.04, type: 'square', volume: 0.1, delay: 0.45 });
}

// The noon bell: a low bell fundamental with bright partials, rung in an arpeggio.
export function playNoonBellChime() {
  const bellNotes = [392, 523.25, 659.25, 783.99, 1046.5];
  bellNotes.forEach((freq, i) => {
    playTone({ frequency: freq, duration: 1.6, type: 'sine', volume: 0.3, delay: i * 0.28 });
    playTone({ frequency: freq * 2.76, duration: 0.7, type: 'sine', volume: 0.07, delay: i * 0.28 });
  });
  // Final deep toll.
  playTone({ frequency: 196, duration: 2.4, type: 'sine', volume: 0.35, delay: 1.5 });
  playTone({ frequency: 196 * 2.76, duration: 1.1, type: 'sine', volume: 0.09, delay: 1.5 });
}

export function playTradeCoinSound() {
  playTone({ frequency: 1320, duration: 0.08, type: 'triangle', volume: 0.2 });
  playTone({ frequency: 1760, duration: 0.14, type: 'triangle', volume: 0.18, delay: 0.07 });
}
