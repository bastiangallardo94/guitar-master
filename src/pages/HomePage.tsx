import { Link } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpenText,
  CheckCircle2,
  Clock3,
  Dumbbell,
  Ear,
  FileMusic,
  FlaskConical,
  Gauge,
  Guitar,
  Layers,
  ListTree,
  Map,
  Mic,
  MoveUpRight,
  Music4,
  Repeat2,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";
import {
  MODULE_DESCRIPTIONS,
  SECTION_CONTENT,
  manifest,
  sections,
  shortTitle,
} from "../lib/content";
import { useProgress } from "../lib/app-state";
import { usePractice } from "../lib/practice";
import { SONGBOOK_SONGS } from "../data/songbook";
import { MODULE_ICONS, MODULE_LABELS } from "../components/module-icons";
import { Fretboard } from "../components/fretboard/Fretboard";
import type { FretNote } from "../components/fretboard/Fretboard";
import {
  NOTE_NAMES,
  PATTERNS,
  ROLE_COLORS,
  pitchAt,
  type Pattern,
} from "../lib/music";

const TOTAL_MINUTES = sections.reduce((total, section) => total + section.readingMinutes, 0);
const LAB_COUNT = sections.reduce(
  (total, section) => total + (SECTION_CONTENT[section.id]?.match(/<!--LAB:/g) ?? []).length,
  0,
);

const PILLARS = [
  {
    icon: Map,
    title: "Geometría desde la raíz",
    text: "Ubica cada intervalo partiendo de una nota R, no de una caja memorizada.",
  },
  {
    icon: Ear,
    title: "Reconocimiento auditivo",
    text: "Asocia la distancia física con una emoción y canta antes de pisar.",
  },
  {
    icon: Layers,
    title: "Horizontal + vertical",
    text: "Conecta el mástil a lo largo de una cuerda y a través de las seis.",
  },
  {
    icon: Target,
    title: "Aplicación musical real",
    text: "Toca sobre un drone o una progresión y aterriza en las notas del acorde.",
  },
];

const LABS = [
  {
    title: "Entrenador de notas",
    description: "Ilumina todas las posiciones de una nota y practica con el modo desafío.",
    to: "/mod1#1-3-entrenador-interactivo-filtro-de-notas-y-mapa-del-mastil",
    icon: Map,
    tag: "Módulo 1",
  },
  {
    title: "Explorador de inversiones",
    description: "Tríadas y cuatríadas por juego de cuerdas, inversión y bajo.",
    to: "/mod4#4-4-explorador-interactivo-de-inversiones-acordes-de-3-y-4-notas",
    icon: Layers,
    tag: "Módulo 4",
  },
  {
    title: "Campo armónico",
    description: "Las 7 tríadas de una escala, sus funciones y sus inversiones.",
    to: "/mod5#5-3-generador-interactivo-de-triadas-de-la-escala-campo-armonico-en-el-mastil",
    icon: Music4,
    tag: "Módulo 5",
  },
  {
    title: "Laboratorio del mástil",
    description: "Elige raíz, patrón y etiqueta: explora el diapasón sin límites.",
    to: "/mod7",
    icon: FlaskConical,
    tag: "Módulo 7",
  },
];

function buildPatternNotes(root: number, pattern: Pattern): FretNote[] {
  const notes: FretNote[] = [];
  for (let string = 0; string < 6; string += 1) {
    for (let fret = 0; fret <= 12; fret += 1) {
      const pitch = pitchAt(string, fret);
      const interval = (pitch - root + 12) % 12;
      if (pattern.intervals.includes(interval)) {
        notes.push({
          string,
          fret,
          fill: ROLE_COLORS[pattern.roles[interval]],
          label: pattern.labels[interval],
          radius: 8.5,
        });
      }
    }
  }
  return notes;
}

const heroNotes = buildPatternNotes(9, PATTERNS.penta_min);

