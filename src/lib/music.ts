/**
 * Music theory helpers shared by the labs.
 * Strings are indexed 0..5 from the high e (top of the diagrams) to the low E.
 */

export const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "Eb",
  "E",
  "F",
  "F#",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

export const NOTES_SHARP = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
] as const;

export const NOTES_FLAT = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

export const NOTE_BUTTON_LABELS = [
  "C",
  "C# / Db",
  "D",
  "D# / Eb",
  "E",
  "F",
  "F# / Gb",
  "G",
  "G# / Ab",
  "A",
  "A# / Bb",
  "B",
] as const;

export const NATURAL_FLAGS = [
  true,
  false,
  true,
  false,
  true,
  true,
  false,
  true,
  false,
  true,
  false,
  true,
] as const;

export const STRING_TUNING = [4, 11, 7, 2, 9, 4] as const;
export const STRING_LABELS = ["e", "B", "G", "D", "A", "E"] as const;
export const STRING_NAMES = [
  "e (1ª)",
  "B (2ª)",
  "G (3ª)",
  "D (4ª)",
  "A (5ª)",
  "E (6ª)",
] as const;

export const NUM_FRETS = 15;

export const ROLE_COLORS = {
  root: "#dc2626",
  chord: "#059669",
  scale: "#2563eb",
  blue: "#7c3aed",
} as const;

export type Role = keyof typeof ROLE_COLORS;

export interface Pattern {
  id: string;
  name: string;
  intervals: number[];
  labels: Record<number, string>;
  roles: Record<number, Role>;
}

const pattern = (
  id: string,
  name: string,
  intervals: number[],
  labels: Record<number, string>,
  roles: Record<number, Role>,
): Pattern => ({ id, name, intervals, labels, roles });

