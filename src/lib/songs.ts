import { makeSongId, type Song } from "./song-analysis";

const SONGS_KEY = "guitar-master:songs:v2";

function section(name: string, chords: string) {
  return { id: makeSongId(), name, chords };
}

export const SAMPLE_SONGS: Song[] = [
  {
    id: "sample-pop",
    title: "Progresión pop en C",
    artist: "Ejemplo de estudio",
    keyRoot: 0,
    keyMode: "major",
    bpm: 92,
    timeSignature: "4/4",
    capo: 0,
    notes: "Trabaja el loop I–V–vi–IV y después improvisa con C mayor / A menor.",
    sections: [
      section("Verso", "C | G | Am | F"),
      section("Estribillo", "F | G | C | Am"),
    ],
    updatedAt: Date.now(),
  },
  {
    id: "sample-blues",
    title: "Blues en A",
    artist: "Ejemplo de estudio",
    keyRoot: 9,
    keyMode: "major",
    bpm: 80,
    timeSignature: "4/4",
    capo: 0,
    notes: "Blues de 12 compases. Prueba la escala de blues de A y las notas guía de cada acorde.",
    sections: [
      section(
        "12 compases",
        "A7 | D7 | A7 | A7 | D7 | D7 | A7 | A7 | E7 | D7 | A7 | E7",
      ),
    ],
    updatedAt: Date.now(),
  },
  {
    id: "sample-andaluza",
    title: "Cadencia andaluza en Am",
    artist: "Ejemplo de estudio",
    keyRoot: 9,
    keyMode: "minor",
    bpm: 88,
    timeSignature: "4/4",
    capo: 0,
    notes: "i–bVII–bVI–V. Prueba A menor armónica para el E7 y A menor natural para el resto.",
    sections: [section("Loop", "Am | G | F | E7")],
    updatedAt: Date.now(),
  },
  {
    id: "sample-dorian",
    title: "Vamp dórico",
    artist: "Ejemplo de estudio",
    keyRoot: 2,
    keyMode: "dorian",
    bpm: 96,
    timeSignature: "4/4",
    capo: 0,
    notes: "Dm7–G7. Analiza el centro tonal y prueba D dórico y D menor natural.",
    sections: [section("Vamp", "Dm7 | G7 | Dm7 | G7")],
    updatedAt: Date.now(),
  },
];

export function createBlankSong(): Song {
  return {
    id: makeSongId(),
    title: "Canción sin título",
    artist: "",
    keyRoot: null,
    keyMode: null,
    bpm: 90,
    timeSignature: "4/4",
    capo: 0,
    notes: "",
    sections: [section("Verso", "C | G | Am | F")],
    updatedAt: Date.now(),
  };
}

export function loadSongs(): Song[] {
  try {
    const raw = localStorage.getItem(SONGS_KEY);
    if (!raw) return SAMPLE_SONGS;
    const parsed = JSON.parse(raw) as Song[];
    if (!Array.isArray(parsed)) return SAMPLE_SONGS;
    return parsed
      .filter((song) => song && typeof song.id === "string" && Array.isArray(song.sections))
      .map((song) => ({
        ...createBlankSong(),
        ...song,
        sections: song.sections.map((item) => ({
          id: item.id || makeSongId(),
          name: item.name || "Sección",
          chords: item.chords || "",
        })),
      }));
  } catch {
    return SAMPLE_SONGS;
  }
}

export function saveSongs(songs: Song[]): void {
  try {
    localStorage.setItem(SONGS_KEY, JSON.stringify(songs));
  } catch {
    /* ignore */
  }
}
