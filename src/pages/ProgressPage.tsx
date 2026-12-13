import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  Ear,
  Flame,
  Goal,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { sections, shortTitle } from "../lib/content";
import { CHORD_DEFS, STRING_LABELS, spellNote } from "../lib/music";
import { useProgress } from "../lib/app-state";
import { usePractice } from "../lib/practice";
import { MODULE_ICONS, MODULE_LABELS } from "../components/module-icons";

const KIND_LABELS: Record<string, string> = {
  guided: "Sesión guiada",
  ear: "Entrenamiento auditivo",
  review: "Repaso espaciado",
  free: "Práctica libre",
};

export function ProgressPage() {
  const { completed, isComplete, toggleComplete, reset, percent } = useProgress();
  const {
    totalMinutes,
    totalSessions,
    todayMinutes,
    currentStreak,
    weeklyMinutes,
    weeklyChart,
    goals,
    setGoals,
    sessions,
    savedVoicings,
    removeVoicing,
    dueReviewCount,
    earAccuracy,
    resetPractice,
  } = usePractice();

  const [minutesGoal, setMinutesGoal] = useState(goals.weeklyMinutes);
  const [sessionsGoal, setSessionsGoal] = useState(goals.weeklySessions);
  const maxMinutes = Math.max(60, ...weeklyChart.map((day) => day.minutes));
  const weekPercent = Math.min(100, Math.round((weeklyMinutes / Math.max(1, goals.weeklyMinutes)) * 100));

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="section-eyebrow">Tu recorrido</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
            Progreso
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Estadísticas de práctica, objetivos semanales, módulos completados y voicings
            guardados. Todo se almacena localmente en este navegador.
          </p>
        </div>
        <Link to="/entrenamiento" className="hero-cta !py-2.5 !text-[13px]">
          <Clock3 className="h-4 w-4" /> Ir a entrenamiento
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="stat-card">
          <span className="stat-icon"><Clock3 className="h-4 w-4" /></span>
          <p className="stat-value">{Math.round(totalMinutes)}<small> min</small></p>
          <p className="stat-label">Práctica total · {totalSessions} sesiones</p>
        </div>
        <div className="stat-card">
          <span className="stat-icon"><Flame className="h-4 w-4" /></span>
          <p className="stat-value">{currentStreak}<small> días</small></p>
          <p className="stat-label">Racha actual · hoy {Math.round(todayMinutes)} min</p>
        </div>
        <div className="stat-card">
          <span className="stat-icon"><Goal className="h-4 w-4" /></span>
          <p className="stat-value">{weekPercent}%</p>
          <p className="stat-label">Objetivo semanal · {Math.round(weeklyMinutes)}/{goals.weeklyMinutes} min</p>
        </div>
        <div className="stat-card">
          <span className="stat-icon"><Ear className="h-4 w-4" /></span>
          <p className="stat-value">{earAccuracy}%</p>
          <p className="stat-label">Precisión auditiva · {dueReviewCount} repasos pendientes</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="section-eyebrow">Últimos 7 días</p>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                Ritmo de práctica
              </h2>
            </div>
            <BarChart3 className="h-5 w-5 text-[var(--accent)]" />
          </div>

          <div className="weekly-chart" role="img" aria-label="Minutos practicados en los últimos siete días">
            {weeklyChart.map((day) => (
              <div key={day.date} className="weekly-bar-wrap">
                <span className="weekly-bar-value">{day.minutes > 0 ? `${Math.round(day.minutes)}` : ""}</span>
                <div className="weekly-bar-track">
                  <div
                    className="weekly-bar"
                    style={{ height: `${Math.max(2, (day.minutes / maxMinutes) * 100)}%` }}
                  />
                </div>
                <span className="weekly-bar-label">{day.label}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-[11px] font-semibold text-[var(--ink)]">Sesiones recientes</p>
              {sessions.length === 0 ? (
                <p className="text-xs text-[var(--muted)]">
                  Aún no hay sesiones. Empieza con la sesión guiada de 30 minutos.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {sessions.slice(0, 6).map((session) => (
                    <li key={session.id} className="flex items-center justify-between border-b border-[var(--line)] pb-1.5 text-xs last:border-0">
                      <span className="text-[var(--muted)]">
                        {new Date(session.at).toLocaleDateString("es", { day: "2-digit", month: "short" })}{" "}
                        · {KIND_LABELS[session.kind] ?? session.kind}
                      </span>
                      <strong className="text-[var(--ink)]">{session.minutes} min</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="mb-1 text-[11px] font-semibold text-[var(--ink)]">Objetivo semanal</p>
              <div className="grid grid-cols-2 gap-2">
                <label className="min-w-0 text-[11px] text-[var(--muted)]">
                  Minutos
                  <input
                    type="number"
                    min={10}
                    max={1000}
                    value={minutesGoal}
                    onChange={(event) => setMinutesGoal(Number(event.target.value))}
                    className="lab-select mt-1"
                  />
                </label>
                <label className="min-w-0 text-[11px] text-[var(--muted)]">
                  Sesiones
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={sessionsGoal}
                    onChange={(event) => setSessionsGoal(Number(event.target.value))}
                    className="lab-select mt-1"
                  />
                </label>
              </div>
              <button
                type="button"
                className="action-btn mt-2"
                onClick={() =>
                  setGoals({
                    weeklyMinutes: Math.max(10, minutesGoal || 90),
                    weeklySessions: Math.max(1, sessionsGoal || 5),
                  })
                }
              >
                Guardar objetivo
              </button>
              <p className="mt-2 text-[11px] leading-relaxed text-[var(--muted)]">
                Un objetivo realista: 90 minutos y 5 sesiones por semana. La constancia pesa más
                que la duración.
              </p>
            </div>
          </div>
        </section>

        <section className="min-w-0 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="section-eyebrow">Guía</p>
              <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
                Capítulos
              </h2>
            </div>
            <span className="text-xs font-semibold text-[var(--accent)]">
              {completed.length}/{sections.length} · {percent}%
            </span>
          </div>

          <ul className="mt-3 space-y-1">
            {sections.map((section) => {
              const Icon = MODULE_ICONS[section.id];
              const done = isComplete(section.id);
              return (
                <li key={section.id}>
                  <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[var(--surface-2)]">
                    <button
                      type="button"
                      onClick={() => toggleComplete(section.id)}
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-md ${
                        done ? "bg-[var(--accent)] text-[#1c1208]" : "bg-[var(--surface-2)] text-[var(--muted)]"
                      }`}
                      aria-label={done ? `Desmarcar ${shortTitle(section)}` : `Completar ${shortTitle(section)}`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-3.5 w-3.5" />}
                    </button>
                    <Link
                      to={`/${section.id}`}
                      className="min-w-0 flex-1 truncate text-xs text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      <span className="mr-1.5 font-mono text-[10px] text-[var(--muted)]">
                        {MODULE_LABELS[section.id]}
                      </span>
                      {shortTitle(section)}
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--line)] pt-3">
            <button
              type="button"
              className="action-btn"
              onClick={() => {
                if (window.confirm("¿Reiniciar el progreso de los capítulos?")) reset();
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reiniciar guía
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={() => {
                if (window.confirm("¿Borrar sesiones, repasos y voicings guardados?")) resetPractice();
              }}
            >
              <Trash2 className="h-3.5 w-3.5" /> Borrar práctica
            </button>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="section-eyebrow">Tu biblioteca</p>
            <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
              Voicings guardados
            </h2>
          </div>
          <span className="text-xs text-[var(--muted)]">{savedVoicings.length} guardados</span>
        </div>

        {savedVoicings.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--muted)]">
            Aún no has guardado voicings. En el{" "}
            <Link to="/mod4#4-4-explorador-interactivo-de-inversiones-acordes-de-3-y-4-notas" className="text-[var(--accent)] underline">
              explorador de inversiones
            </Link>{" "}
            puedes guardar cualquier posición para practicarla después.
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {savedVoicings.map((voicing) => (
              <div key={voicing.id} className="rounded-xl border border-[var(--line)] bg-[var(--surface-2)] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink)]">
                      {spellNote(voicing.root, 0, "R")}{" "}
                      {CHORD_DEFS[voicing.chordKey]?.name ?? voicing.chordKey}
                    </p>
                    <p className="mono mt-0.5 text-[10.5px] text-[var(--muted)]">
                      {voicing.notes
                        .map((note) => `${STRING_LABELS[note.string]}:${note.fret}`)
                        .join(" · ")}
                    </p>
                    <p className="mt-0.5 text-[10px] text-[var(--muted)]">
                      {voicing.stringSet === "all" ? "Mapa completo" : `Cuerdas ${voicing.stringSet}`}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded p-1 text-[var(--muted)] hover:bg-[var(--surface)] hover:text-red-500"
                    onClick={() => removeVoicing(voicing.id)}
                    aria-label="Eliminar voicing"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
