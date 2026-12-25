"use client";

import { useEffect, useRef, useState } from "react";
import { toWav } from "@/lib/directAgent";

/** Records one clip and hands it over as WAV. Nothing is kept. */
export function useRecorder(maxSeconds: number, done: (clip: Blob, seconds: number) => void) {
  const [recording, setRecording] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const live = useRef(true);
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      recorder.current?.stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  /** False if the microphone is not allowed. */
  async function start(): Promise<boolean> {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      return false;
    }
    if (!live.current) {
      stream.getTracks().forEach((track) => track.stop());
      return true;
    }
    const media = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    const limit = setTimeout(() => media.state === "recording" && media.stop(), maxSeconds * 1000);
    media.ondataavailable = (e) => chunks.push(e.data);
    media.onstop = async () => {
      clearTimeout(limit);
      stream.getTracks().forEach((track) => track.stop());
      if (!live.current) return;
      setRecording(false);
      const context = new AudioContext();
      try {
        const sound = await context.decodeAudioData(await new Blob(chunks, { type: media.mimeType }).arrayBuffer());
        const samples = sound.getChannelData(0).slice(0, Math.floor(maxSeconds * sound.sampleRate));
        if (live.current) done(toWav([samples], sound.sampleRate), samples.length / sound.sampleRate);
      } catch {
        if (live.current) done(new Blob(), 0);
      } finally {
        void context.close();
      }
    };
    recorder.current = media;
    media.start();
    setRecording(true);
    return true;
  }

  return { recording, start, stop: () => recorder.current?.state === "recording" && recorder.current.stop() };
}
