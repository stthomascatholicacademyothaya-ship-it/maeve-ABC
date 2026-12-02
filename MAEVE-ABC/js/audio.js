import { progress } from "./state.js";

let ctx;
const TONES = { pop: [520, 0.15], tap: [440, 0.15], win: [660, 0.5], ding: [880, 0.25] };

/** One shared AudioContext (the original created a new one per sound and leaked them). */
function audioContext() {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  ctx ||= new Ctor();
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

export function sound(kind = "pop") {
  if (!progress.settings.effects) return;
  try {
    const c = audioContext();
    if (!c) return;
    const [freq, len] = TONES[kind] || TONES.pop;
    const osc = c.createOscillator(), gain = c.createGain(), t = c.currentTime;
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + len + 0.02);
  } catch { /* audio is a nicety, never fatal */ }
}

export function speak(text) {
  if (!progress.settings.voice || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.82;
    u.pitch = 1.12;
    speechSynthesis.speak(u);
  } catch { /* ignore */ }
}

/** Little ascending victory tune (C-E-G-C). */
export function jingle() {
  if (!progress.settings.effects) return;
  try {
    const c = audioContext();
    if (!c) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = c.currentTime + i * 0.12, osc = c.createOscillator(), gain = c.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (i === 3 ? 0.7 : 0.22));
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });
  } catch { /* ignore */ }
}
