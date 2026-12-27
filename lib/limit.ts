// A courtesy limit on calls, kept in this browser and easy to bypass. It keeps one person from using up everyone's calls.
export const DAILY_LIMIT = 30; // a round of all six kinds takes 9
type Store = Pick<Storage, "getItem" | "setItem">;

function used(store: Store, today: string): number {
  const saved = JSON.parse(store.getItem("calls") ?? "{}");
  return saved.day === today && Number.isFinite(saved.count) ? saved.count : 0;
}

export function callsLeft(store?: Store, now = new Date()): number {
  try {
    return Math.max(0, DAILY_LIMIT - used(store ?? localStorage, now.toDateString()));
  } catch {
    return DAILY_LIMIT; // no storage, or it holds something else
  }
}

/** Only for a call in which the caller spoke. One that never started is free. */
export function countCall(store?: Store, now = new Date()) {
  const today = now.toDateString();
  try {
    const place = store ?? localStorage;
    place.setItem("calls", JSON.stringify({ day: today, count: used(place, today) + 1 }));
  } catch {}
}
