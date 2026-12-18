import { useEffect, useId, useMemo, useRef } from "react";
import { Play, X } from "lucide-react";
import { Chord, Note } from "tonal";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote } from "../fretboard/Fretboard";
import {
  INV_NAMES_LONG,
  NOTE_NAMES,
  NUM_FRETS,
  ROLE_COLORS,
  STRING_LABELS,
  STRING_SETS_3,
  STRING_SETS_4,
  findCleanVoicings,
  pitchAt,
  type Voicing,
} from "../../lib/music";
import { playNoteAt, playTabSequence } from "../../lib/audio";

const INTERVAL_LABEL: Record<number, string> = {
  0: "R",
  1: "b2",
  2: "2",
  3: "b3",
  4: "3",
  5: "4",
  6: "b5",
  7: "5",
  8: "b6",
  9: "6",
  10: "b7",
  11: "7",
};

interface ChordInfo {
  symbol: string;
  mainSymbol: string;
  rootName: string;
  rootPitch: number;
  bassName: string | null;
  bassPitch: number | null;
  notes: string[];
  intervals: number[];
  labels: string[];
}

function buildChordInfo(symbol: string): ChordInfo | null {
  const [mainPart, bassPart] = symbol.split("/");
  const mainSymbol = mainPart.trim();
  const chord = Chord.get(mainSymbol);
  if (chord.empty) return null;
  const rootName = chord.tonic || mainSymbol.match(/^[A-G][#b]?/)?.[0] || "C";
  const rootPitch = Note.chroma(rootName);
  if (rootPitch === undefined) return null;

  const pitchClasses = chord.notes
    .map((note) => Note.chroma(note))
    .filter((value): value is number => typeof value === "number");
  const intervals = Array.from(
    new Set(pitchClasses.map((pitch) => (pitch - rootPitch + 12) % 12)),
  ).sort((a, b) => a - b);

  const bassName = bassPart?.trim() || null;
  const bassPitch = bassName ? (Note.chroma(bassName) ?? null) : null;

  return {
    symbol,
    mainSymbol,
    rootName,
    rootPitch,
    bassName,
    bassPitch,
    notes: chord.notes,
    intervals,
    labels: intervals.map((interval) => INTERVAL_LABEL[interval] ?? `${interval}`),
  };
}

function voicingTab(voicing: Voicing): string {
  const byString = new Map(voicing.notes.map((note) => [note.string, note.fret]));
  // De la 6ª (E grave) a la 1ª (e aguda), como se lee un diagrama de acorde.
  return Array.from({ length: 6 }, (_, index) => {
    const string = 5 - index;
    const fret = byString.get(string);
    return `${STRING_LABELS[string]}:${fret === undefined ? "x" : fret}`;
  }).join(" ");
}

function VoicingDiagram({ voicing, labels }: { voicing: Voicing; labels: string[] }) {
  const byString = new Map(voicing.notes.map((note) => [note.string, note]));
  const fretted = voicing.notes.filter((note) => note.fret > 0).map((note) => note.fret);
  const maxFret = Math.max(0, ...fretted);
  const minFretted = fretted.length > 0 ? Math.min(...fretted) : 1;
  const startFret = maxFret <= 4 ? 1 : minFretted;
  const windowSize = Math.max(4, maxFret - startFret + 1);
  const stringGap = 17;
  const fretHeight = 19;
  const left = 20;
  const top = 30;
  const boardWidth = stringGap * 5;
  const boardHeight = fretHeight * windowSize;
  const width = left + boardWidth + 18;
  const height = top + boardHeight + 24;
  const xFor = (string: number) => left + (5 - string) * stringGap;
  const yFor = (fret: number) => top + (fret - startFret + 0.5) * fretHeight;

  return (
    <svg
      className="chord-voicing-diagram"
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
    >
      {Array.from({ length: 6 }, (_, string) => (
        <line
          key={`string-${string}`}
          x1={xFor(string)}
          y1={top}
          x2={xFor(string)}
          y2={top + boardHeight}
          className="chord-diagram-string"
        />
      ))}
      {Array.from({ length: windowSize + 1 }, (_, index) => {
        const y = top + index * fretHeight;
        const isNut = index === 0 && startFret === 1;
        return (
          <line
            key={`fret-${index}`}
            x1={left}
            y1={y}
            x2={left + boardWidth}
            y2={y}
            className={isNut ? "chord-diagram-nut" : "chord-diagram-fret"}
          />
        );
      })}
      {startFret > 1 && (
        <text
          x={left - 7}
          y={top + fretHeight / 2 + 3}
          textAnchor="end"
          className="chord-diagram-text chord-diagram-fret-label"
        >
          {startFret}
        </text>
      )}

      {Array.from({ length: 6 }, (_, string) => {
        const note = byString.get(string);
        const x = xFor(string);
        if (!note) {
          return (
            <text
              key={`muted-${string}`}
              x={x}
              y={top - 7}
              textAnchor="middle"
              className="chord-diagram-x"
            >
              ×
            </text>
          );
        }
        const y = note.fret === 0 ? top - 10 : yFor(note.fret);
        return (
          <g key={`note-${string}`}>
            <circle
              cx={x}
              cy={y}
              r="6.5"
              className={
                note.degreeIndex === 0 ? "chord-diagram-dot-root" : "chord-diagram-dot-tone"
              }
            />
            <text x={x} y={y + 2.6} textAnchor="middle" className="chord-diagram-dot-label">
              {labels[note.degreeIndex] ?? ""}
            </text>
          </g>
        );
      })}

      {Array.from({ length: 6 }, (_, string) => (
        <text
          key={`label-${string}`}
          x={xFor(string)}
          y={top + boardHeight + 14}
          textAnchor="middle"
          className="chord-diagram-text chord-diagram-string-label"
        >
          {STRING_LABELS[string]}
        </text>
      ))}
    </svg>
  );
}

function playVoicing(voicing: Voicing) {
  const notes = [...voicing.notes]
    .sort((a, b) => a.string - b.string)
    .map((note) => ({ string: note.string, fret: note.fret }));
  void playTabSequence(notes, 0.16);
}

export function ChordVoicingsDialog({
  symbol,
  onClose,
}: {
  symbol: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const info = useMemo(() => buildChordInfo(symbol), [symbol]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    // Fallback para navegadores sin `closedby`: clic fuera cierra.
    let cleanup = () => {};
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (event: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (event: PointerEvent) => {
        pressedOutside = outside(event);
      };
      const onPointerUp = (event: PointerEvent) => {
        if (pressedOutside && outside(event)) dialog.close();
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanup = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      cleanup();
      if (dialog.open) dialog.close();
    };
  }, []);

  const dialogProps = { closedby: "any" } as unknown as React.DialogHTMLAttributes<HTMLDialogElement>;

  if (!info) {
    return (
      <dialog
        ref={dialogRef}
        className="chord-dialog"
        aria-labelledby={titleId}
        onClose={onClose}
        {...dialogProps}
      >
        <div className="chord-dialog-head">
          <h1 id={titleId} className="chord-dialog-title">
            {symbol}
          </h1>
          <button type="button" className="chord-dialog-close" onClick={() => dialogRef.current?.close()} aria-label="Cerrar">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="chord-dialog-body">
          <p className="tool-hint">No se pudo interpretar este acorde.</p>
        </div>
      </dialog>
    );
  }

  const notePitches = new Set(info.intervals.map((interval) => (info.rootPitch + interval) % 12));
  const bassIsChordTone =
    info.bassPitch !== null &&
    info.intervals.includes((info.bassPitch - info.rootPitch + 12) % 12);

  const mapNotes: FretNote[] = [];
  for (let string = 0; string < 6; string += 1) {
    for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
      const pitch = pitchAt(string, fret);
      if (notePitches.has(pitch)) {
        const interval = (pitch - info.rootPitch + 12) % 12;
        const degreeIndex = info.intervals.indexOf(interval);
        mapNotes.push({
          string,
          fret,
          fill: degreeIndex === 0 ? ROLE_COLORS.root : ROLE_COLORS.chord,
          label: info.labels[degreeIndex] ?? INTERVAL_LABEL[interval] ?? "",
        });
      }
    }
  }

  const stringSets =
    info.intervals.length === 3
      ? STRING_SETS_3
      : info.intervals.length === 4
        ? STRING_SETS_4
        : [];

  const groups = stringSets
    .filter((set) => set.value !== "all")
    .map((set) => {
      const strings = set.value.split(",").map(Number);
      let voicings = findCleanVoicings(info.rootPitch, info.intervals, strings);
      if (bassIsChordTone) {
        const filtered = voicings.filter((voicing) => voicing.bassNote.pitch === info.bassPitch);
        if (filtered.length > 0) voicings = filtered;
      }
      return { set, voicings };
    })
    .filter((group) => group.voicings.length > 0);

  return (
    <dialog
      ref={dialogRef}
      className="chord-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      {...dialogProps}
    >
      <div className="chord-dialog-head">
        <div className="min-w-0">
          <p className="section-eyebrow">Acorde</p>
          <h1 id={titleId} className="chord-dialog-title">
            {info.symbol}
          </h1>
          <p className="chord-dialog-meta">
            {info.notes.join(" · ")} <span>·</span> {info.labels.join(" — ")}
            {info.bassName ? ` · bajo ${info.bassName}` : ""}
          </p>
        </div>
        <button
          type="button"
          className="chord-dialog-close"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar versiones del acorde"
          autoFocus
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="chord-dialog-body">
        {info.bassName && !bassIsChordTone && (
          <p className="chord-dialog-note">
            El bajo indicado es <strong>{info.bassName}</strong>. Las posiciones siguientes son
            formas de <strong>{info.mainSymbol}</strong>; coloca ese bajo o usa la inversión
            equivalente en el mástil.
          </p>
        )}

        <section className="chord-dialog-section">
          <h3>Mapa completo en el mástil</h3>
          <Fretboard
            notes={mapNotes}
            onNoteClick={(note) => playNoteAt(note.string, note.fret)}
            ariaLabel={`Mapa completo de notas de ${info.symbol} en el mástil`}
          />
          <p className="tool-hint">
            Haz clic en cualquier nota para escucharla. En rojo la raíz; en verde el resto de notas
            del acorde.
          </p>
        </section>

        <section className="chord-dialog-section">
          <div className="chord-dialog-section-head">
            <h3>Versiones posibles</h3>
            <span>
              {groups.reduce((total, group) => total + group.voicings.length, 0)} posiciones
              limpias
            </span>
          </div>
          {groups.length === 0 ? (
            <p className="tool-hint">
              {info.intervals.length > 4
                ? "Este acorde tiene más de cuatro notas: usa el mapa completo para construir tus propias posiciones."
                : "No hay posiciones limpias en una ventana de cuatro trastes para este acorde."}
            </p>
          ) : (
            <div className="chord-dialog-groups">
              {groups.map((group) => (
                <div key={group.set.value}>
                  <p className="chord-dialog-set-label">
                    {group.set.label}
                    <span>{group.voicings.length}</span>
                  </p>
                  <div className="chord-voicing-grid">
                    {group.voicings.map((voicing, index) => (
                      <button
                        key={`${group.set.value}-${voicing.inversion}-${voicing.minFret}-${index}`}
                        type="button"
                        className="chord-voicing-card"
                        onClick={() => playVoicing(voicing)}
                        title="Escuchar esta posición"
                        aria-label={`Escuchar ${INV_NAMES_LONG[voicing.inversion] ?? "posición"} de ${info.symbol}, trastes ${voicing.minFret} a ${voicing.maxFret}`}
                      >
                        <VoicingDiagram voicing={voicing} labels={info.labels} />
                        <span className="chord-voicing-info">
                          <span className="chord-voicing-card-head">
                            <strong>{INV_NAMES_LONG[voicing.inversion] ?? "Posición"}</strong>
                            <Play className="h-3 w-3" />
                          </span>
                          <span className="chord-voicing-tab">{voicingTab(voicing)}</span>
                          <span className="chord-voicing-sub">
                            Trastes {voicing.minFret}–{voicing.maxFret} · Bajo en{" "}
                            {STRING_LABELS[voicing.bassNote.string]}:{" "}
                            {NOTE_NAMES[voicing.bassNote.pitch]}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </dialog>
  );
}
