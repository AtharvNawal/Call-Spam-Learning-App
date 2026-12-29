"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConversationAgent } from "@sarvam/voice-agents-sdk/browser";
import { noMicrophone } from "./browser";
import type { VoiceIds } from "./proxy";
import { DirectAgent, type CallState, type DirectContext } from "./directAgent";
import { keepAwake } from "./sound";
import { louder, Speaker } from "./speaker";
import { addLine, spoken, type Line } from "./transcript";

export type Phase = "idle" | "connecting" | "live";
export type EndedBy = "user" | "caller" | "timeout" | "tap";
export type Problem = "mic" | "busy" | "dropped" | "failed";

/**
 * The kit has no way to change the microphone during a call, and can only multiply its sound. So this reaches inside:
 * louder() goes between its sound and the phone, and useMicrophone() replaces its microphone.
 */
function kitAudio(sdk: Sdk) {
  const audio = new sdk.BrowserAudioInterface(16000);
  const inside = audio as unknown as {
    start?: (callback: never) => Promise<void>;
    playbackContext?: AudioContext;
    outputGainNode?: AudioNode;
    audioContext?: AudioContext;
    mediaStream?: MediaStream;
    sourceNode?: AudioNode;
    inputWorklet?: AudioNode;
  };
  let opened = () => {};
  /** The kit has its microphone. It opens it only after its start() is over. */
  const ready = new Promise<void>((resolve) => (opened = resolve));
  const start = inside.start?.bind(audio);
  if (!start) opened();
  else
    inside.start = async (callback) => {
      await start(callback);
      opened();
      if (!inside.playbackContext || !inside.outputGainNode) return;
      inside.outputGainNode.disconnect();
      inside.outputGainNode.connect(louder(inside.playbackContext));
    };
  const release = () => inside.mediaStream?.getTracks().forEach((track) => track.stop());
  const useMicrophone = (stream: MediaStream) => {
    if (!inside.audioContext || !inside.inputWorklet || !inside.sourceNode) return;
    const source = inside.audioContext.createMediaStreamSource(stream);
    source.connect(inside.inputWorklet);
    inside.sourceNode.disconnect();
    release();
    inside.sourceNode = source;
    inside.mediaStream = stream;
  };
  return { audio, ready, useMicrophone, release };
}

/** One clip per transcript line, held in memory only. */
export type Recording = { lines: Line[]; clips: (Blob | null)[] };

export type CallRequest = {
  voice: "male" | "female";
  /** In English, for example "Hindi". */
  language: string;
  variables: Record<string, string>;
  openingLine: string;
  seconds: number;
  accessCode: string;
  /** Use a Sarvam Voice Agent, if one is set up. Otherwise the call is direct. */
  agent: boolean;
  /** The caller is at work, not a stranger or a cousin. */
  office: boolean;
  direct: DirectContext;
  /** The caller has spoken and the user has answered, so this is a call that counts. */
  onTalk: () => void;
  onEnd: (result: { lines: Line[]; by: EndedBy }) => void;
  onProblem: (problem: Problem) => void;
};

type Agent = Pick<ConversationAgent, "start" | "stop" | "waitForConnect" | "mute" | "unmute" | "isMuted">;
type Sdk = typeof import("@sarvam/voice-agents-sdk/browser");
const NO_SOUND = 8000; // an agent that has not made a sound by then is not coming
const NOT_HEARD = 12_000; // the opening line is over by then
const loadSdk = (): Promise<Sdk> => {
  // Lets browser tests stand in a fake caller. Never used in a production build.
  const fake = (globalThis as { __testSdk?: Sdk }).__testSdk;
  if (process.env.NODE_ENV !== "production" && fake) return Promise.resolve(fake);
  return import("@sarvam/voice-agents-sdk/browser");
};

function classify(error: unknown): Problem {
  if (noMicrophone()) return "mic";
  const name = error instanceof Error ? error.name : "";
  const text = error instanceof Error ? error.message : String(error);
  if (name === "NotAllowedError" || name === "NotFoundError" || name === "OverconstrainedError" || /permission|denied/i.test(text)) return "mic";
  return name === "RateLimitError" || /429|rate limit/i.test(text) ? "busy" : "failed";
}