export const PATTERNS: Record<string, Pattern> = {
  octaves: pattern("octaves", "Solo Raíz y Octavas", [0], { 0: "R" }, { 0: "root" }),
  triad_maj: pattern(
    "triad_maj",
    "Tríada Mayor",
    [0, 4, 7],
    { 0: "R", 4: "3", 7: "5" },
    { 0: "root", 4: "chord", 7: "chord" },
  ),
  triad_min: pattern(
    "triad_min",
    "Tríada Menor",
    [0, 3, 7],
    { 0: "R", 3: "b3", 7: "5" },
    { 0: "root", 3: "chord", 7: "chord" },
  ),
  arp_maj7: pattern(
    "arp_maj7",
    "Arpegio Maj7",
    [0, 4, 7, 11],
    { 0: "R", 4: "3", 7: "5", 11: "7" },
    { 0: "root", 4: "chord", 7: "chord", 11: "blue" },
  ),
  arp_dom7: pattern(
    "arp_dom7",
    "Arpegio Dominante 7",
    [0, 4, 7, 10],
    { 0: "R", 4: "3", 7: "5", 10: "b7" },
    { 0: "root", 4: "chord", 7: "chord", 10: "blue" },
  ),
  arp_min7: pattern(
    "arp_min7",
    "Arpegio Menor 7",
    [0, 3, 7, 10],
    { 0: "R", 3: "b3", 7: "5", 10: "b7" },
    { 0: "root", 3: "chord", 7: "chord", 10: "blue" },
  ),
  penta_min: pattern(
    "penta_min",
    "Escala Pentatónica Menor",
    [0, 3, 5, 7, 10],
    { 0: "R", 3: "b3", 5: "4", 7: "5", 10: "b7" },
    { 0: "root", 3: "chord", 5: "scale", 7: "chord", 10: "scale" },
  ),
  blues: pattern(
    "blues",
    "Escala de Blues (con b5)",
    [0, 3, 5, 6, 7, 10],
    { 0: "R", 3: "b3", 5: "4", 6: "b5", 7: "5", 10: "b7" },
    { 0: "root", 3: "chord", 5: "scale", 6: "blue", 7: "chord", 10: "scale" },
  ),
  penta_maj: pattern(
    "penta_maj",
    "Escala Pentatónica Mayor",
    [0, 2, 4, 7, 9],
    { 0: "R", 2: "2", 4: "3", 7: "5", 9: "6" },
    { 0: "root", 2: "scale", 4: "chord", 7: "chord", 9: "scale" },
  ),
  major: pattern(
    "major",
    "Escala Mayor (Jónica)",
    [0, 2, 4, 5, 7, 9, 11],
    { 0: "R", 2: "2", 4: "3", 5: "4", 7: "5", 9: "6", 11: "7" },
    { 0: "root", 2: "scale", 4: "chord", 5: "scale", 7: "chord", 9: "scale", 11: "scale" },
  ),
  minor_nat: pattern(
    "minor_nat",
    "Escala Menor Natural (Eólica)",
    [0, 2, 3, 5, 7, 8, 10],
    { 0: "R", 2: "2", 3: "b3", 5: "4", 7: "5", 8: "b6", 10: "b7" },
    { 0: "root", 2: "scale", 3: "chord", 5: "scale", 7: "chord", 8: "scale", 10: "scale" },
  ),
  minor_harm: pattern(
    "minor_harm",
    "Escala Menor Armónica",
    [0, 2, 3, 5, 7, 8, 11],
    { 0: "R", 2: "2", 3: "b3", 5: "4", 7: "5", 8: "b6", 11: "7" },
    { 0: "root", 2: "scale", 3: "chord", 5: "scale", 7: "chord", 8: "scale", 11: "blue" },
  ),
  minor_mel: pattern(
    "minor_mel",
    "Escala Menor Melódica",
    [0, 2, 3, 5, 7, 9, 11],
    { 0: "R", 2: "2", 3: "b3", 5: "4", 7: "5", 9: "6", 11: "7" },
    { 0: "root", 2: "scale", 3: "chord", 5: "scale", 7: "chord", 9: "blue", 11: "blue" },
  ),
  dorian: pattern(
    "dorian",
    "Modo Dórico",
    [0, 2, 3, 5, 7, 9, 10],
    { 0: "R", 2: "2", 3: "b3", 5: "4", 7: "5", 9: "6", 10: "b7" },
    { 0: "root", 2: "scale", 3: "chord", 5: "scale", 7: "chord", 9: "blue", 10: "scale" },
  ),
  phrygian: pattern(
    "phrygian",
    "Modo Frigio",
    [0, 1, 3, 5, 7, 8, 10],
    { 0: "R", 1: "b2", 3: "b3", 5: "4", 7: "5", 8: "b6", 10: "b7" },
    { 0: "root", 1: "blue", 3: "chord", 5: "scale", 7: "chord", 8: "scale", 10: "scale" },
  ),
  lydian: pattern(
    "lydian",
    "Modo Lidio",
    [0, 2, 4, 6, 7, 9, 11],
    { 0: "R", 2: "2", 4: "3", 6: "#4", 7: "5", 9: "6", 11: "7" },
    { 0: "root", 2: "scale", 4: "chord", 6: "blue", 7: "chord", 9: "scale", 11: "scale" },
  ),
  mixolydian: pattern(
    "mixolydian",
    "Modo Mixolidio",
    [0, 2, 4, 5, 7, 9, 10],
    { 0: "R", 2: "2", 4: "3", 5: "4", 7: "5", 9: "6", 10: "b7" },
    { 0: "root", 2: "scale", 4: "chord", 5: "scale", 7: "chord", 9: "scale", 10: "blue" },
  ),
};

export const PATTERN_GROUPS = [
  {
    label: "Mapeo del Mástil",
    keys: ["octaves", "triad_maj", "triad_min", "arp_maj7", "arp_dom7", "arp_min7"],
  },
  {
    label: "Escalas Esenciales",
    keys: ["penta_min", "blues", "penta_maj", "major", "minor_nat", "minor_harm", "minor_mel"],
  },
  { label: "Modos Griegos", keys: ["dorian", "phrygian", "lydian", "mixolydian"] },
] as const;

export function pitchAt(string: number, fret: number): number {
  return (STRING_TUNING[string] + fret) % 12;
}

export function labelFor(pitch: number, preferFlats = false): string {
  return preferFlats ? NOTES_FLAT[pitch] : NOTES_SHARP[pitch];
}

export interface IntervalInfo {
  semitones: number;
  short: string;
  name: string;
  character: string;
  reference: string;
}

