import { useMemo, useState } from "react";
import { CheckCircle2, Play, RotateCcw } from "lucide-react";
import { INTERVALS } from "../../lib/music";
import { dueToday } from "../../lib/srs";
import type { ReviewGrade } from "../../lib/srs";
import { usePractice } from "../../lib/practice";
import { playInterval } from "../../lib/audio";
import { LabShell } from "../labs/LabUI";

const DECK = INTERVALS.filter((interval) => interval.semitones >= 1).map((interval) => ({
  ...interval,
  id: `interval-${interval.semitones}`,
}));

const GRADES: { grade: ReviewGrade; label: string; hint: string }[] = [
  { grade: "again", label: "Otra vez", hint: "No lo recordaba" },
  { grade: "hard", label: "Difícil", hint: "Con esfuerzo" },
  { grade: "good", label: "Bien", hint: "Lo sabía" },
  { grade: "easy", label: "Fácil", hint: "Instantáneo" },
];

export function ReviewDeck() {
  const { reviews, reviewCard, logSession } = usePractice();
  const [mode, setMode] = useState<"due" | "all">("due");
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [answered, setAnswered] = useState(0);

  const dueCards = useMemo(
    () => DECK.filter((card) => dueToday(reviews[card.id])),
    [reviews],
  );
  const queue = mode === "due" ? dueCards : DECK;
  const current = queue.length > 0 ? queue[index % queue.length] : null;

  const nextDueDate = useMemo(() => {
    const dates = DECK.map((card) => reviews[card.id]?.due).filter(Boolean) as string[];
    if (dates.length === 0) return null;
    return dates.sort()[0];
  }, [reviews]);

  const grade = (value: ReviewGrade) => {
    if (!current) return;
    reviewCard(current.id, value);
    setAnswered((count) => count + 1);
    setRevealed(false);
    if (mode === "all") setIndex((value) => value + 1);
  };

  const resetDeck = () => {
    setIndex(0);
    setRevealed(false);
    setAnswered(0);
  };

  return (
    <LabShell title="Repaso espaciado">
      <div className="review-top">
        <div>
          <p className="ear-question-label">Memoria a largo plazo</p>
          <p className="tool-hint !mt-0">
            {mode === "due"
              ? `${dueCards.length} tarjeta${dueCards.length === 1 ? "" : "s"} para hoy`
              : "Repasando las 12 tarjetas del mazo"}
            {nextDueDate ? ` · próximo repaso: ${nextDueDate}` : ""}
          </p>
        </div>
        <div className="mod1-actions">
          <button
            type="button"
            className={`action-btn ${mode === "due" ? "active" : ""}`}
            onClick={() => {
              setMode("due");
              resetDeck();
            }}
          >
            Pendientes
          </button>
          <button
            type="button"
            className={`action-btn ${mode === "all" ? "active" : ""}`}
            onClick={() => {
              setMode("all");
              resetDeck();
            }}
          >
            Todas
          </button>
          <button type="button" className="action-btn" onClick={resetDeck}>
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>
      </div>

      {current ? (
        <div className="review-card">
          <p className="review-label">Intervalo</p>
          <h3 className="review-question">
            {current.name} <span className="mono">({current.short})</span>
          </h3>
          <p className="tool-hint !mt-0">
            ¿Cuántos semitonos (trastes) hay desde la raíz?
          </p>

          <button
            type="button"
            className="action-btn mt-3"
            onClick={() => playInterval(0, current.semitones)}
          >
            <Play className="h-3.5 w-3.5" /> Escucharlo desde C
          </button>

          {revealed ? (
            <div className="review-answer">
              <p>
                <strong>{current.semitones} semitonos / trastes</strong>
              </p>
              <p>{current.character}</p>
              <p className="tool-hint !mt-1">Referencia: {current.reference}</p>
              <div className="review-grades">
                {GRADES.map((item) => (
                  <button
                    key={item.grade}
                    type="button"
                    className={`review-grade ${item.grade}`}
                    onClick={() => grade(item.grade)}
                    title={item.hint}
                  >
                    <span>{item.label}</span>
                    <small>{item.hint}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="hero-cta mt-4 !py-2.5 !text-[13px]"
              onClick={() => setRevealed(true)}
            >
              <CheckCircle2 className="h-4 w-4" /> Mostrar respuesta
            </button>
          )}
        </div>
      ) : (
        <div className="review-done">
          <CheckCircle2 className="h-8 w-8 text-[var(--accent)]" />
          <p className="mt-2 font-semibold text-[var(--ink)]">
            No quedan repasos pendientes para hoy
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Vuelve mañana o repasa todo el mazo si quieres reforzar.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="action-btn"
              onClick={() => {
                setMode("all");
                resetDeck();
              }}
            >
              Repasar todo el mazo
            </button>
            <button
              type="button"
              className="action-btn active"
              onClick={() => logSession(3, "review", "Repaso espaciado")}
            >
              Registrar 3 min de repaso
            </button>
          </div>
        </div>
      )}

      <p className="tool-hint">
        {answered > 0
          ? `Has revisado ${answered} tarjeta${answered === 1 ? "" : "s"} en esta sesión.`
          : "El algoritmo SM-2 ajusta el próximo repaso según tu seguridad."}
      </p>
    </LabShell>
  );
}
