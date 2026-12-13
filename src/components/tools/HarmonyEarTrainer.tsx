import { useState } from "react";
import { CheckCircle2, Play, SkipForward, XCircle } from "lucide-react";
import { playChord, playProgression } from "../../lib/audio";
import { usePractice } from "../../lib/practice";
import { LabField, LabShell } from "../labs/LabUI";

type Mode = "chords" | "progressions";

const CHORD_TYPES = [
  { id: "maj", label: "Mayor", formula: "R · 3 · 5", intervals: [0, 4, 7] },
  { id: "min", label: "Menor", formula: "R · b3 · 5", intervals: [0, 3, 7] },
  { id: "dim", label: "Disminuido", formula: "R · b3 · b5", intervals: [0, 3, 6] },
  { id: "aug", label: "Aumentado", formula: "R · 3 · #5", intervals: [0, 4, 8] },
  { id: "maj7", label: "Maj7", formula: "R · 3 · 5 · 7", intervals: [0, 4, 7, 11] },
  { id: "min7", label: "m7", formula: "R · b3 · 5 · b7", intervals: [0, 3, 7, 10] },
  { id: "dom7", label: "Dominante 7", formula: "R · 3 · 5 · b7", intervals: [0, 4, 7, 10] },
] as const;

const PROGRESSIONS = [
  {
    id: "pop",
    label: "I–V–vi–IV",
    chords: [
      { root: 0, intervals: [0, 4, 7] },
      { root: 7, intervals: [0, 4, 7] },
      { root: 9, intervals: [0, 3, 7] },
      { root: 5, intervals: [0, 4, 7] },
    ],
  },
  {
    id: "fifties",
    label: "I–vi–IV–V",
    chords: [
      { root: 0, intervals: [0, 4, 7] },
      { root: 9, intervals: [0, 3, 7] },
      { root: 5, intervals: [0, 4, 7] },
      { root: 7, intervals: [0, 4, 7] },
    ],
  },
  {
    id: "ii-v-i",
    label: "ii–V–I",
    chords: [
      { root: 2, intervals: [0, 3, 7, 10] },
      { root: 7, intervals: [0, 4, 7, 10] },
      { root: 0, intervals: [0, 4, 7, 11] },
    ],
  },
  {
    id: "rock",
    label: "I–bVII–IV–I",
    chords: [
      { root: 0, intervals: [0, 4, 7] },
      { root: 10, intervals: [0, 4, 7] },
      { root: 5, intervals: [0, 4, 7] },
      { root: 0, intervals: [0, 4, 7] },
    ],
  },
  {
    id: "andaluza",
    label: "i–bVII–bVI–V",
    chords: [
      { root: 9, intervals: [0, 3, 7] },
      { root: 7, intervals: [0, 4, 7] },
      { root: 5, intervals: [0, 4, 7] },
      { root: 4, intervals: [0, 4, 7] },
    ],
  },
] as const;

function randomIndex(length: number, exclude = -1): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  if (next === exclude) next = (next + 1) % length;
  return next;
}

export function HarmonyEarTrainer() {
  const { addEarAnswer } = usePractice();
  const [mode, setMode] = useState<Mode>("chords");
  const [chordIndex, setChordIndex] = useState(() => randomIndex(CHORD_TYPES.length));
  const [progressionIndex, setProgressionIndex] = useState(() =>
    randomIndex(PROGRESSIONS.length),
  );
  const [answer, setAnswer] = useState<"correct" | "wrong" | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [total, setTotal] = useState(0);
  const [streak, setStreak] = useState(0);

  const chord = CHORD_TYPES[chordIndex];
  const progression = PROGRESSIONS[progressionIndex];

  const play = () => {
    if (mode === "chords") {
      void playChord(0, [...chord.intervals]);
    } else {
      void playProgression(
        progression.chords.map((item) => ({
          rootPitch: item.root,
          intervals: [...item.intervals],
        })),
        0.85,
      );
    }
  };

  const next = () => {
    if (mode === "chords") {
      setChordIndex((value) => randomIndex(CHORD_TYPES.length, value));
    } else {
      setProgressionIndex((value) => randomIndex(PROGRESSIONS.length, value));
    }
    setAnswer(null);
    setChosen(null);
  };

  const choose = (id: string) => {
    if (answer) return;
    const correct = mode === "chords" ? id === chord.id : id === progression.id;
    setChosen(id);
    setAnswer(correct ? "correct" : "wrong");
    setTotal((value) => value + 1);
    addEarAnswer(correct);
    if (correct) {
      setCorrectCount((value) => value + 1);
      setStreak((value) => value + 1);
    } else {
      setStreak(0);
    }
  };

  return (
    <LabShell title="Oído armónico: acordes y progresiones">
      <div className="ear-hero">
        <div>
          <p className="ear-question-label">
            {mode === "chords" ? "¿Qué calidad tiene el acorde?" : "¿Qué progresión suena?"}
          </p>
          <p className="ear-root">
            {mode === "chords"
              ? "Acorde con raíz C"
              : "Progresión en C · 4 acordes"}
          </p>
        </div>
        <div className="ear-score">
          <span>Sesión <strong>{correctCount}/{total}</strong></span>
          <span>Racha <strong>{streak}</strong></span>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <button type="button" className="hero-cta !py-2.5 !text-[13px]" onClick={play}>
          <Play className="h-4 w-4" /> Reproducir
        </button>
        <button type="button" className="action-btn" onClick={next}>
          <SkipForward className="h-4 w-4" /> Siguiente
        </button>
        <LabField label="Modo">
          <select
            className="lab-select"
            value={mode}
            onChange={(event) => {
              setMode(event.target.value as Mode);
              setAnswer(null);
              setChosen(null);
              setCorrectCount(0);
              setTotal(0);
              setStreak(0);
            }}
          >
            <option value="chords">Acordes</option>
            <option value="progressions">Progresiones</option>
          </select>
        </LabField>
      </div>

      <div className="ear-answers">
        {mode === "chords"
          ? CHORD_TYPES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ear-answer ${
                  answer && item.id === chord.id ? "correct" : ""
                } ${answer === "wrong" && chosen === item.id ? "wrong" : ""}`}
                onClick={() => choose(item.id)}
                disabled={Boolean(answer)}
              >
                <span className="ear-answer-short">{item.label}</span>
                <span className="ear-answer-name">{item.formula}</span>
              </button>
            ))
          : PROGRESSIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ear-answer ${
                  answer && item.id === progression.id ? "correct" : ""
                } ${answer === "wrong" && chosen === item.id ? "wrong" : ""}`}
                onClick={() => choose(item.id)}
                disabled={Boolean(answer)}
              >
                <span className="ear-answer-short">{item.label}</span>
                <span className="ear-answer-name">
                  {item.chords.length} acordes
                </span>
              </button>
            ))}
      </div>

      {answer && (
        <div className={`ear-feedback ${answer}`} role="status" aria-live="polite">
          <div className="flex items-center gap-2 font-semibold">
            {answer === "correct" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {answer === "correct"
              ? "¡Correcto!"
              : `Era ${mode === "chords" ? chord.label : progression.label}`}
          </div>
          <button type="button" className="action-btn mt-2" onClick={next}>
            Siguiente <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <p className="tool-hint">
        Entrena primero la calidad del acorde; después la función dentro de la progresión. Canta
        la fundamental y la tercera antes de responder.
      </p>
    </LabShell>
  );
}
