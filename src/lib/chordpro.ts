import { transposeChordLine, transposeChordSymbol } from "./song-analysis";

export interface ChordProToken {
  text: string;
  isWord: boolean;
  chord: string | null;
}

export interface ParsedChordProLine {
  tokens: ChordProToken[];
  chords: string[];
  hasWords: boolean;
}

export function parseChordProLine(line: string): ParsedChordProLine {
  const parts = line.split(/(\[[^\]]+\])/g).filter(Boolean);
  const tokens: ChordProToken[] = [];
  const chords: string[] = [];
  const pending: string[] = [];

  // Los acordes que quedan sin palabra (al final de la línea o antes de otro
  // acorde separado por un espacio) se convierten en "acordes colgantes":
  // palabras vacías que conservan su posición en la línea.
  const flushPending = () => {
    while (pending.length > 0) {
      tokens.push({ text: "", isWord: true, chord: pending.shift() ?? null });
    }
  };

  for (const part of parts) {
    if (/^\[[^\]]+\]$/.test(part)) {
      const chord = part.slice(1, -1).trim();
      chords.push(chord);
      pending.push(chord);
      continue;
    }
    const pieces = part.split(/(\s+)/).filter(Boolean);
    for (const piece of pieces) {
      if (/^\s+$/.test(piece)) {
        // Si había un acorde pendiente, pertenece al hueco anterior: se
        // muestra colgante antes del espacio para no perder la separación.
        flushPending();
        tokens.push({ text: piece, isWord: false, chord: null });
      } else {
        tokens.push({
          text: piece,
          isWord: true,
          chord: pending.length > 0 ? pending.shift() ?? null : null,
        });
      }
    }
  }

  const hasWords = tokens.some((token) => token.isWord && token.text.length > 0);
  // Los acordes que quedan al final de una línea (sin palabra posterior) se
  // muestran como acordes colgantes para no perder cambios de compás.
  flushPending();

  return {
    tokens,
    chords,
    hasWords,
  };
}

export function transposeChordProLine(line: string, semitones: number): string {
  if (!semitones) return line;
  return line.replace(/\[([^\]]+)\]/g, (_match, chord: string) => {
    return `[${transposeChordSymbol(chord.trim(), semitones)}]`;
  });
}

export function transposeChordText(text: string, semitones: number): string {
  if (!semitones) return text;
  return transposeChordLine(text, semitones);
}
