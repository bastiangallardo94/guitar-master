import { describe, expect, it } from "vitest";
import {
  analyseSong,
  capoShapeKey,
  parseChord,
  transposeChordLine,
  transposeChordSymbol,
} from "./song-analysis";

function analyse(chords: string) {
  return analyseSong([{ id: "test", name: "Test", chords }]);
}

describe("song analysis", () => {
  it("parses chord symbols and slash bass", () => {
    const chord = parseChord("C/E");
    expect(chord?.rootName).toBe("C");
    expect(chord?.bassName).toBe("E");
    expect(chord?.family).toBe("maj");
  });

  it("detects C major and its roman numerals", () => {
    const analysis = analyse("C G Am F");
    expect(analysis?.key.label).toBe("C mayor");
    expect(analysis?.sections[0].chords.map((chord) => chord.roman)).toEqual([
      "I",
      "V",
      "vi",
      "IV",
    ]);
    expect(analysis?.sections[0].progressionName).toBe("Pop I–V–vi–IV");
    expect(analysis?.relativeKey).toContain("A menor");
  });

  it("detects mixolydian in D-C-G-D", () => {
    const analysis = analyse("D C G D");
    expect(analysis?.key.mode).toBe("mixolydian");
    expect(analysis?.sections[0].chords.map((chord) => chord.roman)).toEqual([
      "I",
      "VII",
      "IV",
      "I",
    ]);
  });

  it("marks borrowed chords as exceptions", () => {
    const analysis = analyse("C G Am Fm");
    expect(analysis?.exceptions.some((exception) => exception.chord === "Fm")).toBe(true);
    expect(analysis?.sections[0].chords.find((chord) => chord.chord.symbol === "Fm")?.roman).toBe(
      "iv",
    );
  });

  it("detects an authentic cadence", () => {
    const analysis = analyse("Dm7 G7 Cmaj7");
    expect(analysis?.sections[0].cadence).toBe("Cadencia auténtica");
  });

  it("transposes chords and calculates capo shapes", () => {
    expect(transposeChordSymbol("C/E", 2)).toBe("D/F#");
    expect(transposeChordSymbol("Am7", -2)).toBe("Gm7");
    expect(transposeChordLine("C | Am7 | F", 2)).toBe("D | Bm7 | G");
    expect(capoShapeKey("C", 2)).toBe("Bb");
  });
});
