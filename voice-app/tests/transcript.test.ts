import assert from "node:assert/strict";
import { test } from "node:test";
import { addLine, type Line } from "../lib/transcript.ts";

test("partial and repeated messages collapse into one line", () => {
  const messages: Line[] = [
    { role: "bot", content: "नमस्ते" },
    { role: "bot", content: "नमस्ते, मैं Rohan" },
    { role: "bot", content: "नमस्ते, मैं Rohan" },
    { role: "user", content: "  " },
    { role: "user", content: "नहीं" },
    { role: "bot", content: "क्यों?" },
    { role: "user", content: "नहीं" },
  ];
  assert.deepEqual(
    messages.reduce(addLine, []).map((l) => l.content),
    ["नमस्ते, मैं Rohan", "नहीं", "क्यों?", "नहीं"],
  );
});