export const INTERVALS: IntervalInfo[] = [
  {
    semitones: 0,
    short: "R",
    name: "Unísono / Raíz",
    character: "Reposo absoluto, centro de gravedad.",
    reference: "La misma nota repetida.",
  },
  {
    semitones: 1,
    short: "b2",
    name: "Segunda menor",
    character: "Tensión extrema, oscura, suspenso.",
    reference: "Tiburón (Jaws).",
  },
  {
    semitones: 2,
    short: "2",
    name: "Segunda mayor",
    character: "Movimiento natural, paso melódico.",
    reference: "Happy Birthday.",
  },
  {
    semitones: 3,
    short: "b3",
    name: "Tercera menor",
    character: "Triste, introspectiva, rock/blues.",
    reference: "Smoke on the Water.",
  },
  {
    semitones: 4,
    short: "3",
    name: "Tercera mayor",
    character: "Alegre, brillante, abierta.",
    reference: "Oh When the Saints.",
  },
  {
    semitones: 5,
    short: "4",
    name: "Cuarta justa",
    character: "Suspendida, épica, pide resolver.",
    reference: "Marcha Nupcial.",
  },
  {
    semitones: 6,
    short: "b5",
    name: "Tritono",
    character: "Inestable, bluesy, jazz.",
    reference: "The Simpsons.",
  },
  {
    semitones: 7,
    short: "5",
    name: "Quinta justa",
    character: "Potente, neutra, soporte estructural.",
    reference: "Star Wars.",
  },
  {
    semitones: 8,
    short: "b6",
    name: "Sexta menor",
    character: "Dramática, melancólica, cinematográfica.",
    reference: "The Entertainer.",
  },
  {
    semitones: 9,
    short: "6",
    name: "Sexta mayor",
    character: "Dulce, cálida, soul/country.",
    reference: "My Bonnie Lies Over the Ocean.",
  },
  {
    semitones: 10,
    short: "b7",
    name: "Séptima menor",
    character: "Bluesy, dominante, empuja a resolver.",
    reference: "Somewhere (West Side Story).",
  },
  {
    semitones: 11,
    short: "7",
    name: "Séptima mayor",
    character: "Soñadora, nostálgica, sofisticada.",
    reference: "Take On Me.",
  },
  {
    semitones: 12,
    short: "8",
    name: "Octava justa",
    character: "La misma nota a doble frecuencia.",
    reference: "Somewhere Over the Rainbow.",
  },
];

export function intervalBySemitones(semitones: number): IntervalInfo {
  return INTERVALS.find((interval) => interval.semitones === semitones) ?? INTERVALS[0];
}

/* ------------------------------------------------------------------ */
/* Chords & inversions                                                */
/* ------------------------------------------------------------------ */

export interface ChordDef {
  id: string;
  name: string;
  size: 3 | 4;
  intervals: number[];
  labels: string[];
}

export const CHORD_DEFS: Record<string, ChordDef> = {
  maj: { id: "maj", name: "Mayor", size: 3, intervals: [0, 4, 7], labels: ["R", "3", "5"] },
  min: { id: "min", name: "Menor", size: 3, intervals: [0, 3, 7], labels: ["R", "b3", "5"] },
  dim: { id: "dim", name: "Disminuido", size: 3, intervals: [0, 3, 6], labels: ["R", "b3", "b5"] },
  aug: { id: "aug", name: "Aumentado", size: 3, intervals: [0, 4, 8], labels: ["R", "3", "#5"] },
  sus2: { id: "sus2", name: "Sus2", size: 3, intervals: [0, 2, 7], labels: ["R", "2", "5"] },
  sus4: { id: "sus4", name: "Sus4", size: 3, intervals: [0, 5, 7], labels: ["R", "4", "5"] },
  maj7: {
    id: "maj7",
    name: "Mayor 7 (Maj7)",
    size: 4,
    intervals: [0, 4, 7, 11],
    labels: ["R", "3", "5", "7"],
  },
  dom7: {
    id: "dom7",
    name: "Dominante 7 (7)",
    size: 4,
    intervals: [0, 4, 7, 10],
    labels: ["R", "3", "5", "b7"],
  },
  min7: {
    id: "min7",
    name: "Menor 7 (m7)",
    size: 4,
    intervals: [0, 3, 7, 10],
    labels: ["R", "b3", "5", "b7"],
  },
  m7b5: {
    id: "m7b5",
    name: "Semidism. (m7b5)",
    size: 4,
    intervals: [0, 3, 6, 10],
    labels: ["R", "b3", "b5", "b7"],
  },
  dim7: {
    id: "dim7",
    name: "Dism. 7 (dim7)",
    size: 4,
    intervals: [0, 3, 6, 9],
    labels: ["R", "b3", "b5", "bb7"],
  },
  mmaj7: {
    id: "mmaj7",
    name: "Menor Maj7",
    size: 4,
    intervals: [0, 3, 7, 11],
    labels: ["R", "b3", "5", "7"],
  },
  maj6: {
    id: "maj6",
    name: "Sexta Mayor (6)",
    size: 4,
    intervals: [0, 4, 7, 9],
    labels: ["R", "3", "5", "6"],
  },
  min6: {
    id: "min6",
    name: "Menor Sexta (m6)",
    size: 4,
    intervals: [0, 3, 7, 9],
    labels: ["R", "b3", "5", "6"],
  },
};

