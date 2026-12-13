import { Chord, Interval, Note, Scale } from "tonal";
import { NOTE_NAMES } from "./music";

export type KeyMode = "major" | "minor" | "mixolydian" | "dorian";

export interface ParsedChord {
  raw: string;
  symbol: string;
  rootName: string;
  rootPitch: number;
  bassName: string | null;
  bassPitch: number | null;
  quality: string;
  family: QualityFamily;
  intervals: number[];
  notes: number[];
  noteNames: string[];
  hasSeventh: boolean;
}

export type QualityFamily =
  | "maj"
  | "min"
  | "dim"
  | "aug"
  | "sus"
  | "maj7"
  | "min7"
  | "dom7"
  | "m7b5"
  | "dim7"
  | "other";

interface KeyProfile {
  mode: KeyMode;
  label: string;
  degrees: number[];
  romans: string[];
  qualities: QualityFamily[];
  functions: string[];
}

const MAJOR: KeyProfile = {
  mode: "major",
  label: "mayor",
  degrees: [0, 2, 4, 5, 7, 9, 11],
  romans: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
  qualities: ["maj", "min", "min", "maj", "maj", "min", "dim"],
  functions: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Tónica", "Dominante"],
};

const MINOR: KeyProfile = {
  mode: "minor",
  label: "menor",
  degrees: [0, 2, 3, 5, 7, 8, 10],
  romans: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
  qualities: ["min", "dim", "maj", "min", "min", "maj", "maj"],
  functions: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Subdom.", "Dominante"],
};

const MIXOLYDIAN: KeyProfile = {
  mode: "mixolydian",
  label: "mixolidio",
  degrees: [0, 2, 4, 5, 7, 9, 10],
  romans: ["I", "ii", "iii°", "IV", "v", "vi", "VII"],
  qualities: ["maj", "min", "dim", "maj", "min", "min", "maj"],
  functions: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Subdom.", "Subdom."],
};

const DORIAN: KeyProfile = {
  mode: "dorian",
  label: "dórico",
  degrees: [0, 2, 3, 5, 7, 9, 10],
  romans: ["i", "ii", "III", "IV", "v", "vi°", "VII"],
  qualities: ["min", "min", "maj", "maj", "min", "dim", "maj"],
  functions: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Subdom.", "Subdom."],
};

const PROFILES = [MAJOR, MINOR, MIXOLYDIAN, DORIAN];
const CHROMATIC_ROMANS = ["I", "bII", "II", "bIII", "III", "IV", "#IV", "V", "bVI", "VI", "bVII", "VII"];
const DOMINANT_FAMILIES = new Set<QualityFamily>(["dom7", "maj"]);

export interface KeyCandidate {
  rootName: string;
  rootPitch: number;
  mode: KeyMode;
  label: string;
  score: number;
  confidence: number;
  profile: KeyProfile;
}

export interface AnalysedChord {
  chord: ParsedChord;
  roman: string;
  function: string;
  diatonic: boolean;
  explanation: string | null;
}

export interface SectionAnalysis {
  id: string;
  name: string;
  chords: AnalysedChord[];
  cadence: string | null;
  progressionName: string | null;
  nonDiatonic: AnalysedChord[];
}

export interface SongAnalysis {
  candidates: KeyCandidate[];
  key: KeyCandidate;
  sections: SectionAnalysis[];
  exceptions: { section: string; chord: string; roman: string; explanation: string }[];
  suggestedScale: string;
  relativeKey: string | null;
  summary: string;
}

export interface SongSection {
  id: string;
  name: string;
  chords: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  keyRoot: number | null;
  keyMode: KeyMode | null;
  bpm: number;
  timeSignature: string;
  capo: number;
  notes: string;
  sections: SongSection[];
  updatedAt: number;
}

