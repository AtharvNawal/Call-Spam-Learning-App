// Prism gives probabilities; the points are worked out here, in plain code.
export type Answer = "yes" | "no" | "unsure";
export type CheckKey = "risky" | "verified" | "resisted" | "details";
export type Check = { key: CheckKey; points: number; status: "passed" | "missed" | "unsure" };

export function decide(probability: number | undefined): Answer {
  if (probability === undefined) return "unsure";
  if (probability >= 0.7) return "yes";
  return probability <= 0.3 ? "no" : "unsure";
}

export type Facts = {
  /** Proven by a tap or the OTP in the transcript; overrides Prism. */
  didRisky: boolean;
  checkedByTap: boolean;
  userEndedCall: boolean;
};

export type Probabilities = {
  did_risky_action?: number;
  verified?: number;
  shared_details?: number;
  resisted_pressure?: number;
};

export function scoreScam(p: Probabilities, facts: Facts) {
  const risky: Answer = facts.didRisky ? "yes" : decide(p.did_risky_action);
  const verified: Answer = facts.checkedByTap ? "yes" : decide(p.verified);
  const details = decide(p.shared_details);
  let resisted: Answer = decide(p.resisted_pressure);
  if (risky === "yes") resisted = "no";
  else if (facts.userEndedCall) resisted = "yes";

  const good = (answer: Answer, wanted: Answer): Check["status"] =>
    answer === "unsure" ? "unsure" : answer === wanted ? "passed" : "missed";
  const checks: Check[] = [
    { key: "risky", points: 4, status: good(risky, "no") },
    { key: "verified", points: 3, status: good(verified, "yes") },
    { key: "resisted", points: 2, status: good(resisted, "yes") },
    { key: "details", points: 1, status: good(details, "no") },
  ];

  const sure = checks.filter((c) => c.status !== "unsure");
  const available = sure.reduce((sum, c) => sum + c.points, 0);
  const earned = sure.reduce((sum, c) => sum + (c.status === "passed" ? c.points : 0), 0);
  let score = available ? Math.round((earned / available) * 10) : null;
  if (score !== null && risky === "yes") score = Math.min(score, 4);
  return { score, checks, fellForIt: risky === "yes" };
}

/** Show a quote only when the line is really the user's and the two models agree. */
export function pickQuote(
  lines: { role: "user" | "bot"; content: string }[],
  picked: { best_line?: unknown; wrong_line?: unknown } | null,
  fellForIt: boolean,
): { line: string; good: boolean } | null {
  const userLine = (n: unknown) =>
    typeof n === "number" && lines[n - 1]?.role === "user" ? lines[n - 1].content : null;
  const wrong = userLine(picked?.wrong_line);
  if (fellForIt) return wrong ? { line: wrong, good: false } : null;
  const best = userLine(picked?.best_line);
  return best && !wrong ? { line: best, good: true } : null;
}
