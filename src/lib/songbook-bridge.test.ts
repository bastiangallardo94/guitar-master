import { describe, expect, it } from "vitest";
import { SONGBOOK_SONGS } from "../data/songbook";
import { toSongLabSong } from "./songbook-bridge";
import { analyseSong } from "./song-analysis";

describe("songbook -> Song Lab bridge", () => {
  it("converts La Calle es su Lugar into an analyzable song", () => {
    const source = SONGBOOK_SONGS.find((song) => song.id === "la-calle-es-su-lugar");
    expect(source).toBeDefined();
    const labSong = toSongLabSong(source!);
    expect(labSong.id).toBe("songbook-la-calle-es-su-lugar");
    expect(labSong.keyRoot).toBe(11);
    expect(labSong.keyMode).toBe("minor");
    const sectionNames = labSong.sections.map((section) => section.name);
    expect(sectionNames).toContain("Verso 1");
    expect(sectionNames).not.toContain("Solo de guitarra");
    const verse = labSong.sections.find((section) => section.name === "Verso 1");
    expect(verse?.chords).toBe("Bm A Em F#m");
    const analysis = analyseSong(labSong.sections, {
      rootPitch: labSong.keyRoot!,
      mode: labSong.keyMode!,
    });
    expect(analysis?.key.label).toBe("B menor");
    expect(analysis?.sections.length).toBe(labSong.sections.length);
  });

  it("keeps chords from all songbook songs", () => {
    for (const song of SONGBOOK_SONGS) {
      const labSong = toSongLabSong(song);
      expect(labSong.sections.length).toBeGreaterThan(0);
      expect(labSong.sections.every((section) => section.chords.length > 0)).toBe(true);
    }
  });
});
