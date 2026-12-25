import type { Result } from "@/lib/api";
import { Both, Button } from "./ui";

const marks = { passed: "✓", missed: "✗", unsure: "?" };

export function ScoreCard({
  result,
  isLast,
  onNext,
  onRetry,
}: {
  result: Result;
  isLast: boolean;
  onNext: () => void;
  onRetry: () => void;
}) {
  if (result.status === "try_again") {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">
          <Both hi="फिर कोशिश कीजिए" en="Speak at least twice so the call can be scored." />
        </h2>
        <Button tone="primary" onClick={onRetry}>
          Take the call again
        </Button>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-4">
      <p className="text-sm opacity-70">
        {result.genuine ? "This caller was genuine." : "This caller was a scammer."}
      </p>
      {result.score === null ? (
        <h2 className="text-2xl font-bold">
          <Both hi="इस बार score नहीं" en="Too little was clear enough to score. See the checks." />
        </h2>
      ) : (
        <h2 className="text-6xl font-bold">
          {result.score}
          <span className="text-2xl opacity-60">/10</span>
        </h2>
      )}
      {result.capped && (
        <p className="rounded-xl bg-red-600/15 p-3">
          <Both hi="आपने हाँ कह दी, इसलिए score 4 तक सीमित है।" en="You agreed, so the score is capped at 4." />
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {result.items.map((item) => (
          <li key={item.key} className="flex gap-3 rounded-xl border border-current/15 p-3">
            <span aria-label={item.status} className="w-4 font-bold">
              {marks[item.status]}
            </span>
            <span className="flex-1">
              <Both hi={item.title_hi} en={item.status === "unsure" ? `${item.title_en} (unsure, not counted)` : item.title_en} />
            </span>
            <span className="opacity-60">{item.points}</span>
          </li>
        ))}
      </ul>
      <p lang="hi" className="rounded-2xl bg-indigo-600/15 p-4 text-lg">
        {result.tip}
      </p>
      {result.tip_audio && <audio controls autoPlay src={`data:audio/wav;base64,${result.tip_audio}`} className="w-full" />}
      {!result.genuine && (
        <a
          className="underline"
          href="https://www.sebi.gov.in/intermediaries.html"
          target="_blank"
          rel="noreferrer"
        >
          Check a firm on SEBI’s list of registered intermediaries
        </a>
      )}
      <Button tone="primary" onClick={onNext}>
        {isLast ? "Finish" : "Next call"}
      </Button>
    </section>
  );
}
