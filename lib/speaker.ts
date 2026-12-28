"use client";
// Hearing the caller on a phone. While the microphone is open, a phone plays sound quietly or in the earpiece.

/**
 * Where to send the caller's voice so that a phone plays it about 5 dB louder.
 * The voices already reach the top, so plain volume would crackle: this rounds the loudest parts off.
 */
export function louder(context: AudioContext): AudioNode {
  if (!matchMedia("(pointer: coarse)").matches) return context.destination;
  const shaper = context.createWaveShaper();
  shaper.curve = Float32Array.from({ length: 2049 }, (_, i) => {
    const x = 2 * (i / 1024 - 1);
    const size = Math.abs(x);
    return size < 0.6 ? x : Math.sign(x) * (0.6 + 0.35 * Math.tanh((size - 0.6) / 0.35));
  });
  shaper.oversample = "2x";
  shaper.connect(context.destination);
  return shaper;
}

type Places = { speaker?: string; ear?: string; headset?: string };

/** Chrome on Android lists the places a call can be heard as microphones, with the same names in every language. */
async function places(): Promise<Places> {
  const mics = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput");
  const id = (name: RegExp) => mics.find((d) => name.test(d.label))?.deviceId;
  return { speaker: id(/^Speakerphone$/), ear: id(/^Headset earpiece$/), headset: id(/^(Wired headset|USB audio|Bluetooth headset)$/) };
}

/**
 * Chooses between the loudspeaker and the earpiece during a call. A call is heard where the last opened microphone
 * belongs, so this opens the right one and keeps it until the call ends. Other browsers offer no choice, and a
 * headset is left alone: then `onChange` gets null and there is no button.
 */
export class Speaker {
  private held?: MediaStream;
  private headset = false;
  private busy = false;
  private ended = false;

  constructor(
    private loud: boolean,
    private onChange: (loud: boolean | null) => void,
    /** The call should listen to this microphone from now on. */
    private onMicrophone: (stream: MediaStream) => void,
    /** The call should let go of its microphone. The next one comes through `onMicrophone`. */
    private release: () => void,
  ) {}

  /** Call this once the call has its own microphone. */
  async start() {
    navigator.mediaDevices.addEventListener?.("devicechange", this.plugged);
    const now = await places();
    this.headset = !!now.headset;
    if (!now.headset && now.speaker && now.ear) await this.use(now, this.loud);
  }

  async toggle() {
    if (!this.busy) await this.use(await places(), !this.loud);
  }

  stop() {
    this.ended = true;
    navigator.mediaDevices.removeEventListener?.("devicechange", this.plugged);
    this.held?.getTracks().forEach((track) => track.stop());
  }

  /** Earphones went in or came out during the call. */
  private plugged = async () => {
    const now = await places().catch((): Places => ({}));
    if (this.ended || !!now.headset === this.headset) return;
    this.headset = !!now.headset;
    if (now.headset) {
      this.onChange(null);
      if (this.held) await this.open(now.headset);
    } else if (now.speaker && now.ear) await this.use(now, this.loud);
  };

  private async use(now: Places, loud: boolean) {
    const place = loud ? now.speaker : now.ear;
    this.busy = true;
    if (place && (await this.open(place))) this.onChange((this.loud = loud));
    this.busy = false;
  }

  private async open(deviceId: string) {
    const listen = (place: MediaTrackConstraints) =>
      navigator.mediaDevices
        .getUserMedia({ audio: { ...place, echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
        .catch(() => null);
    const place = { deviceId: { exact: deviceId } };
    let moved = true;
    let stream = await listen(place);
    if (!stream && !this.ended) {
      // Some phones allow one microphone at a time, so let go of this one and ask again
      this.release();
      stream = await listen(place);
      moved = !!stream;
      stream ??= await listen({}); // the choice is not to be had, but the call still needs a microphone
    }
    if (!stream) return false;
    if (this.ended) stream.getTracks().forEach((track) => track.stop());
    else {
      this.onMicrophone(stream);
      this.held?.getTracks().forEach((track) => track.stop());
      this.held = stream;
    }
    return moved && !this.ended;
  }
}
