import { describe, expect, it } from "vitest";
import { parseChordProLine, transposeChordProLine } from "./chordpro";

describe("chordpro parser", () => {
  it("attaches chords to the next word and keeps trailing chords", () => {
    const parsed = parseChordProLine("[C]Hola [Am]mundo [F]");
    const words = parsed.tokens.filter((token) => token.isWord);
    expect(words.map((word) => [word.text, word.chord])).toEqual([
      ["Hola", "C"],
      ["mundo", "Am"],
      ["", "F"],
    ]);
    expect(parsed.hasWords).toBe(true);
  });

  it("transposes bracketed chords", () => {
    expect(transposeChordProLine("[C]Hola [Am]mundo [Fm]", 2)).toBe(
      "[D]Hola [Bm]mundo [Gm]",
    );
  });
});
