// Finds a clip in which the voice stumbles: a stretched "s", as in "asksss", or a long gap inside a sentence.
// The limits come from the 150 recorded lines of the sample call. In 95 of 100 an "s" inside a line lasts under 0.18 seconds.
// On 29 December 2026 a tester heard one of 0.29 seconds.

const FRAME = 0.01; // seconds
const LONGEST_HISS = 0.22;
const LONGEST_GAP = 0.45;
const NEAR_END = 0.25; // the last sound of a line may be long

/** 16-bit mono samples of a WAV file, or null for any other sound. */
function samples(wav: Buffer): { rate: number; data: Buffer } | null {
  if (wav.length < 44 || wav.toString("latin1", 0, 4) !== "RIFF") return null;
  let rate = 0;
  for (let at = 12; at + 8 <= wav.length; ) {
    const name = wav.toString("latin1", at, at + 4);
    const size = wav.readUInt32LE(at + 4);
    if (name === "fmt ") {
      if (wav.readUInt16LE(at + 8) !== 1 || wav.readUInt16LE(at + 10) !== 1 || wav.readUInt16LE(at + 22) !== 16) return null;
      rate = wav.readUInt32LE(at + 12);
    }
    if (name === "data") return rate ? { rate, data: wav.subarray(at + 8, Math.min(wav.length, at + 8 + size)) } : null;
    at += 8 + size + (size % 2);
  }
  return null;
}

/** True when the voice stumbles in this clip. Any sound it cannot read counts as fine. */
export function stumbles(audio: string, text: string): boolean {
  const sound = samples(Buffer.from(audio, "base64"));
  if (!sound) return false;
  const size = Math.round(sound.rate * FRAME);
  const frames: { loud: number; turns: number }[] = [];
  for (let start = 0; (start + size) * 2 <= sound.data.length; start += size) {
    let energy = 0;
    let turns = 0;
    let last = 0;
    for (let i = start; i < start + size; i++) {
      const value = sound.data.readInt16LE(i * 2);
      energy += value * value;
      if (i > start && value < 0 !== last < 0) turns++;
      last = value;
    }
    // How often the wave crosses zero in a second: over 6,000 times in a hiss, far fewer in a vowel
    frames.push({ loud: Math.sqrt(energy / size), turns: turns / FRAME });
  }
  const peak = Math.max(...frames.map((f) => f.loud));
  if (!peak) return false;

  const longest = (test: (f: { loud: number; turns: number }) => boolean) => {
    let most = 0;
    let run = 0;
    let spoken = false;
    frames.forEach((f, i) => {
      if (test(f)) return void run++;
      // Only inside the line: not the silence before it, and not its last sound
      if (spoken && (frames.length - i) * FRAME > NEAR_END) most = Math.max(most, run);
      run = 0;
      spoken = true;
    });
    return most * FRAME;
  };
  if (longest((f) => f.turns > 6000 && f.loud > peak * 0.03) > LONGEST_HISS) return true;
  // Between sentences, or after a comma, a pause is natural
  const pauses = /[,;:.?!।…][”"’']?\s/.test(text.trim());
  return !pauses && longest((f) => f.loud < peak * 0.02) > LONGEST_GAP;
}
