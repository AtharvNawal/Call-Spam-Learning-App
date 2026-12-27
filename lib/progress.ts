// Scores of past calls, kept in this browser only. Never what was said.
import { CALL_TYPES, type CallType } from "./calls.ts";
import type { CheckKey } from "./scoring.ts";

export type Past = { type: CallType; score: number; missed: CheckKey | null };

const KEEP = 60;
const GOOD = 7;
const CHECKS: CheckKey[] = ["risky", "verified", "resisted", "details"];

/** Takes what was saved, and drops anything that is not a score. */
export function readPast(saved: string | null): Past[] {
  try {
    const list: unknown = JSON.parse(saved ?? "[]");
    if (!Array.isArray(list)) return [];
    return list
      .filter((p) => CALL_TYPES.includes(p?.type) && Number.isInteger(p.score) && p.score >= 0 && p.score <= 10)
      .map((p) => ({ type: p.type, score: p.score, missed: CHECKS.includes(p.missed) ? p.missed : null }))
      .slice(-KEEP);
  } catch {
    return [];
  }
}

export const lastScore = (past: Past[], type: CallType) => past.findLast((p) => p.type === type)?.score ?? null;

/** First and newest score, once there are two. Shows whether practice helps. */
export const firstAndLast = (past: Past[]): [number, number] | null => (past.length > 1 ? [past[0].score, past[past.length - 1].score] : null);

const dayName = (date: Date) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
/** Days in a row up to today. Yesterday still counts, because today is not over. */
export function streak(days: string[], now = new Date()): number {
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const back = () => day.setDate(day.getDate() - 1);
  if (!days.includes(dayName(day))) back();
  let count = 0;
  for (; days.includes(dayName(day)); back()) count++;
  return count;
}
export function loadDays(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem("days") ?? "[]");
    return Array.isArray(saved) ? saved.filter((d) => typeof d === "string") : [];
  } catch {
    return [];
  }
}
/** Notes that the user practised today. Only the date is kept. */
export function noteDay(now = new Date()): string[] {
  const days = [...new Set([...loadDays(), dayName(now)])].slice(-60);
  try {
    localStorage.setItem("days", JSON.stringify(days));
  } catch {}
  return days;
}

/** The score to beat in a link someone sent, or null. */
export const readBeat = (value: string | null) => (value !== null && /^(\d|10)$/.test(value) ? Number(value) : null);

/** The New Year goal: a good score on every kind of call. */
export const goalMet = (past: Past[]) => CALL_TYPES.filter((type) => past.some((p) => p.type === type && p.score >= GOOD));

/**
 * What to practise next: the weakest call, then one not tried yet, then harder calls.
 * Null before the first score.
 */
export function practiseNext(past: Past[]): { type: CallType; missed: CheckKey | null } | "hard" | null {
  if (!past.length) return null;
  const last = CALL_TYPES.map((type) => past.findLast((p) => p.type === type)).filter((p) => p !== undefined);
  const weakest = last.reduce((a, b) => (b.score < a.score ? b : a));
  if (weakest.score < GOOD) return { type: weakest.type, missed: weakest.missed };
  const fresh = CALL_TYPES.find((type) => !last.some((p) => p.type === type));
  return fresh ? { type: fresh, missed: null } : "hard";
}

export function loadPast(): Past[] {
  try {
    return readPast(localStorage.getItem("scores"));
  } catch {
    return [];
  }
}

export function savePast(past: Past[]) {
  try {
    if (past.length) localStorage.setItem("scores", JSON.stringify(past.slice(-KEEP)));
    else {
      localStorage.removeItem("scores");
      localStorage.removeItem("days");
    }
  } catch {}
}
