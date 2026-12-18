import type { SongbookSong, SongbookSection } from "../data/songbook";
import { loadSongs, saveSongs } from "./songs";
import {
  parseChord,
  type KeyMode,
  type Song,
  type SongSection,
} from "./song-analysis";

function chordsFromSection(section: SongbookSection): string[] {
  const patterns: string[] = [];

  for (const line of section.lines) {
    if (line.type === "lyric") {
      const chords = Array.from(line.chordPro.matchAll(/\[([^\]]+)\]/g), (match) =>
        match[1].trim(),
      ).filter(Boolean);
      if (chords.length > 0) patterns.push(chords.join(" "));
    } else if (line.type === "chords") {
      const chords = line.text
        .split(/\s+/)
        .filter((token) => token && parseChord(token))
        .join(" ");
      if (chords) patterns.push(chords);
    }
  }

  // Evita repetir el mismo compás cuando una estrofa repite el mismo loop.
  return patterns.filter((pattern, index) => index === 0 || pattern !== patterns[index - 1]);
}

function keyFromSongbook(song: SongbookSong): {
  keyRoot: number | null;
  keyMode: KeyMode | null;
} {
  const parsed = parseChord(song.key);
  if (!parsed) return { keyRoot: null, keyMode: null };
  const minor = ["min", "min7", "m7b5", "dim", "dim7"].includes(parsed.family);
  return {
    keyRoot: parsed.rootPitch,
    keyMode: minor ? "minor" : "major",
  };
}

export function toSongLabSong(song: SongbookSong): Song {
  const sections: SongSection[] = song.sections
    .map((section) => {
      const chords = chordsFromSection(section).join(" | ");
      return { id: `${song.id}-${section.id}`, name: section.name, chords };
    })
    .filter((section) => section.chords.length > 0);

  return {
    id: `songbook-${song.id}`,
    title: song.title,
    artist: song.artist,
    ...keyFromSongbook(song),
    bpm: song.bpm,
    timeSignature: song.timeSignature,
    capo: song.capo,
    notes: [...song.notes, "Importada desde el Cancionero para analizar."].join(" · "),
    sections,
    updatedAt: Date.now(),
  };
}

export function importSongbookSongToSongLab(song: SongbookSong): Song {
  const songLabSong = toSongLabSong(song);
  const current = loadSongs();
  const next = [songLabSong, ...current.filter((item) => item.id !== songLabSong.id)];
  saveSongs(next.slice(0, 100));
  return songLabSong;
}

export function songbookIdFromSongLab(id: string): string | null {
  return id.startsWith("songbook-") ? id.slice("songbook-".length) : null;
}
