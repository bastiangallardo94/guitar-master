import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  AudioLines,
  Ear,
  Repeat2,
  Target,
  Timer,
  Wrench,
} from "lucide-react";
import { usePractice } from "../lib/practice";
import { Tabs, TabPanel } from "../components/ui/Tabs";
import { DailyWorkout } from "../components/tools/DailyWorkout";
import { EarTrainer } from "../components/tools/EarTrainer";
import { IntervalChallenge } from "../components/tools/IntervalChallenge";
import { ReviewDeck } from "../components/tools/ReviewDeck";
import { HarmonyEarTrainer } from "../components/tools/HarmonyEarTrainer";
import { VolumeControl } from "../components/tools/VolumeControl";

const VIEW_TABS = [
  { id: "rutina", label: "Rutina de hoy", icon: Timer },
  { id: "oido", label: "Oído", icon: Ear },
  { id: "armonia", label: "Armonía", icon: AudioLines },
  { id: "retos", label: "Retos", icon: Target },
  { id: "repaso", label: "Repaso", icon: Repeat2 },
];

export function TrainingPage() {
  const { todayMinutes, currentStreak, dueReviewCount, earAccuracy, weeklyMinutes } =
    usePractice();
  const [params, setParams] = useSearchParams();
  const requestedView = params.get("view") ?? "rutina";
  const view = VIEW_TABS.some((tab) => tab.id === requestedView) ? requestedView : "rutina";

  const setView = (id: string) => {
    const next = new URLSearchParams(params);
    next.set("view", id);
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="section-eyebrow">Aprender haciendo</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
            Entrenamiento
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Una rutina diaria concreta, entrenamiento auditivo, retos en el mástil y repaso
            espaciado. Cada ejercicio tiene su mapa visual y su audio.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="meta-pill">
              Hoy <strong className="ml-1 text-[var(--ink)]">{Math.round(todayMinutes)} min</strong>
            </span>
            <span className="meta-pill">
              Racha <strong className="ml-1 text-[var(--ink)]">{currentStreak} días</strong>
            </span>
            <span className="meta-pill">
              Semana <strong className="ml-1 text-[var(--ink)]">{Math.round(weeklyMinutes)} min</strong>
            </span>
            <span className="meta-pill">
              Repasos <strong className="ml-1 text-[var(--ink)]">{dueReviewCount}</strong>
            </span>
            <span className="meta-pill">
              Oído <strong className="ml-1 text-[var(--ink)]">{earAccuracy}%</strong>
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VolumeControl />
          <Link to="/herramientas" className="hero-cta !py-2.5 !text-[13px]">
            <Wrench className="h-4 w-4" /> Herramientas
          </Link>
        </div>
      </header>

      <Tabs
        tabs={VIEW_TABS}
        active={view}
        onChange={setView}
        ariaLabel="Vistas del entrenamiento diario"
        className="mb-5"
      />

      <TabPanel id="rutina" active={view}>
        <DailyWorkout />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--accent)]">
              <Timer className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--ink)]">¿Necesitas el cronómetro?</p>
              <p className="text-[11px] text-[var(--muted)]">
                El Módulo 6 incluye la sesión guiada de 30 minutos con bloques automáticos.
              </p>
            </div>
          </div>
          <Link
            to="/mod6#6-2-plan-de-estudio-diario-estructurado-30-minutos-de-alto-impacto"
            className="action-btn"
          >
            Abrir cronómetro <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </TabPanel>

      <TabPanel id="oido" active={view}>
        <EarTrainer />
      </TabPanel>
      <TabPanel id="armonia" active={view}>
        <HarmonyEarTrainer />
      </TabPanel>
      <TabPanel id="retos" active={view}>
        <IntervalChallenge />
      </TabPanel>
      <TabPanel id="repaso" active={view}>
        <ReviewDeck />
      </TabPanel>
    </div>
  );
}
