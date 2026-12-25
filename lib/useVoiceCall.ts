"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConversationAgent } from "@sarvam/voice-agents-sdk/browser";
import type { VoiceIds } from "./proxy";
import { addLine, type Line } from "./transcript";

export type Phase = "idle" | "connecting" | "live";
export type EndedBy = "user" | "caller" | "timeout" | "tap";
export type Problem = "mic" | "busy" | "dropped" | "failed";

export type CallRequest = {
  voice: "male" | "female";
  language: "English" | "Hindi" | "Marathi";
  variables: Record<string, string>;
  openingLine: string;
  seconds: number;
  accessCode: string;
  onEnd: (result: { lines: Line[]; by: EndedBy }) => void;
  onProblem: (problem: Problem) => void;
};

type Sdk = typeof import("@sarvam/voice-agents-sdk/browser");
const loadSdk = (): Promise<Sdk> => {
  // Lets browser tests stand in a fake caller. Never used in a production build.
  const fake = (globalThis as { __testSdk?: Sdk }).__testSdk;
  if (process.env.NODE_ENV !== "production" && fake) return Promise.resolve(fake);
  return import("@sarvam/voice-agents-sdk/browser");
};

function classify(error: unknown): Problem {
  const name = error instanceof Error ? error.name : "";
  const text = error instanceof Error ? error.message : String(error);
  if (name === "NotAllowedError" || name === "NotFoundError" || /permission|denied/i.test(text)) return "mic";
  return name === "RateLimitError" || /429|rate limit/i.test(text) ? "busy" : "failed";
}

export function useVoiceCall(ids: VoiceIds | null) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [muted, setMuted] = useState(false);
  const level = useRef({ value: 0, user: false });
  const current = useRef<{ agent: ConversationAgent; request: CallRequest; lines: Line[]; timer?: ReturnType<typeof setTimeout> } | null>(null);

  // Loaded early so that the Answer tap can start audio without waiting
  useEffect(() => void loadSdk(), []);

  const close = useCallback(() => {
    const call = current.current;
    if (!call) return null;
    current.current = null; // later callbacks from this call are ignored
    clearTimeout(call.timer);
    call.agent.stop().catch(() => {});
    level.current = { value: 0, user: false };
    setPhase("idle");
    return call;
  }, []);

  const end = useCallback(
    (by: EndedBy) => {
      const call = close();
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
      if (!ids) return request.onProblem("failed");
      setPhase("connecting");
      setLines([]);
      setMuted(false);
      try {
        const sdk = await loadSdk();
        const live = () => current.current?.agent === agent;
        const agent: ConversationAgent = new sdk.ConversationAgent({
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
          audioInterface: new sdk.BrowserAudioInterface(16000),
          audioLevelCallback: (l) => {
            if (live()) level.current = { value: Math.min(1, l.rms * 5), user: l.direction === "input" };
          },
          transcriptCallback: async (message) => {
            if (!live()) return;
            const call = current.current!;
            call.lines = addLine(call.lines, { role: message.role as Line["role"], content: message.content });
            setLines(call.lines);
          },
          // The agent ended the call: let its goodbye finish playing
          endCallback: async () => {
            if (live()) setTimeout(() => live() && end("caller"), 2500);
          },
          telemetryCallback: (event) => {
            const properties = event.properties ?? {};
            const by = "initiatedBy" in properties ? properties.initiatedBy : undefined;
            if (live() && event.name === "session_ended" && (by === "network" || by === "error"))
              fail("dropped");
          },
        });
        current.current = { agent, request, lines: [] };
        await agent.start();
        if (!live()) return void agent.stop(); // hung up while connecting
        if (!(await agent.waitForConnect(10))) throw new Error("timeout");
        if (!live()) return void agent.stop();
        setPhase("live");
        current.current!.timer = setTimeout(() => end("timeout"), request.seconds * 1000);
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

  useEffect(() => {
    const leave = () => void close();
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [close]);

  return { phase, lines, muted, level, answer, end, cancel: close, toggleMute };
}
