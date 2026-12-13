import { useMemo, useState } from "react";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote } from "../fretboard/Fretboard";
import {
  NATURAL_FLAGS,
  NOTE_BUTTON_LABELS,
  NOTE_NAMES,
  NOTES_FLAT,
  NOTES_SHARP,
  NUM_FRETS,
  STRING_LABELS,
  STRING_NAMES,
  pitchAt,
} from "../../lib/music";
import { LabLegend, LabShell } from "./LabUI";
import { playNoteAt, playPitch } from "../../lib/audio";

type ViewMode = "all" | "anchors" | "quiz";

const VIEW_MODES: { id: ViewMode; label: string; short: string }[] = [
  { id: "all", label: "Mapa Completo (Anclas + Octavas)", short: "Mapa" },
  { id: "anchors", label: "Paso 1: Solo Anclas (Cuerdas 6 y 5)", short: "Anclas" },
  { id: "quiz", label: "Modo Desafío: Adivina en el Mástil", short: "Desafío" },
];

export function NoteTrainer() {
  const [pitch, setPitch] = useState(0);
  const [mode, setMode] = useState<ViewMode>("all");
  const [preferFlats, setPreferFlats] = useState(false);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [wrong, setWrong] = useState<{ string: number; fret: number; noteName: string } | null>(
    null,
  );
  const [revealed, setRevealed] = useState(false);

  const noteLabel = preferFlats ? NOTES_FLAT[pitch] : NOTES_SHARP[pitch];

  const targets = useMemo(() => {
    const list: { string: number; fret: number }[] = [];
    for (let string = 0; string < 6; string += 1) {
      for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
        if (pitchAt(string, fret) === pitch) list.push({ string, fret });
      }
    }
    return list;
  }, [pitch]);

  const resetQuiz = () => {
    setFound(new Set());
    setWrong(null);
    setRevealed(false);
  };

  const choosePitch = (next: number) => {
    setPitch(next);
    resetQuiz();
  };

  const changeMode = (next: ViewMode) => {
    setMode(next);
    resetQuiz();
  };

  const toggleAccidental = () => setPreferFlats((value) => !value);

  const randomize = () => {
    let next = Math.floor(Math.random() * 12);
    if (next === pitch) next = (next + 5) % 12;
    choosePitch(next);
  };

  const handleCellClick = (string: number, fret: number) => {
    if (mode !== "quiz") return;
    const pitchHere = pitchAt(string, fret);
    if (pitchHere === pitch) {
      const next = new Set(found);
      next.add(`${string}-${fret}`);
      setFound(next);
      setWrong(null);
    } else {
      setWrong({ string, fret, noteName: preferFlats ? NOTES_FLAT[pitchHere] : NOTES_SHARP[pitchHere] });
    }
  };

  const notes: FretNote[] = useMemo(() => {
    const result: FretNote[] = [];
    for (const target of targets) {
      const isAnchor = target.string >= 4;
      const key = `${target.string}-${target.fret}`;
      if (mode === "anchors" && !isAnchor) continue;
      if (mode === "quiz" && !revealed && !found.has(key)) continue;
      const fill =
        mode === "quiz"
          ? found.has(key)
            ? "#10b981"
            : "#f59e0b"
          : isAnchor
            ? "#dc2626"
            : "#059669";
      result.push({
        string: target.string,
        fret: target.fret,
        fill,
        label: noteLabel,
        radius: target.fret === 0 ? 10.5 : 12,
      });
    }
    if (mode === "quiz" && wrong) {
      result.push({
        string: wrong.string,
        fret: wrong.fret,
        fill: "#ef4444",
        label: wrong.noteName,
        radius: 12,
        stroke: "#ffffff",
      });
    }
    return result;
  }, [targets, mode, revealed, found, wrong, noteLabel]);

  const fretsByString = useMemo(() => {
    return Array.from({ length: 6 }, (_, string) =>
      targets.filter((target) => target.string === string).map((target) => target.fret),
    );
  }, [targets]);

  const quizDone = found.size === targets.length && targets.length > 0;

  return (
    <LabShell title="Entrenador de notas y octavas">
      <div className="mod1-toolbar">
        <div className="segmented" role="group" aria-label="Modo de visualización">
          {VIEW_MODES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mode-pill-btn ${mode === item.id ? "active" : ""}`}
              onClick={() => changeMode(item.id)}
              aria-pressed={mode === item.id}
            >
              <span className="hidden sm:inline">{item.label}</span>
              <span className="sm:hidden">{item.short}</span>
            </button>
          ))}
        </div>
        <div className="mod1-actions">
          <button type="button" className="action-btn" onClick={toggleAccidental}>
            Notación: {preferFlats ? "Bemoles (b)" : "Sostenidos (#)"}
          </button>
          <button type="button" className="action-btn" onClick={randomize}>
            🎲 Nota aleatoria
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={() => playPitch(pitch, 4)}
          >
            ▶ Oír nota
          </button>
          {mode === "quiz" && (
            <>
              <button
                type="button"
                className="action-btn"
                onClick={() => {
                  setRevealed(true);
                  setWrong(null);
                }}
              >
                👁️ Revelar todas
              </button>
              <button type="button" className="action-btn" onClick={resetQuiz}>
                ↺ Reiniciar
              </button>
            </>
          )}
        </div>
      </div>

      <div className="note-filter-grid" role="group" aria-label="Filtro de nota">
        {NOTE_BUTTON_LABELS.map((label, value) => (
          <button
            key={label}
            type="button"
            className={`note-btn ${NATURAL_FLAGS[value] ? "" : "accidental"} ${
              pitch === value ? "active" : ""
            }`}
            onClick={() => choosePitch(value)}
            aria-pressed={pitch === value}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "quiz" ? (
        <div className="quiz-bar">
          <div className={`quiz-feedback ${quizDone ? "success" : ""}`} role="status" aria-live="polite">
            {wrong ? (
              <>
                ❌ Cuerda <strong>{STRING_LABELS[wrong.string]}</strong>, traste{" "}
                <strong>{wrong.fret}</strong> es <strong>{wrong.noteName}</strong>. ¡Sigue
                buscando <strong>{noteLabel}</strong>!
              </>
            ) : quizDone ? (
              <>
                🎉 ¡Excelente! Encontraste las {targets.length} ubicaciones de{" "}
                <strong>{noteLabel}</strong> en todo el mástil.
              </>
            ) : found.size > 0 ? (
              <>
                ✅ ¡Bien! Llevas {found.size} de {targets.length} ubicaciones de{" "}
                <strong>{noteLabel}</strong>.
              </>
            ) : (
              <>
                Haz clic en el mástil para ubicar todas las notas <strong>{noteLabel}</strong>{" "}
                (trastes 0 al {NUM_FRETS}).
              </>
            )}
          </div>
          <span className="coord-chip">
            Progreso: <strong>{found.size} / {targets.length}</strong>
          </span>
        </div>
      ) : (
        <div className="string-coords-bar">
          {Array.from({ length: 6 }, (_, index) => 5 - index)
            .filter((string) => mode !== "anchors" || string >= 4)
            .map((string) => (
              <span key={string} className={`coord-chip ${string >= 4 ? "anchor" : ""}`}>
                {STRING_NAMES[string]}:{" "}
                <strong>
                  Traste {fretsByString[string].length ? fretsByString[string].join(" y ") : "—"}
                </strong>
              </span>
            ))}
        </div>
      )}

      <Fretboard
        notes={notes}
        showOctaveLinks={mode === "all"}
        clickable={mode === "quiz"}
        onCellClick={handleCellClick}
        onNoteClick={(note) => playNoteAt(note.string, note.fret)}
        ariaLabel={`Ubicaciones de la nota ${NOTE_NAMES[pitch]} en el mástil`}
      />

      <LabLegend
        items={[
          { color: "#dc2626", label: "Cuerdas ancla (6ª E y 5ª A)" },
          { color: "#059669", label: "Octavas derivadas (cuerdas 4, 3, 2, 1)" },
          { dashed: true, label: "Conexión geométrica (+2 / +3 trastes)" },
        ]}
      />
    </LabShell>
  );
}
