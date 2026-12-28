"use client";
// A call without Voice Agents, shaped like the SDK's ConversationAgent.
// It takes turns: while the caller speaks or thinks, the microphone is not used.
import { api } from "./api";
import type { Line } from "./transcript";
import { louder } from "./speaker";
import { TurnEnd } from "./turnEnd";

export type DirectContext = { callId: string; genuine: boolean; lang: string; profile: number; hard: boolean; take: number };
export type CallState = "listening" | "thinking" | "speaking";

type Options = {
  context: DirectContext;
  /** Someone at work, so a faint hum of the line is heard while he speaks. */
  office?: boolean;
  accessCode: string;
  onState: (state: CallState) => void;
  /** The clip is the sound of that line, if it has one. It stays in this browser. */
  transcriptCallback: (line: Line, clip: Blob | null) => void;
  audioLevelCallback: (level: { rms: number; direction: "input" | "output" }) => void;
  endCallback: () => void;
  onDropped: (problem: "dropped" | "busy") => void;
};

type Reply = { heard: string; heardEn?: string; reply?: string; replyEn?: string; audio?: string | null; end?: boolean };

const RATE = 16_000;
const LONG_SILENCE = 9;
/** Opening the microphone makes a phone switch its sound over. A word spoken within this many ms can be lost. */
const SWITCH_OVER = 1000;

export class DirectAgent {
  private options: Options;
  private context?: AudioContext;
  private stream?: MediaStream;
  private source?: AudioNode;
  private processor?: AudioNode;
  private output?: AudioNode;
  private history: Line[] = [];
  private state: CallState = "thinking";
  private muted = false;
  private stopped = false;
  private frames: Float32Array[] = [];
  private speaking = false;
  private loud = 0;
  private ending = new TurnEnd();
  /** A reply asked for during a pause, before we know that the user has finished. */
  private early?: { audio: Blob; reply: Promise<Reply>; stop: AbortController };
  private waited = 0;
  private silences = 0;
  private floor = 0.003;
  /** When the phone will play every word. */
  private ready = 0;

  constructor(options: Options) {
    this.options = options;
  }

  async start() {
    this.context = new AudioContext();
    this.output = louder(this.context);
    this.wake();
    document.addEventListener("visibilitychange", this.wake);
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    const processor = this.context.createScriptProcessor(2048, 1, 1);
    const silent = this.context.createGain();
    silent.gain.value = 0;
    processor.onaudioprocess = (e) => this.hear(e.inputBuffer.getChannelData(0).slice());
    processor.connect(silent).connect(this.context.destination);
    this.processor = processor;
    this.useMicrophone(stream);
    if (!this.stopped) void this.turn("open");
  }

  /** An iPhone pauses the sound when the user leaves the page or a real call comes in. Start it again on return. */
  private wake = () => {
    if (!this.stopped && document.visibilityState === "visible") void this.context?.resume().catch(() => {});
  };

  release() {
    this.stream?.getTracks().forEach((t) => t.stop());
  }

  /** Listen to this microphone and let go of the one before. The phone switches its sound over, so the next line waits. */
  useMicrophone(stream: MediaStream) {
    if (this.stopped) return stream.getTracks().forEach((t) => t.stop());
    this.release();
    this.source?.disconnect();
    this.stream = stream;
    this.source = this.context!.createMediaStreamSource(stream);
    this.source.connect(this.processor!);
    this.ready = performance.now() + SWITCH_OVER;
  }

  async waitForConnect() {
    return true;
  }

  async stop() {
    this.stopped = true;
    document.removeEventListener("visibilitychange", this.wake);
    this.dropEarly();
    this.stream?.getTracks().forEach((t) => t.stop());
    await this.context?.close().catch(() => {});
  }

  mute() {
    this.muted = true;
    this.reset();
  }
  unmute() {
    this.muted = false;
  }
  isMuted() {
    return this.muted;
  }

  private set(state: CallState) {
    this.state = state;
    this.options.onState(state);
  }

  private reset() {
    this.frames = [];
    this.speaking = false;
    this.loud = 0;
    this.ending = new TurnEnd();
    this.dropEarly();
  }

  private dropEarly() {
    this.early?.stop.abort();
    this.early = undefined;
  }

  /** Very small voice detector: louder than the room means speech. */
  private hear(frame: Float32Array) {
    if (this.stopped || this.muted || this.state !== "listening") return;
    const seconds = frame.length / this.context!.sampleRate;
    const rms = Math.sqrt(frame.reduce((sum, x) => sum + x * x, 0) / frame.length);
    this.options.audioLevelCallback({ rms, direction: "input" });
    const isLoud = rms > Math.max(0.012, this.floor * 3);
    this.frames.push(frame);

    if (!this.speaking) {
      if (!isLoud) this.floor = this.floor * 0.95 + rms * 0.05;
      this.loud = isLoud ? this.loud + 1 : 0;
      this.waited += seconds;
      if (this.loud >= 3) this.speaking = true;
      else if (this.frames.length > Math.ceil(0.6 / seconds)) this.frames.shift(); // keep a short lead-in
      if (!this.speaking && this.waited > LONG_SILENCE && this.silences < 2) {
        this.silences++;
        void this.turn("silent");
      }
      return;
    }
    const step = this.ending.next(isLoud, seconds);
    if (step === "drop") this.dropEarly();
    if (step === "prepare") {
      const audio = this.clip();
      const stop = new AbortController();
      const reply = this.ask("speech", audio, stop.signal);
      reply.catch(() => {}); // a dropped reply is not a problem
      this.early = { audio, reply, stop };
    }
    if (step === "end" || this.frames.length * seconds >= 15) {
      this.silences = 0;
      const early = this.early;
      this.early = undefined; // it is used now, so reset() must not stop it
      void this.turn("speech", early?.audio ?? this.clip(), early?.reply);
    }
  }

