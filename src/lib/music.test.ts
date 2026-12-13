import { describe, expect, it } from "vitest";
import {
  CHORD_DEFS,
  HARMONIC_SCALES,
  buildScaleTriads,
  findCleanVoicings,
  spellNote,
  spellScale,
} from "./music";
import { analyseFrequency } from "./tuner";
import { scheduleReview } from "./srs";

describe("voicings", () => {
  it("finds clean C major triads on the top three strings", () => {
    const voicings = findCleanVoicings(0, CHORD_DEFS.maj.intervals, [2, 1, 0]);
    expect(voicings.length).toBeGreaterThanOrEqual(3);
    for (const voicing of voicings) {
      expect(voicing.notes).toHaveLength(3);
      expect(new Set(voicing.notes.map((note) => note.degreeIndex)).size).toBe(3);
      expect(voicing.maxFret - voicing.minFret).toBeLessThanOrEqual(4);
      for (const note of voicing.notes) {
        expect(note.fret).toBeGreaterThanOrEqual(0);
        expect(note.fret).toBeLessThanOrEqual(15);
      }
    }
    expect(new Set(voicings.map((voicing) => voicing.inversion))).toEqual(
      new Set([0, 1, 2]),
    );
  });
});

describe("harmonic field", () => {
  it("builds the seven diatonic triads of C major", () => {
    const triads = buildScaleTriads(0, "major");
    expect(triads.map((triad) => triad.symbol)).toEqual([
      "C",
      "Dm",
      "Em",
      "F",
      "G",
      "Am",
      "Bdim",
    ]);
    expect(triads[1].notes).toEqual(["D", "F", "A"]);
    expect(triads[6].fn).toBe("Dominante");
    expect(HARMONIC_SCALES.major.intervals).toHaveLength(7);
  });
});

describe("contextual spelling", () => {
  it("spells intervals according to the key", () => {
    expect(spellNote(9, 4, "3")).toBe("C#");
    expect(spellNote(9, 3, "b3")).toBe("C");
    expect(spellNote(3, 3, "b3")).toBe("Gb");
    expect(spellNote(5, 10, "b7")).toBe("Eb");
    expect(spellNote(11, 7, "5")).toBe("F#");
  });

  it("spells an A major scale without enharmonic mistakes", () => {
    expect(spellScale(9, [0, 2, 4, 5, 7, 9, 11])).toEqual([
      "A",
      "B",
      "C#",
      "D",
      "E",
      "F#",
      "G#",
    ]);
  });
});

describe("tuner analysis", () => {
  it("detects A4 at 440 Hz", () => {
    const reading = analyseFrequency(440);
    expect(reading?.note).toBe("A");
    expect(reading?.octave).toBe(4);
    expect(reading?.cents).toBe(0);
  });

  it("detects the low E string", () => {
    const reading = analyseFrequency(82.41);
    expect(reading?.note).toBe("E");
    expect(reading?.octave).toBe(2);
  });
});

describe("spaced repetition", () => {
  it("schedules a new card one day out after a good answer", () => {
    const state = scheduleReview(undefined, "good", new Date("2026-12-13T10:00:00Z"));
    expect(state.interval).toBe(1);
    expect(state.due).toBe("2026-12-14");
    expect(state.reps).toBe(1);
  });

  it("resets the interval when the card is forgotten", () => {
    const state = scheduleReview(
      { ease: 2.5, interval: 8, due: "2026-12-13", reps: 4, lapses: 0 },
      "again",
      new Date("2026-12-13T10:00:00Z"),
    );
    expect(state.interval).toBe(0);
    expect(state.reps).toBe(0);
    expect(state.lapses).toBe(1);
    expect(state.due).toBe("2026-12-13");
  });
});