export function HomePage() {
  const { completedCount, percent, isComplete, lastVisited } = useProgress();
  const {
    todayMinutes,
    currentStreak,
    dueReviewCount,
    weeklyMinutes,
    goals,
  } = usePractice();
  const total = sections.length;
  const startSection = lastVisited
    ? sections.find((section) => section.id === lastVisited)
    : sections[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--hero-bg)]">
        <div className="pointer-events-none absolute inset-0 opacity-[0.35]">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[var(--accent)]/20 blur-3xl" />
          <div className="absolute right-0 top-40 h-80 w-80 rounded-full bg-[#0f766e]/20 blur-3xl" />
          <div className="hero-strings" />
        </div>

        <div className="relative mx-auto grid max-w-[1280px] gap-10 px-4 pb-14 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:px-8 lg:pb-20 lg:pt-20">
          <div>
            <div className="mb-5 flex flex-wrap items-center gap-2">
              <span className="hero-badge">
                <Sparkles className="h-3.5 w-3.5" />
                Edición interactiva
              </span>
              <span className="hero-badge secondary">Notación inglesa</span>
              <span className="hero-badge secondary">+{LAB_COUNT} laboratorios</span>
            </div>

            <h1 className="font-display text-[2.6rem] font-semibold leading-[0.98] tracking-tight text-[var(--hero-ink)] sm:text-[3.4rem] lg:text-[4.1rem]">
              Dominando
              <span className="block italic text-[var(--accent)]">el Mástil</span>
            </h1>

            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[var(--hero-muted)] sm:text-base">
              {manifest.app.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to={`/${startSection?.id ?? "mod1"}`} className="hero-cta">
                {lastVisited ? "Continuar la guía" : "Empezar por el método"}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/mod7" className="hero-cta-secondary">
                <FlaskConical className="h-4 w-4" />
                Abrir laboratorio
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-[var(--hero-line)] pt-6">
              <div>
                <dt className="hero-stat-label">Capítulos</dt>
                <dd className="hero-stat">{total}</dd>
              </div>
              <div>
                <dt className="hero-stat-label">Laboratorios</dt>
                <dd className="hero-stat">{LAB_COUNT}</dd>
              </div>
              <div>
                <dt className="hero-stat-label">Teoría</dt>
                <dd className="hero-stat">
                  {TOTAL_MINUTES}
                  <span className="ml-0.5 text-base font-normal"> min</span>
                </dd>
              </div>
            </dl>
          </div>

          <div className="relative">
            <div className="hero-fret-card">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94a3b8]">
                    Vista previa · A menor pentatónica
                  </p>
                  <p className="mt-1 font-display text-lg text-white">
                    R — b3 — 4 — 5 — b7
                  </p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-[#cbd5e1]">
                  12 trastes
                </span>
              </div>
              <Fretboard notes={heroNotes} numFrets={12} ariaLabel="Vista previa de A menor pentatónica" />
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[10.5px] text-[#94a3b8]">
                <span className="inline-flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-[#dc2626]" /> Raíz
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-[#059669]" /> Notas del acorde
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <i className="h-2 w-2 rounded-full bg-[#2563eb]" /> Notas de la escala
                </span>
                <span className="ml-auto font-mono text-[#cbd5e1]">A · C · D · E · G</span>
              </div>
            </div>
            <div className="ml-auto mt-3 hidden w-fit rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-[11px] shadow-xl sm:block">
              <span className="font-semibold text-[var(--ink)]">
                {completedCount}/{total}
              </span>{" "}
              capítulos completados · {percent}%
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Route / modules */}
        <section className="py-14 lg:py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">La ruta</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
                Un sistema, siete módulos
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                Cada módulo añade una capa sobre la anterior: notas → intervalos → escalas →
                acordes → armonía → aplicación. Los laboratorios están dentro del contexto donde
                tienen sentido.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[var(--muted)]">
              <Link
                to="/indice"
                className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
              >
                <ListTree className="h-4 w-4" /> Ver índice completo
              </Link>
              <span className="hidden items-center gap-1.5 sm:inline-flex">
                <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" /> Tu progreso se guarda
              </span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {sections.map((section, index) => {
              const Icon = MODULE_ICONS[section.id] ?? Guitar;
              const complete = isComplete(section.id);
              const isMethod = section.id === "metodologia";
              return (
                <Link
                  key={section.id}
                  to={`/${section.id}`}
                  className={`module-card group ${isMethod ? "module-card-method" : ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className={`grid h-10 w-10 place-items-center rounded-xl ${
                        complete
                          ? "bg-[var(--accent)] text-[#1c1208]"
                          : "bg-[var(--surface-2)] text-[var(--accent)]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="module-card-number">
                      {MODULE_LABELS[section.id] ?? String(index).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-[var(--ink)]">
                    {shortTitle(section)}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--muted)]">
                    {MODULE_DESCRIPTIONS[section.id]}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3 w-3" /> {section.readingMinutes} min
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-[var(--ink)] opacity-0 transition group-hover:opacity-100">
                        Abrir <MoveUpRight className="h-3 w-3" />
                      </span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          complete ? "w-full bg-[var(--accent)]" : "w-0"
                        }`}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Labs */}
        <section className="border-t border-[var(--line)] py-14 lg:py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">Aprender haciendo</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
                Laboratorios, un mismo mástil
              </h2>
            </div>
            <Link
              to="/mod7"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Abrir el laboratorio libre <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {LABS.map((lab) => (
              <Link key={lab.title} to={lab.to} className="lab-card group">
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
                    <lab.icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    {lab.tag}
                  </span>
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-[var(--ink)]">{lab.title}</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                  {lab.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] opacity-0 transition group-hover:opacity-100">
                  Probarlo <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Practice tools */}
        <section className="border-t border-[var(--line)] py-14 lg:py-16">
          <div className="mb-7">
            <p className="section-eyebrow">Sonido y constancia</p>
            <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
              Practica, escucha y mide tu avance
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
              Metrónomo, drone, afinador, entrenamiento auditivo y repaso espaciado. Todo funciona
              en el navegador y guarda tu progreso localmente.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Link to="/entrenamiento" className="tool-home-card group">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--accent)] text-[#1c1208]">
                  <Dumbbell className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Herramientas
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[var(--ink)]">
                Entrenamiento
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Rutina diaria con cuatro ejercicios visuales, oído, retos y repaso espaciado.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> Hoy {Math.round(todayMinutes)} min</span>
                <span className="inline-flex items-center gap-1"><Repeat2 className="h-3.5 w-3.5" /> {dueReviewCount} repasos</span>
                <span className="inline-flex items-center gap-1"><Ear className="h-3.5 w-3.5" /> Oído</span>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]">
                Abrir entrenamiento <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link to="/herramientas" className="tool-home-card group">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--accent)]">
                  <Wrench className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Práctica
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[var(--ink)]">
                Herramientas
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Afinador, metrónomo, drone y mástiles con filtros de escalas, tríadas e inversiones.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1"><Mic className="h-3.5 w-3.5" /> Afinador</span>
                <span className="inline-flex items-center gap-1"><Gauge className="h-3.5 w-3.5" /> Tempo</span>
                <span className="inline-flex items-center gap-1"><Layers className="h-3.5 w-3.5" /> Mástil</span>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]">
                Abrir herramientas <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link to="/canciones" className="tool-home-card group">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--accent)]">
                  <FileMusic className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Análisis
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[var(--ink)]">
                Song Lab
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Pega los acordes, detecta tonalidad, grados romanos, excepciones y guarda tu chart.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1">Tonalidad</span>
                <span className="inline-flex items-center gap-1">Grados</span>
                <span className="inline-flex items-center gap-1">Capo</span>
                <span className="inline-flex items-center gap-1">Chart</span>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]">
                Abrir Song Lab <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>

            <Link to="/progreso" className="tool-home-card group">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--accent)]">
                  <BarChart3 className="h-5 w-5" />
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                  Tu recorrido
                </span>
              </div>
              <h3 className="mt-4 font-display text-xl font-semibold text-[var(--ink)]">
                Progreso
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--muted)]">
                Racha de {currentStreak} día{currentStreak === 1 ? "" : "s"}, objetivos semanales,
                historial y voicings guardados.
              </p>
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[10.5px] text-[var(--muted)]">
                  <span>Objetivo semanal</span>
                  <span className="font-semibold text-[var(--ink)]">
                    {Math.round(weeklyMinutes)} / {goals.weeklyMinutes} min
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                  <div
                    className="h-full rounded-full bg-[var(--accent)]"
                    style={{ width: `${Math.min(100, (weeklyMinutes / Math.max(1, goals.weeklyMinutes)) * 100)}%` }}
                  />
                </div>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)]">
                Ver estadísticas <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </section>

        {/* Songbook */}
        <section className="border-t border-[var(--line)] py-14 lg:py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-eyebrow">Para tocar y cantar</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
                Cancionero actual
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
                Las canciones que estamos tocando: letra, acordes alineados, cejilla, transporte y
                enlace directo a YouTube.
              </p>
            </div>
            <Link
              to="/cancionero"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Abrir cancionero <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {SONGBOOK_SONGS.map((song) => (
              <Link
                key={song.id}
                to={`/cancionero?song=${song.id}`}
                className="songbook-home-card group"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--accent)]/10 text-[var(--accent)]">
                    <BookOpenText className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    {song.year ?? "Canción"}
                  </span>
                </div>
                <h3 className="mt-3.5 text-sm font-semibold text-[var(--ink)]">{song.title}</h3>
                <p className="mt-1 text-[12px] text-[var(--muted)]">
                  {song.artist} · Tono {song.key}
                  {song.capo > 0 ? ` · Cejilla ${song.capo}` : ""}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] opacity-0 transition group-hover:opacity-100">
                  Ver letra y acordes <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Method pillars */}
        <section className="border-t border-[var(--line)] py-14 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="section-eyebrow">Cómo se estudia</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
                Los 4 pilares del método
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                La guía no colecciona diagramas: entrena cuatro habilidades en paralelo para que
                el mapa no se rompa cuando cambias de tonalidad o de zona.
              </p>
              <Link
                to="/metodologia"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)] hover:underline"
              >
                Leer la metodología <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {PILLARS.map((pillar, index) => (
                <div key={pillar.title} className="pillar-card">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--accent)]">
                      <pillar.icon className="h-4 w-4" />
                    </span>
                    <span className="text-[10px] font-semibold tabular-nums text-[var(--muted)]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[var(--ink)]">{pillar.title}</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                    {pillar.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Continue */}
        <section className="pb-16">
          <div className="continue-banner">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--accent)] text-[#1c1208]">
                <Guitar className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                  {completedCount === total ? "Guía completada" : "Siguiente paso"}
                </p>
                <p className="mt-0.5 font-display text-xl font-semibold text-[var(--ink)]">
                  {completedCount === total
                    ? "Vuelve al laboratorio y aplícalo"
                    : lastVisited
                      ? `Continúa con ${shortTitle(sections.find((section) => section.id === lastVisited) ?? sections[0])}`
                      : "Empieza por el método de los 4 pilares"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-[var(--muted)]">
                {completedCount} de {total} módulos · {percent}%
              </span>
              <Link
                to={`/${completedCount === total ? "mod7" : (lastVisited ?? "metodologia")}`}
                className="hero-cta !py-2.5 !text-[13px]"
              >
                {completedCount === total ? "Ir al laboratorio" : "Continuar"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-3 px-4 py-8 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <strong className="text-[var(--ink)]">Dominando el Mástil</strong> · Guía interactiva
            de intervalos, escalas, armonía y geometría de guitarra.
          </p>
          <p>
            {NOTE_NAMES.length} notas · {sections.length} capítulos · hecho para practicar.
          </p>
          <a
            href="https://github.com/bastiangallardo94/guitar-master"
            target="_blank"
            rel="noreferrer"
            className="transition hover:text-[var(--ink)]"
          >
            Código en GitHub ↗
          </a>
        </div>
      </footer>
    </div>
  );
}
