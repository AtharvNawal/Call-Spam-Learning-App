import { useEffect, useState } from "react";
import { CallScreen } from "@/components/CallScreen";
import { EndScreen } from "@/components/EndScreen";
import { Intro } from "@/components/Intro";
import { ScoreCard } from "@/components/ScoreCard";
import { VerdictPicker } from "@/components/VerdictPicker";
import { scoreCall, type NextStep, type Result, type Verdict } from "@/lib/api";
import { loadScores, saveScores, STORY, type Scores } from "@/lib/story";
import { useCall } from "@/lib/useCall";

type Screen = "intro" | "call" | "result" | "end";

export default function App() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState<Scores>({});
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const call = useCall();
  const { day, caller } = STORY[index];

  useEffect(() => {
    // localStorage only exists in the browser, so progress is read after the first render
    const saved = loadScores();
    const next = STORY.findIndex((s) => !(s.day in saved));
    setScores(saved);
    setIndex(next === -1 ? 0 : next);
  }, []);

  function takeCall() {
    call.reset();
    setResult(null);
    setScoreError(null);
    setScreen("call");
  }

  async function submit(verdict: Verdict, nextStep: NextStep) {
    if (!call.callId) return takeCall();
    setBusy(true);
    setScoreError(null);
    try {
      const scored = await scoreCall(call.callId, verdict, nextStep);
      if (scored.status === "scored") {
        const updated = { ...scores, [day]: scored.score };
        setScores(updated);
        saveScores(updated);
      }
      setResult(scored);
      setScreen("result");
    } catch (e) {
      setScoreError(e instanceof Error ? e.message : "Scoring failed.");
    } finally {
      setBusy(false);
    }
  }

  function next() {
    call.reset();
    if (index === STORY.length - 1) return setScreen("end");
    setIndex(index + 1);
    setResult(null);
    setScreen("call");
  }

  function home() {
    call.reset();
    setScreen("intro");
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-5">
      <audio ref={call.audioRef} autoPlay />
      {screen === "intro" && (
        <Intro
          scores={scores}
          nextDay={day}
          onStart={takeCall}
          onRestart={() => {
            saveScores({});
            setScores({});
            setIndex(0);
          }}
        />
      )}
      {screen === "call" && call.state !== "ended" && (
        <CallScreen
          day={day}
          caller={caller}
          state={call.state}
          onAnswer={() => call.answer(day)}
          onHangUp={call.hangUp}
          onBack={home}
        />
      )}
      {screen === "call" && call.state === "ended" && (
        <>
          <VerdictPicker caller={caller} busy={busy} onSubmit={submit} />
          {scoreError && <button className="underline" onClick={takeCall}>Take the call again</button>}
        </>
      )}
      {screen === "result" && result && (
        <ScoreCard result={result} isLast={index === STORY.length - 1} onNext={next} onRetry={takeCall} />
      )}
      {screen === "end" && <EndScreen onHome={home} />}
      {(call.error || scoreError) && (
        <p role="alert" className="rounded-xl bg-red-600/15 p-3">
          {scoreError ?? call.error}
        </p>
      )}
    </main>
  );
}
