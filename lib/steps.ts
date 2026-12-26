// How far each screen is from the start. The browser's Back button follows these steps.
export type Place = { screen: string; day: number | null };

/** `day` is the position in the investment story, or null for a single call. */
export function depth({ screen, day }: Place): number {
  const start = day === null ? 2 : 3 + 2 * day; // the menu, or the day screen
  switch (screen) {
    case "start":
    case "code":
    case "language":
      return 0;
    case "profile":
      return 1;
    case "menu":
      return 2;
    case "day":
      return start;
    case "call":
    case "replay":
    case "timeline":
      return start + 2;
    default:
      return start + 1; // ring, declined, checking, result, problem
  }
}