  private clip() {
    return toWav(this.frames, this.context!.sampleRate);
  }

  private ask(kind: "open" | "speech" | "silent", audio?: Blob, signal?: AbortSignal) {
    const form = new FormData();
    form.set("meta", JSON.stringify({ ...this.options.context, kind, history: this.history }));
    if (audio) form.set("audio", audio, "turn.wav");
    return api<Reply>("turn", this.options.accessCode, form, signal);
  }

  private async turn(kind: "open" | "speech" | "silent", audio?: Blob, early?: Promise<Reply>) {
    this.set("thinking");
    this.reset();

    let data: Reply;
    try {
      data = await (early ?? this.ask(kind, audio)).catch(() => this.ask(kind, audio));
    } catch (error) {
      const limited = error instanceof Error && error.message === "limit";
      if (!this.stopped) this.options.onDropped(limited ? "busy" : "dropped");
      return;
    }
    if (this.stopped) return;
    if (data.heard && audio) this.add({ role: "user", content: data.heard, en: data.heardEn }, audio);
    if (!data.reply) return this.listen();
    for (let wait; (wait = this.ready - performance.now()) > 0; ) await new Promise((resolve) => setTimeout(resolve, wait));
    if (this.stopped) return;

    this.set("speaking");
    const line: Line = { role: "bot", content: data.reply, en: data.replyEn };
    if (data.audio) {
      const sound = Uint8Array.from(atob(data.audio), (c) => c.charCodeAt(0));
      this.add(line, new Blob([sound], { type: "audio/wav" }));
      await this.play(sound.buffer).catch(() => {});
    } else {
      this.add(line, null);
      // No voice in this language: leave time to read
      await new Promise((resolve) => setTimeout(resolve, Math.min(7000, 1200 + line.content.length * 45)));
    }
    if (this.stopped) return;
    if (data.end) return this.options.endCallback();
    this.listen();
  }

  private listen() {
    this.waited = 0;
    this.reset();
    this.set("listening");
  }

  private add(line: Line, clip: Blob | null) {
    this.history.push(line); // text only: this is what goes back to the server
    this.options.transcriptCallback(line, clip);
  }

  /** Soft brown noise, only while the caller speaks, so the microphone never listens over it. */
  private hum(context: AudioContext, seconds: number) {
    const noise = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate);
    const samples = noise.getChannelData(0);
    let last = 0;
    for (let i = 0; i < samples.length; i++) samples[i] = last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = noise;
    gain.gain.value = 0.12;
    source.connect(gain).connect(context.destination);
    source.start();
  }

  private async play(sound: ArrayBuffer) {
    const context = this.context!;
    const buffer = await context.decodeAudioData(sound);
    const node = context.createBufferSource();
    node.buffer = buffer;
    const analyser = context.createAnalyser();
    node.connect(analyser).connect(this.output!);
    if (this.options.office) this.hum(context, buffer.duration);
    const samples = new Float32Array(analyser.fftSize);
    const meter = setInterval(() => {
      analyser.getFloatTimeDomainData(samples);
      const rms = Math.sqrt(samples.reduce((sum, x) => sum + x * x, 0) / samples.length);
      this.options.audioLevelCallback({ rms, direction: "output" });
    }, 80);
    await new Promise<void>((resolve) => {
      node.onended = () => resolve();
      node.start();
      // A closed or suspended context never fires onended
      setTimeout(resolve, (buffer.duration + 1) * 1000);
    });
    clearInterval(meter);
    this.options.audioLevelCallback({ rms: 0, direction: "output" });
  }
}

/** 16 kHz mono WAV, which Saaras accepts from any browser. */
export function toWav(frames: Float32Array[], from: number): Blob {
  const input = new Float32Array(frames.reduce((n, f) => n + f.length, 0));
  frames.reduce((at, f) => (input.set(f, at), at + f.length), 0);
  const step = from / RATE;
  const length = Math.floor(input.length / step);
  const view = new DataView(new ArrayBuffer(44 + length * 2));
  const text = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, length * 2, true);
  for (let i = 0; i < length; i++) {
    const start = Math.floor(i * step);
    const end = Math.max(start + 1, Math.floor((i + 1) * step));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sum / (end - start))) * 0x7fff, true);
  }
  return new Blob([view], { type: "audio/wav" });
}
