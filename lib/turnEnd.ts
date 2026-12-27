// Decides when the user has finished speaking. The reply is prepared during a short pause,
// so the caller can answer sooner. If the user goes on, that reply is dropped.
const PREPARE = 0.4; // seconds of quiet
const END = 0.9;
const TRIES = 2; // a slow speaker pauses often, and every try is a request

export class TurnEnd {
  private quiet = 0;
  private tries = 0;
  private prepared = false;

  /** Call this for every bit of sound once the user has begun to speak. */
  next(isLoud: boolean, seconds: number): "prepare" | "drop" | "end" | null {
    if (isLoud) {
      this.quiet = 0;
      if (!this.prepared) return null;
      this.prepared = false;
      return "drop";
    }
    this.quiet += seconds;
    if (this.quiet >= END) return "end";
    if (this.prepared || this.quiet < PREPARE || this.tries >= TRIES) return null;
    this.prepared = true;
    this.tries++;
    return "prepare";
  }
}
