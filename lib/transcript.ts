/** `en` is the line in English, for the languages that are checked through English. */
export type Line = { role: "user" | "bot"; content: string; en?: string };

/** What was said, without the marks that speech recognition adds for sounds, such as <uh> and <noise>. */
export function spoken(text: string): string {
  if (!text.includes("<")) return text.trim();
  const words = text
    .replace(/<[^<>]*(>|$)/g, " ")
    .replace(/\s+([,.?!।])/g, "$1")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.?!।]+/, "")
    .trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The SDK does not say whether a message is final. A message that repeats or
 * extends the previous one from the same speaker replaces it.
 */
export function addLine(lines: Line[], next: Line): Line[] {
  const content = next.content.trim();
  if (!content) return lines;
  const last = lines.at(-1);
  if (last?.role === next.role) {
    if (last.content.startsWith(content)) return lines;
    if (content.startsWith(last.content)) return [...lines.slice(0, -1), { role: next.role, content }];
  }
  return [...lines, { role: next.role, content }];
}
