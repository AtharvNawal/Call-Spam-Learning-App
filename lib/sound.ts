"use client";
// Our own tones, made in the browser.
let context: AudioContext | null = null;

export function tone(frequency: number, seconds = 0.12, volume = 0.05, delay = 0) {
  try {
    context ??= new AudioContext();
    void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime + delay;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.015);
    gain.gain.setValueAtTime(volume, start + seconds);
    gain.gain.linearRampToValueAtTime(0, start + seconds + 0.05);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.07);
  } catch {}
}

export const buzz = (pattern: number | number[]) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {}
};

export const sounds = {
  ring() {
    for (const delay of [0, 0.45]) {
      tone(440, 0.34, 0.035, delay);
      tone(480, 0.34, 0.035, delay);
    }
    buzz([300, 150, 300]);
  },
  connect: () => tone(620, 0.08),
  hangUp() {
    tone(380, 0.14);
    tone(300, 0.2, 0.05, 0.2);
  },
  card() {
    tone(880, 0.07);
    tone(1175, 0.1, 0.05, 0.1);
    buzz(80);
  },
};
