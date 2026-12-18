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

  it("keeps spacing between hanging chords at the end of a line", () => {
    const parsed = parseChordProLine("[Bm]suavemente [Em] [F#m]");
    const words = parsed.tokens.filter((token) => token.isWord);
    expect(words.map((word) => [word.text, word.chord])).toEqual([
      ["suavemente", "Bm"],
      ["", "Em"],
      ["", "F#m"],
    ]);
    const emIndex = parsed.tokens.findIndex((token) => token.chord === "Em");
    const fmIndex = parsed.tokens.findIndex((token) => token.chord === "F#m");
    expect(parsed.tokens.slice(emIndex, fmIndex).some((token) => !token.isWord)).toBe(true);
  });

  it("transposes bracketed chords", () => {
    expect(transposeChordProLine("[C]Hola [Am]mundo [Fm]", 2)).toBe(
      "[D]Hola [Bm]mundo [Gm]",
    );
  });
});
