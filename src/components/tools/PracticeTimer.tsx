import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { usePractice } from "../../lib/practice";
import { LabShell } from "../labs/LabUI";
import { track } from "../../lib/analytics";

const BLOCKS = [
  {
    label: "Calentamiento y mástil",
    minutes: 5,
    focus: "Una nota por día + octavas con metrónomo a 60–80 BPM.",
  },
  {
    label: "Brújula de intervalos",
    minutes: 5,
    focus: "Raíz aleatoria: canta y toca b3, 3, 4, 5, b7 y 7.",
  },
  {
    label: "Escalas y secuencias",
    minutes: 10,
    focus: "Grupos de 3/4 notas, saltos de terceras o un modo nuevo.",
  },
  {
    label: "Aplicación musical",
    minutes: 10,
    focus: "Backing track o drone: aterriza en las notas del acorde.",
  },
];

const TOTAL_SECONDS = BLOCKS.reduce((total, block) => total + block.minutes, 0) * 60;

function formatClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

export function PracticeTimer() {
  const { logSession, todayMinutes, currentStreak } = usePractice();
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const loggedRef = useRef(false);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSeconds((current) => {
        if (current + 1 >= TOTAL_SECONDS) {
          window.clearInterval(interval);
          return TOTAL_SECONDS;
        }
        return current + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (seconds >= TOTAL_SECONDS && !loggedRef.current) {
      loggedRef.current = true;
      setRunning(false);
      setFinished(true);
      logSession(30, "guided", "Sesión guiada de 30 minutos");
      track("practice_session", { minutes: 30, kind: "guided" });
    }
  }, [seconds, logSession]);

  const elapsedMinutes = seconds / 60;
  const currentBlock = useMemo(() => {
    let acc = 0;
    for (let index = 0; index < BLOCKS.length; index += 1) {
      acc += BLOCKS[index].minutes;
      if (elapsedMinutes < acc) return index;
    }
    return BLOCKS.length - 1;
  }, [elapsedMinutes]);

  const reset = () => {
    setSeconds(0);
    setRunning(false);
    setFinished(false);
    loggedRef.current = false;
  };

  const remaining = TOTAL_SECONDS - seconds;

  return (
    <LabShell title="Sesión guiada de 30 minutos">
      <div className="practice-timer-top">
        <div>
          <p className="practice-clock">{formatClock(remaining)}</p>
          <p className="practice-clock-label">
            {finished
              ? "Sesión completada y registrada"
              : running
                ? "En marcha · bloque actual"
                : seconds > 0
                  ? "En pausa"
                  : "Listo para empezar"}
          </p>
        </div>
        <div className="mod1-actions">
          <button
            type="button"
            className={`action-btn ${running ? "active" : ""}`}
            onClick={() => {
              if (finished) reset();
              setRunning((value) => !value);
            }}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pausar" : finished ? "Repetir" : seconds > 0 ? "Continuar" : "Iniciar"}
          </button>
          <button type="button" className="action-btn" onClick={reset}>
            <RotateCcw className="h-4 w-4" /> Reiniciar
          </button>
        </div>
      </div>

      <div className="practice-progress">
        <span style={{ width: `${Math.min(100, (seconds / TOTAL_SECONDS) * 100)}%` }} />
      </div>

      <div className="practice-blocks">
        {BLOCKS.map((block, index) => {
          const isActive = index === currentBlock && seconds > 0 && !finished;
          const isDone =
            finished ||
            elapsedMinutes >=
              BLOCKS.slice(0, index + 1).reduce((total, item) => total + item.minutes, 0);
          return (
            <div
              key={block.label}
              className={`practice-block ${isActive ? "active" : ""} ${isDone ? "done" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="practice-block-title">
                  {index + 1}. {block.label}
                </span>
                <span className="practice-block-time">{block.minutes} min</span>
              </div>
              <p>{block.focus}</p>
            </div>
          );
        })}
      </div>

      <div className="practice-meta">
        <span>
          Hoy: <strong>{Math.round(todayMinutes)} min</strong>
        </span>
        <span>
          Racha: <strong>{currentStreak} día{currentStreak === 1 ? "" : "s"}</strong>
        </span>
        <span>Al completar la sesión se guarda automáticamente.</span>
      </div>
    </LabShell>
  );
}
