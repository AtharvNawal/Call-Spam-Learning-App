import { PipecatClient } from "@pipecat-ai/client-js";
import { DailyTransport } from "@pipecat-ai/daily-transport";
import { SmallWebRTCTransport } from "@pipecat-ai/small-webrtc-transport";
import { useCallback, useEffect, useRef, useState } from "react";
import { SERVER, startCall } from "./api";

export type CallState = "idle" | "connecting" | "live" | "ended";

export function useCall() {
  const [state, setState] = useState<CallState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [callId, setCallId] = useState<string | null>(null);
  const clientRef = useRef<PipecatClient | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const busyRef = useRef(false);
  const attemptRef = useRef(0); // bumped to abandon a call that is still connecting

  const release = useCallback(() => {
    attemptRef.current++;
    busyRef.current = false;
    const client = clientRef.current;
    clientRef.current = null; // late events from this client are now ignored
    client?.disconnect().catch(() => {});
    if (audioRef.current) audioRef.current.srcObject = null;
  }, []);

  const hangUp = useCallback(() => {
    release();
    setState("ended");
  }, [release]);

  const answer = useCallback(
    async (day: number) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setError(null);
      setState("connecting");
      let client: PipecatClient | null = null;
      const current = () => client !== null && clientRef.current === client;
      const attempt = ++attemptRef.current;
      try {
        const info = await startCall(day);
        if (attempt !== attemptRef.current) return; // cancelled while waiting
        const daily = info.transport === "daily";
        client = new PipecatClient({
          transport: daily
            ? new DailyTransport()
            : new SmallWebRTCTransport({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] }),
          enableMic: true,
          enableCam: false,
          callbacks: {
            onTrackStarted: (track, participant) => {
              const audio = audioRef.current;
              if (!audio || participant?.local || track.kind !== "audio") return;
              audio.srcObject = new MediaStream([track]);
              audio.play().catch(() => setError("Tap the screen to hear the caller."));
            },
            onBotDisconnected: () => current() && hangUp(),
            onDisconnected: () => current() && hangUp(),
          },
        });
        clientRef.current = client;
        setCallId(info.call_id);
        await client.connect(
          daily
            ? { url: info.room_url, token: info.token }
            : { webrtcRequestParams: { endpoint: `${SERVER}/calls/${info.call_id}/offer` } },
        );
        if (current()) setState("live");
      } catch (e) {
        if (attempt !== attemptRef.current) return;
        release();
        setState("idle");
        setError(e instanceof Error ? e.message : "Could not connect the call.");
      }
    },
    [hangUp, release],
  );

  const reset = useCallback(() => {
    release();
    setState("idle");
    setCallId(null);
    setError(null);
  }, [release]);

  useEffect(() => release, [release]);

  return { state, error, callId, audioRef, answer, hangUp, reset };
}