export interface StringSetOption {
  value: string;
  label: string;
}

export const STRING_SETS_3: StringSetOption[] = [
  { value: "2,1,0", label: "Cuerdas 1-2-3 (e - B - G) · Agudas" },
  { value: "3,2,1", label: "Cuerdas 2-3-4 (B - G - D) · Medias-Agudas" },
  { value: "4,3,2", label: "Cuerdas 3-4-5 (G - D - A) · Medias-Graves" },
  { value: "5,4,3", label: "Cuerdas 4-5-6 (D - A - E) · Graves" },
  { value: "all", label: "Todas las Cuerdas (Mapa Completo)" },
];

export const STRING_SETS_4: StringSetOption[] = [
  { value: "3,2,1,0", label: "Cuerdas 1-2-3-4 (e - B - G - D) · Drop 2 Agudas" },
  { value: "4,3,2,1", label: "Cuerdas 2-3-4-5 (B - G - D - A) · Drop 2 Medias" },
  { value: "5,4,3,2", label: "Cuerdas 3-4-5-6 (G - D - A - E) · Drop 2 Graves" },
  { value: "5,3,2,1", label: "Cuerdas 2-3-4-6 (B - G - D - E) · Drop 3 (Bajo 6ª)" },
  { value: "4,2,1,0", label: "Cuerdas 1-2-3-5 (e - B - G - A) · Drop 3 (Bajo 5ª)" },
  { value: "all", label: "Todas las Cuerdas (Mapa Completo)" },
];

export const INV_NAMES_SHORT = ["Fund.", "1ª Inv", "2ª Inv", "3ª Inv"];
export const INV_NAMES_LONG = [
  "Posición Fundamental",
  "1ª Inversión",
  "2ª Inversión",
  "3ª Inversión",
];

export interface VoicingNote {
  string: number;
  fret: number;
  degreeIndex: number;
  interval: number;
  pitch: number;
}

export interface Voicing {
  notes: VoicingNote[];
  inversion: number;
  bassNote: VoicingNote;
  minFret: number;
  maxFret: number;
  span: number;
}

