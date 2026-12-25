import { useEffect, useState } from "react";
import type { CallState } from "@/lib/useCall";
import { Button } from "./ui";

function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <p className="font-mono">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </p>
  );
}

export function CallScreen({
  day,
  caller,
  state,
  onAnswer,
  onHangUp,
  onBack,
}: {
  day: number;
  caller: string;
  state: CallState;
  onAnswer: () => void;
  onHangUp: () => void;
  onBack: () => void;
}) {
  return (
    <section className="flex flex-1 flex-col items-center justify-between gap-8 py-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <p className="opacity-70">Day {day}</p>
        <div
          aria-hidden
          className={`flex h-28 w-28 items-center justify-center rounded-full bg-indigo-600 text-4xl text-white ${state === "idle" ? "animate-pulse" : ""}`}
        >
          {caller[0]}
        </div>
        <h2 className="text-3xl font-bold">{caller}</h2>
        {state === "idle" && <p>Incoming call…</p>}
        {state === "connecting" && <p role="status">Connecting…</p>}
        {state === "live" && <Timer />}
      </div>
      <div className="flex w-full flex-col gap-3">
        {state === "idle" ? (
          <>
            <Button tone="answer" onClick={onAnswer}>
              Answer
            </Button>
            <Button onClick={onBack}>Back</Button>
          </>
        ) : (
          <Button tone="end" onClick={state === "live" ? onHangUp : onBack}>
            {state === "live" ? "Hang up" : "Cancel"}
          </Button>
        )}
      </div>
    </section>
  );
}
