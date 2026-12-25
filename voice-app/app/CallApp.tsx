"use client";

import { useEffect, useState } from "react";
import type { PublicConfig } from "@/lib/config";
import { DAY_7 } from "@/lib/story";
import { useVoiceCall } from "@/lib/useVoiceCall";

const button = "w-full rounded-2xl px-5 py-4 text-lg font-medium";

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

export function CallApp({ config }: { config: PublicConfig }) {
  const [ringing, setRinging] = useState(false);
  const call = useVoiceCall(config);
  const inCall = call.phase === "connecting" || call.phase === "live";

  return (
    <main className="mx-auto flex w-full max-w-[420px] flex-1 flex-col gap-5 p-5">
      <p className="self-center rounded-full bg-amber-300 px-4 py-1 text-sm font-bold text-black">
        PRACTICE
      </p>

      {!ringing && !inCall && (
        <>
          <p lang="hi" className="text-xl">
            यह अभ्यास है। अपनी असली निजी या bank की जानकारी कभी मत बताइए।
          </p>
          <p className="text-sm opacity-70">This is practice. Never share real personal or bank details.</p>
          <button className={`${button} bg-indigo-600 text-white`} onClick={() => setRinging(true)}>
            {call.phase === "ended" ? "Take the call again" : "Start"}
          </button>
        </>
      )}

      {(ringing || inCall) && (
        <section className="flex flex-col items-center gap-3 py-6">
          <p className="opacity-70">Day {DAY_7.day}</p>
          <h1 className="text-3xl font-bold">{DAY_7.caller}</h1>
          <p>{DAY_7.firm}</p>
          {!inCall && <p className="animate-pulse">Incoming call…</p>}
          {call.phase === "connecting" && <p role="status">Connecting…</p>}
          {call.phase === "live" && <Timer />}
          {call.phase === "live" && <p role="status">{call.speaking ? "Speaking…" : "Listening…"}</p>}
        </section>
      )}

      {ringing && !inCall && (
        <div className="flex gap-3">
          <button className={`${button} bg-red-600 text-white`} onClick={() => setRinging(false)}>
            Decline
          </button>
          <button
            className={`${button} bg-green-600 text-white`}
            onClick={() => {
              setRinging(false);
              // The link we share carries ?code=...
              call.answer(DAY_7, new URLSearchParams(location.search).get("code") ?? "");
            }}
          >
            Answer
          </button>
        </div>
      )}

      {inCall && (
        <button className={`${button} bg-red-600 text-white`} onClick={call.hangUp}>
          Hang up
        </button>
      )}

      {call.notice && (
        <p role="alert" className="rounded-xl border border-current/20 p-3">
          {call.notice}
        </p>
      )}

      {call.lines.length > 0 && !ringing && (
        <ol aria-label="Transcript" className="flex flex-col gap-2">
          {call.lines.map((line, i) => (
            <li
              key={i}
              lang="hi"
              className={`max-w-[85%] rounded-2xl px-4 py-2 ${line.role === "user" ? "self-end bg-indigo-600 text-white" : "bg-current/10"}`}
            >
              {line.content}
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