export function findCleanVoicings(
  root: number,
  intervals: number[],
  stringSet: number[],
): Voicing[] {
  const chordSize = intervals.length;
  const candidatesPerString = stringSet.map((string) => {
    const candidates: VoicingNote[] = [];
    for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
      const pitch = pitchAt(string, fret);
      const interval = (pitch - root + 12) % 12;
      const degreeIndex = intervals.indexOf(interval);
      if (degreeIndex !== -1) {
        candidates.push({ string, fret, degreeIndex, interval, pitch });
      }
    }
    return candidates;
  });

  const raw: Voicing[] = [];

  const backtrack = (index: number, current: VoicingNote[]) => {
    if (index === stringSet.length) {
      const degreeSet = new Set(current.map((note) => note.degreeIndex));
      if (degreeSet.size !== chordSize) return;
      const frets = current.map((note) => note.fret);
      const fretted = frets.filter((fret) => fret > 0);
      let span = 0;
      if (fretted.length > 0) {
        const min = Math.min(...fretted);
        const max = Math.max(...fretted);
        span = max - min;
        if (span > 4) return;
        if (frets.includes(0) && max > 4) return;
      }
      const bassNote = current.reduce((acc, note) => (note.string > acc.string ? note : acc));
      raw.push({
        notes: [...current].sort((a, b) => b.string - a.string),
        inversion: bassNote.degreeIndex,
        bassNote,
        minFret: Math.min(...frets),
        maxFret: Math.max(...frets),
        span,
      });
      return;
    }
    for (const candidate of candidatesPerString[index]) {
      backtrack(index + 1, [...current, candidate]);
    }
  };

  backtrack(0, []);

  const bestByKey = new Map<string, Voicing>();
  for (const voicing of raw) {
    const key = `${voicing.bassNote.fret}-${voicing.inversion}`;
    const existing = bestByKey.get(key);
    if (!existing || voicing.span < existing.span) bestByKey.set(key, voicing);
  }
  return Array.from(bestByKey.values()).sort(
    (a, b) => a.minFret - b.minFret || a.maxFret - b.maxFret,
  );
}

/* ------------------------------------------------------------------ */
/* Harmonized triads                                                  */
/* ------------------------------------------------------------------ */

export interface HarmonicScale {
  id: string;
  name: string;
  intervals: number[];
  funcs: string[];
}

export const HARMONIC_SCALES: Record<string, HarmonicScale> = {
  major: {
    id: "major",
    name: "Escala Mayor",
    intervals: [0, 2, 4, 5, 7, 9, 11],
    funcs: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Tónica", "Dominante"],
  },
  minor_nat: {
    id: "minor_nat",
    name: "Menor Natural",
    intervals: [0, 2, 3, 5, 7, 8, 10],
    funcs: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Subdom.", "Dominante"],
  },
  minor_harm: {
    id: "minor_harm",
    name: "Menor Armónica",
    intervals: [0, 2, 3, 5, 7, 8, 11],
    funcs: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Subdom.", "Dominante"],
  },
  minor_mel: {
    id: "minor_mel",
    name: "Menor Melódica",
    intervals: [0, 2, 3, 5, 7, 9, 11],
    funcs: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Tónica", "Dominante"],
  },
  dorian: {
    id: "dorian",
    name: "Modo Dórico",
    intervals: [0, 2, 3, 5, 7, 9, 10],
    funcs: ["Tónica", "Subdom.", "Tónica", "Subdom.", "Dominante", "Subdom.", "Dominante"],
  },
  mixolydian: {
    id: "mixolydian",
    name: "Modo Mixolidio",
    intervals: [0, 2, 4, 5, 7, 9, 10],
    funcs: ["Tónica", "Subdom.", "Dominante", "Subdom.", "Tónica", "Tónica", "Subdom."],
  },
};

const ROMAN_BASE = ["I", "II", "III", "IV", "V", "VI", "VII"];

export interface ScaleTriad {
  degree: number;
  roman: string;
  symbol: string;
  quality: string;
  rootPitch: number;
  intervals: number[];
  labels: string[];
  notes: string[];
  fn: string;
  fnClass: "fn-tonic" | "fn-subdom" | "fn-dom";
}

