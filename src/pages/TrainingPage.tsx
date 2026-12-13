import { useState } from "react";
import { Ear, Gauge, Headphones, Mic, Repeat2, Target, Timer, Waves } from "lucide-react";
import { usePractice } from "../lib/practice";
import { getAudioVolume, setAudioVolume } from "../lib/audio";
import { PracticeTimer } from "../components/tools/PracticeTimer";
import { Metronome } from "../components/tools/Metronome";
import { Drone } from "../components/tools/Drone";
import { Tuner } from "../components/tools/Tuner";
import { EarTrainer } from "../components/tools/EarTrainer";
import { ReviewDeck } from "../components/tools/ReviewDeck";
import { IntervalChallenge } from "../components/tools/IntervalChallenge";

const SECTIONS = [
  { id: "practica", label: "Sesión guiada", icon: Timer },
  { id: "tempo", label: "Metrónomo", icon: Gauge },
  { id: "drone", label: "Drone", icon: Waves },
  { id: "afinador", label: "Afinador", icon: Mic },
  { id: "oido", label: "Oído", icon: Ear },
  { id: "reto", label: "Reto", icon: Target },
  { id: "repaso", label: "Repaso", icon: Repeat2 },
];

export function TrainingPage() {
  const { todayMinutes, currentStreak, dueReviewCount, earAccuracy, weeklyMinutes } =
    usePractice();
  const [volume, setVolume] = useState(() => Math.round(getAudioVolume() * 100));

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <header className="mb-8 max-w-3xl">
        <p className="section-eyebrow">Aprender haciendo</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
          Entrenamiento
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Metrónomo, drone, afinador, oído y repaso espaciado en un solo lugar. Todo el audio se
          genera en tu navegador; no se envía nada a ningún servidor.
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
      </header>

      <div className="training-layout">
        <nav className="training-nav" aria-label="Herramientas de entrenamiento">
          {SECTIONS.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="training-nav-link">
              <section.icon className="h-4 w-4" />
              {section.label}
            </a>
          ))}
          <div className="training-volume">
            <label htmlFor="audio-volume">
              <Headphones className="h-3.5 w-3.5" /> Volumen
            </label>
            <input
              id="audio-volume"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(event) => {
                const next = Number(event.target.value);
                setVolume(next);
                void setAudioVolume(next / 100);
              }}
            />
          </div>
        </nav>

        <div className="space-y-6">
          <section id="practica" className="scroll-mt-24">
            <PracticeTimer />
          </section>
          <div className="grid gap-6 xl:grid-cols-2">
            <section id="tempo" className="scroll-mt-24">
              <Metronome />
            </section>
            <section id="drone" className="scroll-mt-24">
              <Drone />
            </section>
          </div>
          <section id="afinador" className="scroll-mt-24">
            <Tuner />
          </section>
          <section id="oido" className="scroll-mt-24">
            <EarTrainer />
          </section>
          <section id="reto" className="scroll-mt-24">
            <IntervalChallenge />
          </section>
          <section id="repaso" className="scroll-mt-24">
            <ReviewDeck />
          </section>
        </div>
      </div>
    </div>
  );
}