function normalizeQuality(type: string): QualityFamily {
  const value = type.toLowerCase();
  if (value.includes("half-diminished")) return "m7b5";
  if (value.includes("diminished seventh")) return "dim7";
  if (value.includes("diminished")) return "dim";
  if (value.includes("augmented")) return "aug";
  if (value.includes("suspended")) return "sus";
  if (value.includes("minor seventh")) return "min7";
  if (value.includes("minor")) return "min";
  if (value.includes("dominant")) return "dom7";
  if (value.includes("major seventh")) return "maj7";
  if (value.includes("major")) return "maj";
  return "other";
}

export function parseChord(raw: string): ParsedChord | null {
  const cleaned = raw.trim();
  if (!cleaned || /^n\.?c\.?$/i.test(cleaned)) return null;
  const chord = Chord.get(cleaned);
  if (chord.empty) return null;
  const rootName = chord.tonic || cleaned.match(/^[A-G][#b]?/)?.[0] || "C";
  const rootPitch = Note.chroma(rootName);
  if (rootPitch === undefined) return null;
  const bassName = chord.bass || null;
  const bassPitch = bassName ? (Note.chroma(bassName) ?? null) : null;
  const intervals = chord.intervals
    .map((interval) => Interval.semitones(interval))
    .filter((value): value is number => typeof value === "number");
  const notes = chord.notes
    .map((note) => Note.chroma(note))
    .filter((value): value is number => typeof value === "number");

  return {
    raw: cleaned,
    symbol: chord.symbol || cleaned,
    rootName,
    rootPitch,
    bassName,
    bassPitch,
    quality: chord.type || chord.quality || "major",
    family: normalizeQuality(chord.type || chord.quality || "major"),
    intervals,
    notes,
    noteNames: chord.notes,
    hasSeventh: intervals.some((interval) => interval === 10 || interval === 11),
  };
}

export function parseChordLine(line: string): ParsedChord[] {
  const tokens = line
    .replace(/[|,;]/g, " ")
    .split(/\s+/)
    .map((token) => token.trim())
    .filter(Boolean);
  const chords: ParsedChord[] = [];
  for (const token of tokens) {
    if (token === "%") {
      const previous = chords[chords.length - 1];
      if (previous) chords.push(previous);
      continue;
    }
    const parsed = parseChord(token);
    if (parsed) chords.push(parsed);
  }
  return chords;
}

function qualityCompatible(expected: QualityFamily, actual: QualityFamily): boolean {
  if (expected === actual) return true;
  if (expected === "maj") {
    return ["maj", "maj7", "dom7", "sus", "other"].includes(actual);
  }
  if (expected === "min") {
    return ["min", "min7", "m7b5"].includes(actual);
  }
  if (expected === "dim") {
    return ["dim", "dim7", "m7b5"].includes(actual);
  }
  if (expected === "aug") {
    return ["aug", "other"].includes(actual);
  }
  return false;
}

function keyCandidates(chords: ParsedChord[]): KeyCandidate[] {
  if (chords.length === 0) return [];
  const candidates: KeyCandidate[] = [];

  for (let rootPitch = 0; rootPitch < 12; rootPitch += 1) {
    const rootName = NOTE_NAMES[rootPitch];
    for (const profile of PROFILES) {
      const pitchToDegree = new Map<number, number>();
      profile.degrees.forEach((degree, index) => {
        pitchToDegree.set((rootPitch + degree) % 12, index);
      });

      let score = 0;
      let diatonicMatches = 0;
      chords.forEach((chord, index) => {
        const interval = (chord.rootPitch - rootPitch + 12) % 12;
        const degree = pitchToDegree.get(chord.rootPitch);
        if (degree !== undefined) {
          score += 2.5;
          if (qualityCompatible(profile.qualities[degree], chord.family)) {
            score += 2;
            diatonicMatches += 1;
          }
          if (degree === 0) score += 1.4;
        } else if ([3, 5, 8, 10].includes(interval)) {
          // Préstamos modales frecuentes (bIII, iv, bVI, bVII).
          score += 0.55;
        }
        if (chord.bassPitch === rootPitch) score += 0.5;
        if (index === 0 && chord.rootPitch === rootPitch) score += 1.2;
      });

      // La coherencia del campo armónico pesa más que el último acorde.
      if (diatonicMatches === chords.length) score += 2.2;
      else if (diatonicMatches / chords.length >= 0.75) score += 0.4;

      const last = chords[chords.length - 1];
      const penultimate = chords[chords.length - 2];
      if (last?.rootPitch === rootPitch) score += 2;
      // Los modos son válidos, pero no deben ganar por defecto a una lectura
      // mayor/menor clara sin una razón armónica fuerte.
      if (profile.mode === "mixolydian" || profile.mode === "dorian") score -= 1.5;
      if (penultimate && last) {
        const penultimateInterval = (penultimate.rootPitch - rootPitch + 12) % 12;
        const lastInterval = (last.rootPitch - rootPitch + 12) % 12;
        if (penultimateInterval === 7 && lastInterval === 0) score += 3.2;
        if (penultimateInterval === 5 && lastInterval === 0) score += 1.2;
      }
      if (last && (last.rootPitch - rootPitch + 12) % 12 === 7) score += 0.7;

      const maxScore = chords.length * 5 + 8;
      const confidence = Math.min(99, Math.round((score / maxScore) * 100));
      candidates.push({
        rootName,
        rootPitch,
        mode: profile.mode,
        label: `${rootName} ${profile.label}`,
        score,
        confidence,
        profile,
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, 5);
}

function qualitySuffix(chord: ParsedChord): string {
  switch (chord.family) {
    case "dom7":
      return "7";
    case "maj7":
      return "maj7";
    case "min7":
      return "7";
    case "m7b5":
      return "ø7";
    case "dim7":
      return "°7";
    case "dim":
      return "°";
    case "aug":
      return "+";
    case "sus":
      return "sus";
    default:
      return "";
  }
}

function secondaryDominant(
  chord: ParsedChord,
  key: KeyCandidate,
): { roman: string; target: string } | null {
  if (!DOMINANT_FAMILIES.has(chord.family)) return null;
  const interval = (chord.rootPitch - key.rootPitch + 12) % 12;
  if (interval === 7 && chord.family === "dom7") return null;
  if (interval === key.profile.degrees[4]) return null;
  if (interval === 0 && chord.family === "maj") return null;

  for (let degree = 1; degree < 7; degree += 1) {
    const targetPitch = (key.rootPitch + key.profile.degrees[degree]) % 12;
    if ((targetPitch + 7) % 12 === chord.rootPitch) {
      return {
        roman: `${chord.family === "dom7" ? "V7" : "V"}/${key.profile.romans[degree]}`,
        target: key.profile.romans[degree],
      };
    }
  }
  return null;
}

function baseRoman(chord: ParsedChord, key: KeyCandidate): { roman: string; degree: number | null } {
  const interval = (chord.rootPitch - key.rootPitch + 12) % 12;
  const degree = key.profile.degrees.indexOf(interval);

  // Primero comprobamos si el acorde ya es diatónico con una calidad compatible.
  // Solo si no lo es buscamos dominantes secundarios.
  if (degree >= 0 && qualityCompatible(key.profile.qualities[degree], chord.family)) {
    let roman = key.profile.romans[degree];
    if (!roman.includes("°")) roman = roman + qualitySuffix(chord);
    else roman = roman.replace("°", qualitySuffix(chord) || "°");
    return { roman, degree };
  }

  const secondary = secondaryDominant(chord, key);
  if (secondary) return { roman: secondary.roman, degree: null };

  // Dominante mayor sobre el quinto grado en tonalidad menor (menor armónica).
  if (degree === 4 && DOMINANT_FAMILIES.has(chord.family)) {
    return { roman: `V${qualitySuffix(chord)}`, degree };
  }

  if (degree >= 0) {
    let roman = key.profile.romans[degree];
    if (["min", "min7", "m7b5", "dim", "dim7"].includes(chord.family)) {
      roman = roman.toLowerCase();
    }
    roman += qualitySuffix(chord);
    return { roman, degree };
  }

  let roman = CHROMATIC_ROMANS[interval];
  if (["min", "min7", "m7b5", "dim", "dim7"].includes(chord.family)) {
    roman = roman.toLowerCase();
  }
  roman += qualitySuffix(chord);
  return { roman, degree: null };
}

function analyseChord(chord: ParsedChord, key: KeyCandidate): AnalysedChord {
  const { roman, degree } = baseRoman(chord, key);
  const secondary = roman.includes("V/");
  const diatonic =
    degree !== null && qualityCompatible(key.profile.qualities[degree], chord.family);
  const fn = secondary
    ? "Dominante secundario"
    : degree !== null
      ? key.profile.functions[degree]
      : "Color / préstamo";

  let explanation: string | null = null;
  if (secondary) {
    explanation = `Dominante secundario de ${roman.split("/")[1]}.`;
  } else if (!diatonic && degree !== null) {
    explanation = "La fundamental es diatónica, pero la calidad no pertenece al campo armónico.";
  } else if (degree === null) {
    explanation = "Acorde fuera del campo armónico: puede ser préstamo modal o color.";
  }

  return { chord, roman, function: fn, diatonic, explanation };
}

function stripRoman(roman: string): string {
  return roman
    .replace(/^V7?\//, "")
    .replace(/(maj7|ø7|°7|7|sus|\+)$/, "")
    .replace("°", "");
}

function detectCadence(chords: AnalysedChord[]): string | null {
  if (chords.length < 2) return null;
  const last = stripRoman(chords[chords.length - 1].roman);
  const previous = stripRoman(chords[chords.length - 2].roman);
  if (["I", "i"].includes(last)) {
    if (["V", "v"].includes(previous)) return "Cadencia auténtica";
    if (["IV", "iv"].includes(previous)) return "Cadencia plagal";
  }
  if (["V", "v"].includes(last)) return "Semicadencia";
  if (["vi", "VI"].includes(last) && ["V", "v"].includes(previous)) {
    return "Cadencia rota";
  }
  return null;
}

function detectProgression(chords: AnalysedChord[]): string | null {
  const sequence = chords.map((chord) => stripRoman(chord.roman));
  const joined = sequence.join("-");
  const rotations = (base: string[]) =>
    base.map((_, index) => [...base.slice(index), ...base.slice(0, index)].join("-"));
  const pop = rotations(["I", "V", "vi", "IV"]);
  if (pop.includes(joined) && sequence.length === 4) return "Pop I–V–vi–IV";
  if (rotations(["I", "vi", "IV", "V"]).includes(joined) && sequence.length === 4) {
    return "Progresión de los 50 (I–vi–IV–V)";
  }
  if (joined.includes("ii-V-I")) return "Cadencia jazz ii–V–I";
  if (joined === "I-bVII-IV-I") return "Rock mixolidio (I–bVII–IV–I)";
  if (joined === "i-bVII-bVI-V" || joined === "i-VII-VI-V") return "Cadencia andaluza";
  if (sequence.length >= 12 && sequence.filter((item) => item === "I" || item === "i").length >= 4) {
    return "Blues de 12 compases";
  }
  if (joined === "I-IV-V" || joined === "I-IV-V7") return "Blues / rock básico (I–IV–V)";
  return null;
}

function relativeKeyName(key: KeyCandidate): string | null {
  if (key.mode === "major") {
    const minor = Note.transpose(key.rootName, "6M");
    return `${minor} menor (relativa)`;
  }
  if (key.mode === "minor") {
    const major = Note.transpose(key.rootName, "3m");
    return `${major} mayor (relativa)`;
  }
  return null;
}

function scaleName(key: KeyCandidate): string {
  const suffix =
    key.mode === "major"
      ? "mayor (jónica)"
      : key.mode === "minor"
        ? "menor natural (eólica)"
        : key.mode === "mixolydian"
          ? "mixolidia"
          : "dórica";
  return `${key.rootName} ${suffix}`;
}

export function analyseSong(
  sections: SongSection[],
  selectedKey?: { rootPitch: number; mode: KeyMode } | null,
): SongAnalysis | null {
  const parsedSections = sections.map((section) => ({
    section,
    chords: parseChordLine(section.chords),
  }));
  const allChords = parsedSections.flatMap((item) => item.chords);
  if (allChords.length === 0) return null;

  const candidates = keyCandidates(allChords);
  if (candidates.length === 0) return null;

  let key = candidates[0];
  if (selectedKey) {
    const match = candidates.find(
      (candidate) =>
        candidate.rootPitch === selectedKey.rootPitch && candidate.mode === selectedKey.mode,
    );
    if (match) key = match;
    else {
      const profile = PROFILES.find((item) => item.mode === selectedKey.mode) ?? MAJOR;
      key = {
        rootName: NOTE_NAMES[selectedKey.rootPitch],
        rootPitch: selectedKey.rootPitch,
        mode: selectedKey.mode,
        label: `${NOTE_NAMES[selectedKey.rootPitch]} ${profile.label}`,
        score: 0,
        confidence: 0,
        profile,
      };
    }
  }

  const analysedSections: SectionAnalysis[] = parsedSections.map(({ section, chords }) => {
    const analysed = chords.map((chord) => analyseChord(chord, key));
    return {
      id: section.id,
      name: section.name,
      chords: analysed,
      cadence: detectCadence(analysed),
      progressionName: detectProgression(analysed),
      nonDiatonic: analysed.filter((chord) => !chord.diatonic),
    };
  });

  const exceptions = analysedSections.flatMap((section) =>
    section.nonDiatonic.map((chord) => ({
      section: section.name,
      chord: chord.chord.symbol,
      roman: chord.roman,
      explanation: chord.explanation ?? "Fuera del campo armónico.",
    })),
  );

  const summaryParts = [
    analysedSections.find((section) => section.progressionName)?.progressionName,
    analysedSections.find((section) => section.cadence)?.cadence,
    exceptions.length > 0
      ? `${exceptions.length} ${exceptions.length === 1 ? "excepción" : "excepciones"}`
      : null,
  ].filter(Boolean);

  return {
    candidates,
    key,
    sections: analysedSections,
    exceptions,
    suggestedScale: scaleName(key),
    relativeKey: relativeKeyName(key),
    summary: summaryParts.join(" · "),
  };
}

export function transposeChordSymbol(symbol: string, semitones: number): string {
  const match = symbol.match(/^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/);
  if (!match) return symbol;
  const [, root, suffix, bass] = match;
  const rootName = Note.transpose(root, Interval.fromSemitones(semitones));
  const bassName = bass ? Note.transpose(bass, Interval.fromSemitones(semitones)) : null;
  return `${rootName}${suffix}${bassName ? `/${bassName}` : ""}`;
}

export function transposeChordLine(line: string, semitones: number): string {
  return line
    .split(/(\s+|\|)/)
    .map((part) => {
      if (!part.trim() || part === "|") return part;
      return parseChord(part) ? transposeChordSymbol(part, semitones) : part;
    })
    .join("");
}

export function capoShapeKey(rootName: string, capo: number): string {
  return Note.transpose(rootName, Interval.fromSemitones(-capo));
}

export function scaleNotesForMode(rootName: string, mode: KeyMode): string[] {
  const name =
    mode === "major"
      ? "major"
      : mode === "minor"
        ? "aeolian"
        : mode === "mixolydian"
          ? "mixolydian"
          : "dorian";
  return Scale.get(`${rootName} ${name}`).notes;
}

export function makeSongId(): string {
  return `song-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
