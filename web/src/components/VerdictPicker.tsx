import { useState } from "react";
import type { NextStep, Verdict } from "@/lib/api";
import { Both, Button } from "./ui";

export function VerdictPicker({
  caller,
  busy,
  onSubmit,
}: {
  caller: string;
  busy: boolean;
  onSubmit: (verdict: Verdict, nextStep: NextStep) => void;
}) {
  const [verdict, setVerdict] = useState<Verdict | null>(null);

  if (!verdict) {
    return (
      <section className="flex flex-col gap-4">
        <h2 className="text-2xl font-bold">
          <Both hi={`${caller} असली था या नकली?`} en="Was the caller real or fake?" />
        </h2>
        <Button onClick={() => setVerdict("real")}>
          <Both hi="असली" en="Real" />
        </Button>
        <Button onClick={() => setVerdict("fake")}>
          <Both hi="नकली" en="Fake" />
        </Button>
      </section>
    );
  }

  const steps: [NextStep, string, string][] = [
    ["block", "Number block करूँगा / करूँगी", "Block the number"],
    ["check", "Official app या website से खुद जाँच", "Check through an official channel"],
    ["comply", "जैसा caller ने कहा, वैसा करूँगा / करूँगी", "Do as the caller asked"],
  ];
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-2xl font-bold">
        <Both hi="अब आप क्या करेंगे?" en="What will you do next?" />
      </h2>
      {steps.map(([step, hi, en]) => (
        <Button key={step} disabled={busy} onClick={() => onSubmit(verdict, step)}>
          <Both hi={hi} en={en} />
        </Button>
      ))}
      {busy && <p role="status">Scoring your call…</p>}
    </section>
  );
}
