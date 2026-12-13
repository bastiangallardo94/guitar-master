import { useMemo, useState } from "react";
import { CheckCircle2, Play, RotateCcw, SkipForward, XCircle } from "lucide-react";
import {
  INTERVALS,
  NOTE_NAMES,
  intervalBySemitones,
} from "../../lib/music";
import { playInterval } from "../../lib/audio";
import { usePractice } from "../../lib/practice";
import { LabField, LabShell } from "../labs/LabUI";
import { track } from "../../lib/analytics";

type PoolId = "basics" | "all" | "tension";
type AnswerState = "correct" | "wrong" | null;

const POOLS: Record<PoolId, { label: string; semitones: number[] }> = {
  basics: {
    label: "Intervalos esenciales (2ª, 3ª, 4ª, 5ª, 6ª, 7ª, 8ª)",
    semitones: [2, 3, 4, 5, 7, 9, 10, 11, 12],
  },
  all: {
    label: "Los 12 intervalos (incluye tensiones)",
    semitones: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  },
  tension: {
    label: "Tensiones y colores (b2, b3, b5, b6, b7, 7)",
    semitones: [1, 3, 6, 8, 10, 11],
  },
};

function randomFrom<T>(items: T[], exclude?: T): T {
  if (items.length === 1) return items[0];
  let value = items[Math.floor(Math.random() * items.length)];
  let attempts = 0;
  while (value === exclude && attempts < 10) {
    value = items[Math.floor(Math.random() * items.length)];
    attempts += 1;
  }
  return value;
}

export function EarTrainer() {
  const { addEarAnswer, earStats, earAccuracy } = usePractice();
  const [poolId, setPoolId] = useState<PoolId>("basics");
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [mode, setMode] = useState<"melodic" | "harmonic">("melodic");
  const [root, setRoot] = useState(() => Math.floor(Math.random() * 12));
  const [current, setCurrent] = useState(() => randomFrom(POOLS.basics.semitones));
  const [answer, setAnswer] = useState<AnswerState>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);
  const [streak, setStreak] = useState(0);

  const pool = POOLS[poolId];
  const answerOptions = useMemo(
    () => INTERVALS.filter((interval) => pool.semitones.includes(interval.semitones)),
    [pool],
  );
  const currentInterval = intervalBySemitones(current);

  const nextQuestion = () => {
    setCurrent((previous) => randomFrom(pool.semitones, previous));
    setRoot(Math.floor(Math.random() * 12));
    setAnswer(null);
    setChosen(null);
  };

  const playCurrent = () => {
    void playInterval(root, current, { direction, mode });
  };

  const choose = (semitones: number) => {
    if (answer) return;
    setChosen(semitones);
    const correct = semitones === current;
    setAnswer(correct ? "correct" : "wrong");
    setSessionTotal((value) => value + 1);
    addEarAnswer(correct);
    track("ear_interval_answer", { correct: correct ? 1 : 0, interval: semitones });
    if (correct) {
      setSessionCorrect((value) => value + 1);
      setStreak((value) => value + 1);
    } else {
      setStreak(0);
    }
  };

  const resetSession = () => {
    setSessionCorrect(0);
    setSessionTotal(0);
    setStreak(0);
    nextQuestion();
  };

  return (
    <LabShell title="Entrenamiento auditivo de intervalos">
      <div className="ear-hero">
        <div>
          <p className="ear-question-label">Escucha y elige el intervalo</p>
          <p className="ear-root">
            Raíz: <strong>{NOTE_NAMES[root]}</strong>
            <span className="mono"> · {direction === "up" ? "ascendente" : "descendente"}</span>
          </p>
        </div>
        <div className="ear-score">
          <span>
            Sesión <strong>{sessionCorrect}/{sessionTotal}</strong>
          </span>
          <span>
            Racha <strong>{streak}</strong>
          </span>
          <span>
            Global <strong>{earAccuracy}%</strong> ({earStats.correct}/{earStats.total})
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <button type="button" className="hero-cta !py-2.5 !text-[13px]" onClick={playCurrent}>
          <Play className="h-4 w-4" /> Reproducir intervalo
        </button>
        <button type="button" className="action-btn" onClick={nextQuestion}>
          <SkipForward className="h-4 w-4" /> Siguiente
        </button>
        <button type="button" className="action-btn" onClick={resetSession}>
          <RotateCcw className="h-4 w-4" /> Reiniciar sesión
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <LabField label="Dificultad">
          <select
            className="lab-select"
            value={poolId}
            onChange={(event) => {
              const next = event.target.value as PoolId;
              setPoolId(next);
              setCurrent(randomFrom(POOLS[next].semitones));
              setAnswer(null);
              setChosen(null);
            }}
          >
            {(Object.keys(POOLS) as PoolId[]).map((id) => (
              <option key={id} value={id}>
                {POOLS[id].label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Dirección">
          <select
            className="lab-select"
            value={direction}
            onChange={(event) => setDirection(event.target.value as "up" | "down")}
          >
            <option value="up">Ascendente (R → arriba)</option>
            <option value="down">Descendente (R → abajo)</option>
          </select>
        </LabField>

        <LabField label="Modo">
          <select
            className="lab-select"
            value={mode}
            onChange={(event) => setMode(event.target.value as "melodic" | "harmonic")}
          >
            <option value="melodic">Melódico (una nota tras otra)</option>
            <option value="harmonic">Armónico (las dos a la vez)</option>
          </select>
        </LabField>
      </div>

      <div className="ear-answers">
        {answerOptions.map((interval) => {
          const isChosen = chosen === interval.semitones;
          const isCorrect = interval.semitones === current;
          const className = [
            "ear-answer",
            isChosen ? "chosen" : "",
            answer && isCorrect ? "correct" : "",
            answer === "wrong" && isChosen && !isCorrect ? "wrong" : "",
          ]
            .filter(Boolean)
            .join(" ");
          return (
            <button
              key={interval.semitones}
              type="button"
              className={className}
              onClick={() => choose(interval.semitones)}
              disabled={Boolean(answer)}
            >
              <span className="ear-answer-short">{interval.short}</span>
              <span className="ear-answer-name">{interval.name}</span>
              <span className="ear-answer-semitone">{interval.semitones} trastes</span>
            </button>
          );
        })}
      </div>

      {answer && (
        <div className={`ear-feedback ${answer}`} role="status" aria-live="polite">
          <div className="flex items-center gap-2 font-semibold">
            {answer === "correct" ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <XCircle className="h-4 w-4" />
            )}
            {answer === "correct"
              ? "¡Correcto!"
              : `Era ${currentInterval.short} — ${currentInterval.name}`}
          </div>
          <p>
            <strong>{currentInterval.character}</strong> Referencia:{" "}
            {currentInterval.reference}
          </p>
          <button type="button" className="action-btn mt-2" onClick={nextQuestion}>
            Siguiente intervalo <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <p className="tool-hint">
        Truco: canta la raíz antes de pulsar reproducir y vuelve a cantarla después. Si puedes
        reproducir el intervalo con la voz, tu oído ya lo reconoce.
      </p>
    </LabShell>
  );
}