export function buildScaleTriads(keyRoot: number, scaleId: string): ScaleTriad[] {
  const scale = HARMONIC_SCALES[scaleId];
  const intervals = scale.intervals;

  return intervals.map((rootOffset, degree) => {
    const thirdOffset = intervals[(degree + 2) % 7];
    const fifthOffset = intervals[(degree + 4) % 7];
    const thirdSize = (thirdOffset - rootOffset + 12) % 12;
    const fifthSize = (fifthOffset - rootOffset + 12) % 12;
    const rootPitch = (keyRoot + rootOffset) % 12;
    const rootName = spellNote(keyRoot, rootOffset, String(degree + 1));
    const base = ROMAN_BASE[degree];

    let quality: string;
    let suffix: string;
    let roman: string;
    let labels: string[];

    if (thirdSize === 4 && fifthSize === 7) {
      quality = "Mayor";
      suffix = "";
      roman = base;
      labels = ["R", "3", "5"];
    } else if (thirdSize === 3 && fifthSize === 7) {
      quality = "Menor";
      suffix = "m";
      roman = base.toLowerCase();
      labels = ["R", "b3", "5"];
    } else if (thirdSize === 3 && fifthSize === 6) {
      quality = "Disminuida";
      suffix = "dim";
      roman = `${base.toLowerCase()}°`;
      labels = ["R", "b3", "b5"];
    } else {
      quality = "Aumentada";
      suffix = "aug";
      roman = `${base}+`;
      labels = ["R", "3", "#5"];
    }

    const fn = scale.funcs[degree];
    return {
      degree,
      roman,
      symbol: `${rootName}${suffix}`,
      quality,
      rootPitch,
      intervals: [0, thirdSize, fifthSize],
      labels,
      notes: [
        spellNote(keyRoot, rootOffset, String(degree + 1)),
        spellNote(keyRoot, thirdOffset, String(((degree + 2) % 7) + 1)),
        spellNote(keyRoot, fifthOffset, String(((degree + 4) % 7) + 1)),
      ],
      fn,
      fnClass: fn === "Tónica" ? "fn-tonic" : fn === "Subdom." ? "fn-subdom" : "fn-dom",
    };
  });
}

/* ------------------------------------------------------------------ */
/* Contextual spelling                                                */
/* ------------------------------------------------------------------ */

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
const LETTER_PITCHES = [0, 2, 4, 5, 7, 9, 11];
const FLAT_KEYS = new Set([5, 10, 3, 8, 1]); // F, Bb, Eb, Ab, Db

function accidentalFor(diff: number): string {
  if (diff === 0) return "";
  if (diff === 1) return "#";
  if (diff === -1) return "b";
  if (diff === 2) return "##";
  if (diff === -2) return "bb";
  return diff > 0 ? "#".repeat(diff) : "b".repeat(Math.abs(diff));
}

function rootLetterIndex(rootPitch: number, preferFlats: boolean): number {
  const naturalIndex = LETTER_PITCHES.indexOf(rootPitch);
  if (naturalIndex !== -1) return naturalIndex;
  const useFlats = preferFlats || FLAT_KEYS.has(rootPitch);
  for (let index = 0; index < LETTERS.length; index += 1) {
    const diff = (rootPitch - LETTER_PITCHES[index] + 12) % 12;
    if (useFlats ? diff === 11 : diff === 1) return index;
  }
  return 0;
}

function letterOffsetForLabel(label: string): number {
  if (label === "R" || label === "1" || label === "8") return 0;
  const cleaned = label.replace(/^[b#]+/, "");
  const degree = Number(cleaned);
  if (!Number.isFinite(degree) || degree < 1) return 0;
  const map: Record<number, number> = {
    1: 0,
    2: 1,
    3: 2,
    4: 3,
    5: 4,
    6: 5,
    7: 6,
    8: 0,
    9: 1,
    11: 3,
    13: 5,
  };
  return map[degree] ?? 0;
}

export function spellNote(
  rootPitch: number,
  semitones: number,
  label: string,
  preferFlats = false,
): string {
  const rootLetter = rootLetterIndex(rootPitch, preferFlats);
  const offset = letterOffsetForLabel(label);
  const letterIndex = (rootLetter + offset) % 7;
  const natural = LETTER_PITCHES[letterIndex];
  const target = (rootPitch + semitones) % 12;
  let diff = (target - natural + 12) % 12;
  if (diff > 6) diff -= 12;
  return `${LETTERS[letterIndex]}${accidentalFor(diff)}`;
}

export function spellScale(
  rootPitch: number,
  intervals: number[],
  labels?: string[],
  preferFlats = false,
): string[] {
  return intervals.map((interval, index) => {
    const label = labels?.[index] ?? String(index + 1);
    return spellNote(rootPitch, interval, label, preferFlats);
  });
}

export function nameWithPreference(pitch: number, preferFlats = false): string {
  return preferFlats ? NOTES_FLAT[pitch] : NOTES_SHARP[pitch];
}
