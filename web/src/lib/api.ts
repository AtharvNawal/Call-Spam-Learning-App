export const SERVER = import.meta.env.VITE_SERVER_URL ?? "http://localhost:8000";

export type Verdict = "real" | "fake";
export type NextStep = "block" | "check" | "comply";

export type CallInfo = {
  call_id: string;
  transport: "webrtc" | "daily";
  room_url?: string; // Daily only
  token?: string; // Daily only
  caller: string;
  max_seconds: number;
};

export type ScoreItem = {
  key: string;
  points: number;
  status: "passed" | "missed" | "unsure";
  title_hi: string;
  title_en: string;
};

export type Result =
  | { status: "try_again" }
  | {
      status: "scored";
      score: number | null;
      capped: boolean;
      genuine: boolean;
      items: ScoreItem[];
      tip: string;
      tip_audio: string | null;
    };

async function post<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${SERVER}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the practice server.");
  }
  if (!response.ok) {
    const detail = (await response.json().catch(() => null))?.detail;
    throw new Error(typeof detail === "string" ? detail : "Something went wrong.");
  }
  return response.json();
}

export const startCall = (day: number) => post<CallInfo>("/calls", { day });

export const scoreCall = (callId: string, verdict: Verdict, nextStep: NextStep) =>
  post<Result>(`/calls/${encodeURIComponent(callId)}/score`, { verdict, next_step: nextStep });