export function useVoiceCall(ids: VoiceIds | null) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [muted, setMuted] = useState(false);
  const [state, setState] = useState<CallState | null>(null);
  /** The call is on, but nothing has come from the user's microphone. */
  const [unheard, setUnheard] = useState(false);
  const [recording, setRecording] = useState<Recording | null>(null);
  /** On the loudspeaker, or in the earpiece. Null when the browser does not let us choose. */
  const [loud, setLoud] = useState<boolean | null>(null);
  const wantsLoud = useRef(true); // kept for the next call
  const level = useRef({ value: 0, user: false });
  const current = useRef<{ agent: Agent; request: CallRequest; lines: Line[]; clips: (Blob | null)[]; quiet: () => void; speaker?: Speaker; timer?: ReturnType<typeof setTimeout> } | null>(null);

  // Loaded early so that the Answer tap can start audio without waiting
  useEffect(() => void loadSdk(), []);

  const close = useCallback(() => {
    const call = current.current;
    if (!call) return null;
    current.current = null; // later callbacks from this call are ignored
    clearTimeout(call.timer);
    call.agent.stop().catch(() => {});
    call.quiet();
    call.speaker?.stop();
    level.current = { value: 0, user: false };
    setPhase("idle");
    return call;
  }, []);

  const end = useCallback(
    (by: EndedBy) => {
      const call = close();
      if (call?.clips.some(Boolean)) setRecording({ lines: call.lines, clips: call.clips });
      call?.request.onEnd({ lines: call.lines, by });
    },
    [close],
  );

  const fail = useCallback(
    (problem: Problem) => close()?.request.onProblem(problem),
    [close],
  );

  const answer = useCallback(
    async (request: CallRequest) => {
      if (current.current) return;
      setPhase("connecting");
      setLines([]);
      setRecording(null); // the last call's sound goes when a new call starts
      setMuted(false);
      setState(null);
      setUnheard(false);
      setLoud(null);
      let spoke = false; // the caller made a sound
      let heard = false; // so did the user
      let answered = false; // in words
      let counted = false;
      try {
        const sdk = ids && request.agent ? await loadSdk() : null;
        const live = () => current.current?.agent === agent;
        const count = () => {
          if (counted || !spoke || !answered) return;
          counted = true;
          request.onTalk();
        };
        const onLevel = (l: { rms: number; direction: string }) => {
          if (!live()) return;
          level.current = { value: Math.min(1, l.rms * 5), user: l.direction === "input" };
          if (l.direction === "output") {
            if (l.rms > 0.004) {
              spoke = true;
              count();
            }
          } else if (!heard && l.rms > 0.012) {
            heard = true;
            setUnheard(false);
          }
        };
        const onLine = (line: Line, clip?: Blob | null) => {
          if (!live()) return;
          if (line.role === "user") {
            heard = true;
            setUnheard(false);
            answered ||= !!line.content.trim();
            count();
          }
          const call = current.current!;
          if (clip !== undefined) {
            // A line with its own clip is final, so it is never merged
            if (line.role === "bot") spoke = true; // also when its sound could not be made
            call.lines = [...call.lines, line];
            call.clips.push(clip);
          } else call.lines = addLine(call.lines, line);
          setLines(call.lines);
        };
        // The caller ended the call: let the goodbye finish playing
        const onCallerEnd = () => {
          if (live()) setTimeout(() => live() && end("caller"), 2500);
        };
        const kit = sdk && kitAudio(sdk);
        const agent: Agent =
          ids && sdk && kit
            ? new sdk.ConversationAgent({
                apiKey: "", // the proxy adds it
                baseUrl: "/api/sarvam/",
                customHeaders: { "x-access-code": request.accessCode },
                platform: "browser",
                config: {
                  org_id: ids.orgId,
                  workspace_id: ids.workspaceId,
                  app_id: request.voice === "male" ? ids.maleAppId : ids.femaleAppId,
                  user_identifier: crypto.randomUUID(),
                  user_identifier_type: "custom",
                  interaction_type: sdk.InteractionType.CALL,
                  input_sample_rate: 16000,
                  output_sample_rate: 16000,
                  initial_language_name: request.language as never,
                  agent_variables: request.variables,
                  initial_bot_message: request.openingLine,
                },
                audioInterface: kit.audio,
                audioLevelCallback: onLevel,
                transcriptCallback: async (message) =>
                  onLine({ role: message.role as Line["role"], content: spoken(message.content) }),
                endCallback: async () => onCallerEnd(),
                telemetryCallback: (event) => {
                  const properties = event.properties ?? {};
                  const by = "initiatedBy" in properties ? properties.initiatedBy : undefined;
                  if (live() && event.name === "session_ended" && (by === "network" || by === "error"))
                    fail(answered ? "dropped" : "failed"); // before the user has answered, the usual call takes over
                },
              })
            : new DirectAgent({
                context: request.direct,
                office: request.office,
                accessCode: request.accessCode,
                onState: (value) => live() && setState(value),
                transcriptCallback: onLine,
                audioLevelCallback: onLevel,
                endCallback: onCallerEnd,
                onDropped: (problem) => live() && fail(problem),
              });
        current.current = { agent, request, lines: [], clips: [], quiet: keepAwake() };
        // The SDK gives no error for a blocked microphone: the call would only stay silent
        const mic = sdk ? await navigator.mediaDevices.getUserMedia({ audio: true }) : null;
        try {
          if (!live()) return; // hung up while the browser was asking
          await agent.start();
        } finally {
          mic?.getTracks().forEach((track) => track.stop()); // the agent has its own by now
        }
        if (!live()) return void agent.stop(); // hung up while connecting
        const speaker = (current.current!.speaker = new Speaker(
          wantsLoud.current,
          (value) => {
            if (!live()) return;
            wantsLoud.current = value ?? wantsLoud.current;
            setLoud(value);
          },
          (stream) => (agent instanceof DirectAgent ? agent : kit)?.useMicrophone(stream),
          () => (agent instanceof DirectAgent ? agent : kit)?.release(),
        ));
        // The last microphone opened decides where the call is heard, so this one must come after the call's own
        void Promise.resolve(kit?.ready).then(() => (live() ? speaker.start() : undefined)).catch(() => {});
        if (!(await agent.waitForConnect(10))) throw new Error("timeout");
        if (!live()) return void agent.stop();
        setPhase("live");
        if (sdk && !current.current!.lines.some((l) => l.role === "bot")) {
          // The agent speaks its first line, but Sarvam sends no text for it
          const call = current.current!;
          call.lines = [{ role: "bot", content: request.openingLine }, ...call.lines];
          setLines(call.lines);
        }
        current.current!.timer = setTimeout(() => end("timeout"), request.seconds * 1000);
        // Never leave the user in a silent call: say so, or make the call the usual way
        if (sdk) setTimeout(() => live() && !spoke && fail("failed"), NO_SOUND);
        setTimeout(() => live() && !heard && setUnheard(true), NOT_HEARD);
      } catch (error) {
        if (current.current) fail(classify(error));
        else {
          setPhase("idle");
          request.onProblem(classify(error));
        }
      }
    },
    [ids, end, fail],
  );

  const toggleMute = useCallback(() => {
    const agent = current.current?.agent;
    if (!agent) return;
    if (agent.isMuted()) agent.unmute();
    else agent.mute();
    setMuted(agent.isMuted());
  }, []);

  const toggleSpeaker = useCallback(() => {
    void current.current?.speaker?.toggle().catch(() => {});
  }, []);

  useEffect(() => {
    const leave = () => {
      close();
      setRecording(null);
    };
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [close]);

  return { phase, state, lines, recording, muted, unheard, level, loud, answer, end, cancel: close, toggleMute, toggleSpeaker };
}
