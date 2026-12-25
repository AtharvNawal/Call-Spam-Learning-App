import { STORY, type Scores } from "@/lib/story";
import { Both, Button } from "./ui";

export function Intro({
  scores,
  nextDay,
  onStart,
  onRestart,
}: {
  scores: Scores;
  nextDay: number;
  onStart: () => void;
  onRestart: () => void;
}) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">
        <Both hi="Scam call का अभ्यास" en="Practise saying no before a real scammer calls" />
      </h1>
      <p className="rounded-2xl border border-current/20 p-4">
        <Both
          hi="आपका Abhyas Broking नाम की एक काल्पनिक कंपनी में account है। आपने Rohan से पहले कभी बात नहीं की।"
          en="You have an account with Abhyas Broking, an invented broker. You have never spoken to Rohan."
        />
      </p>
      <ol className="flex flex-col gap-2">
        {STORY.map(({ day, caller }) => (
          <li
            key={day}
            className={`flex justify-between rounded-xl px-4 py-3 ${day === nextDay ? "bg-indigo-600/15 font-semibold" : "opacity-70"}`}
          >
            <span>
              Day {day} · {caller}
            </span>
            <span>{day in scores ? (scores[day] === null ? "✓" : `${scores[day]}/10`) : ""}</span>
          </li>
        ))}
      </ol>
      <p className="text-sm opacity-70">
        Earphones help. Speak in Hindi. Do not say any real personal details. No audio is saved.
      </p>
      <Button tone="primary" onClick={onStart}>
        Day {nextDay}: start
      </Button>
      {Object.keys(scores).length > 0 && <Button onClick={onRestart}>Start the story again</Button>}
    </section>
  );
}
