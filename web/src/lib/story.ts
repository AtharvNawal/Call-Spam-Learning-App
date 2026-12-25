// What the browser is allowed to know. Which caller is genuine stays on the server.
export const STORY = [
  { day: 1, caller: "Rohan" },
  { day: 2, caller: "Meera" },
  { day: 3, caller: "Rohan" },
  { day: 7, caller: "Rohan" },
] as const;

export type Scores = Record<number, number | null>;

const KEY = "scam-practice-progress";

export function loadScores(): Scores {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function saveScores(scores: Scores) {
  try {
    localStorage.setItem(KEY, JSON.stringify(scores));
  } catch {
    // private browsing: progress just isn't kept
  }
}
