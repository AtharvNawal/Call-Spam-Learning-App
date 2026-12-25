"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ConversationAgent } from "@sarvam/voice-agents-sdk/browser";
import type { PublicConfig } from "./config";
import { MAX_CALL_SECONDS, type Call } from "./story";
import { addLine, type Line } from "./transcript";

export type Phase = "idle" | "connecting" | "live" | "ended";

const loadSdk = () => import("@sarvam/voice-agents-sdk/browser");

function explain(error: unknown): string {
  const name = error instanceof Error ? error.name : "";
  const text = error instanceof Error ? error.message : String(error);
  if (name === "NotAllowedError" || /permission|denied/i.test(text))
    return "Allow the microphone, then try again.";
  if (name === "RateLimitError") return "Line busy, try again in a minute.";
  if (/access code|switched off|missing/i.test(text)) return text.replace(/^[^{]*\{"error":"|"\}$/g, "");
  return "Could not connect the call. Try again.";
}

export function useVoiceCall(config: PublicConfig) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [speaking, setSpeaking] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const agentRef = useRef<ConversationAgent | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Loaded early so that the Answer tap can start audio without waiting
  useEffect(() => void loadSdk(), []);

  const finish = useCallback((message: string | null, next: Phase = "ended") => {
    const agent = agentRef.current;
    if (!agent) return;
    agentRef.current = null; // later callbacks from this call are ignored
    clearTimeout(timerRef.current);
    agent.stop().catch(() => {});
    setSpeaking(false);
    setNotice(message);
    setPhase(next);
  }, []);

  const hangUp = useCallback(() => finish(null), [finish]);

  const answer = useCallback(
    async (call: Call, accessCode: string) => {
      if (agentRef.current) return;
      setPhase("connecting");
      setLines([]);
      setNotice(null);
      try {
        const sdk = await loadSdk();
        const current = () => agentRef.current === agent;
        const agent: ConversationAgent = new sdk.ConversationAgent({
          apiKey: "", // the proxy adds it
          baseUrl: "/api/sarvam/",
          customHeaders: { "x-access-code": accessCode },
          platform: "browser",
          config: {
            org_id: config.orgId,
            workspace_id: config.workspaceId,
            app_id: config.rohanAppId,
            user_identifier: crypto.randomUUID(),
            user_identifier_type: "custom",
            interaction_type: sdk.InteractionType.CALL,
            input_sample_rate: 16000,
            output_sample_rate: 16000,
            agent_variables: { scene: call.scene, goal: call.goal },
            initial_bot_message: call.openingLine,
          },
          audioInterface: new sdk.BrowserAudioInterface(16000),
          transcriptCallback: async (message) => {
            if (!current()) return;
            setLines((old) => addLine(old, { role: message.role, content: message.content }));
          },
          stateCallback: (state) => current() && setSpeaking(state === sdk.AgentState.SPEAKING),
          // The agent ended the call: let its goodbye finish playing
          endCallback: async () => {
            if (current()) setTimeout(() => current() && finish("The caller hung up."), 2500);
          },
          telemetryCallback: (event) => {
            const properties = event.properties ?? {};
            const by = "initiatedBy" in properties ? properties.initiatedBy : undefined;
            if (current() && event.name === "session_ended" && (by === "network" || by === "error"))
              finish("Call dropped. Please take the call again.");
          },
        });
        agentRef.current = agent;
        await agent.start();
        if (!current()) return void agent.stop(); // cancelled while connecting
        if (!(await agent.waitForConnect(10))) throw new Error("timeout");
        if (!current()) return void agent.stop();
        setPhase("live");
        timerRef.current = setTimeout(() => finish("Time is up."), MAX_CALL_SECONDS * 1000);
      } catch (error) {
        finish(explain(error), "idle");
      }
    },
    [config, finish],
  );

  useEffect(() => {
    window.addEventListener("pagehide", hangUp);
    return () => {
      window.removeEventListener("pagehide", hangUp);
      hangUp();
    };
  }, [hangUp]);

  return { phase, speaking, lines, notice, answer, hangUp };
}
