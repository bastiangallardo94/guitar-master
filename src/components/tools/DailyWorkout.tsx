import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  Ear,
  RotateCcw,
  Sparkles,
  Target,
  Wrench,
} from "lucide-react";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote } from "../fretboard/Fretboard";
import {
  CHORD_DEFS,
  PATTERNS,
  ROLE_COLORS,
  intervalBySemitones,
  pitchAt,
  spellNote,
  type Pattern,
} from "../../lib/music";
import { playChord, playInterval, playPitch, playScale } from "../../lib/audio";
import { localDateKey, usePractice } from "../../lib/practice";

const MAX_FRET = 12;
const SCALE_KEYS = ["penta_min", "major", "minor_nat", "blues", "dorian"];
const CHORD_KEYS = ["maj", "min", "maj7", "min7", "dom7"];
const INTERVAL_POOL = [3, 4, 5, 7, 9, 10, 11];
const CHORD_SUFFIX: Record<string, string> = {
  maj: "",
  min: "m",
  maj7: "maj7",
  min7: "m7",
  dom7: "7",
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function positionsForPitches(
  pitchMap: Map<number, { label: string; fill: string }>,
  maxFret = MAX_FRET,
): FretNote[] {
  const notes: FretNote[] = [];
  for (let string = 0; string < 6; string += 1) {
    for (let fret = 0; fret <= maxFret; fret += 1) {
      const pitch = pitchAt(string, fret);
      const match = pitchMap.get(pitch);
      if (match) {
        notes.push({
          string,
          fret,
          label: match.label,
          fill: match.fill,
          radius: fret === 0 ? 9 : 10,
        });
      }
    }
  }
  return notes;
}

function patternNotes(root: number, pattern: Pattern): FretNote[] {
  const map = new Map<number, { label: string; fill: string }>();
  pattern.intervals.forEach((interval) => {
    map.set((root + interval) % 12, {
      label: pattern.labels[interval],
      fill: ROLE_COLORS[pattern.roles[interval]],
    });
  });
  return positionsForPitches(map);
}

interface DailyExercise {
  id: string;
  minutes: number;
  title: string;
  focus: string;
  notes: FretNote[];
  audio: () => void;
  link: string;
  action: string;
  showOctaveLinks?: boolean;
  tag: string;
}

export function DailyWorkout() {
  const { daily, toggleDailyBlock, finishDailyWorkout, resetDaily } = usePractice();

  const exercises = useMemo<DailyExercise[]>(() => {
    const seed = hashString(localDateKey());
    const root = seed % 12;
    const rootName = spellNote(root, 0, "R");
    const intervalSemitones = INTERVAL_POOL[seed % INTERVAL_POOL.length];
    const interval = intervalBySemitones(intervalSemitones);
    const scaleKey = SCALE_KEYS[seed % SCALE_KEYS.length];
    const scale = PATTERNS[scaleKey];
    const chordKey = CHORD_KEYS[seed % CHORD_KEYS.length];
    const chord = CHORD_DEFS[chordKey];
    const chordSymbol = `${rootName}${CHORD_SUFFIX[chordKey] ?? ""}`;

    const noteMap = new Map<number, { label: string; fill: string }>([
      [root, { label: rootName, fill: ROLE_COLORS.root }],
    ]);

    const intervalMap = new Map<number, { label: string; fill: string }>([
      [root, { label: "R", fill: ROLE_COLORS.root }],
      [(root + intervalSemitones) % 12, { label: interval.short, fill: ROLE_COLORS.chord }],
    ]);

    const chordMap = new Map<number, { label: string; fill: string }>();
    chord.intervals.forEach((value, index) => {
      chordMap.set((root + value) % 12, {
        label: chord.labels[index],
        fill:
          index === 0
            ? ROLE_COLORS.root
            : index === chord.intervals.length - 1 && chord.size === 4
              ? ROLE_COLORS.blue
              : ROLE_COLORS.chord,
      });
    });

    return [
      {
        id: "notes",
        minutes: 5,
        tag: "Mapa del mástil",
        title: `Encuentra todas las notas ${rootName}`,
        focus: `Toca ${rootName} en las 6 cuerdas a 60–80 BPM, diciendo el traste en voz alta. Usa las anclas 6ª/5ª y deriva las octavas.`,
        notes: positionsForPitches(noteMap),
        audio: () => playPitch(root, 4),
        link: "/mod1#1-3-entrenador-interactivo-filtro-de-notas-y-mapa-del-mastil",
        action: "Abrir entrenador",
        showOctaveLinks: true,
      },
      {
        id: "interval",
        minutes: 5,
        tag: "Intervalo del día",
        title: `${interval.name} desde ${rootName}`,
        focus: `Toca y canta la ${interval.short} desde ${rootName} en cuerdas 6 y 5. Después búscala desde la 1ª y 2ª cuerda hacia las graves.`,
        notes: positionsForPitches(intervalMap),
        audio: () => playInterval(root, intervalSemitones),
        link: "/mod2#2-3-la-brujula-inversa-de-las-cuerdas-agudas-a-las-graves",
        action: "Abrir brújula",
      },
      {
        id: "scale",
        minutes: 10,
        tag: "Escala del día",
        title: `${scale.name} de ${rootName}`,
        focus: `Toca la escala ascendente y descendente a 70 BPM. Improvisa 8 compases usando solo sus notas y termina en la raíz.`,
        notes: patternNotes(root, scale),
        audio: () => playScale(root, scale.intervals),
        link: "/herramientas?tool=mastil&sub=escalas",
        action: "Explorar en el mástil",
      },
      {
        id: "chord",
        minutes: 10,
        tag: "Aplicación musical",
        title: `${chordSymbol} y sus notas guía`,
        focus: `Pon un drone en ${rootName}, toca el arpegio de ${chordSymbol} y aterriza en la 3ª y la 5ª. Luego improvisa apuntando a esas notas.`,
        notes: positionsForPitches(chordMap),
        audio: () => playChord(root, chord.intervals),
        link: "/herramientas?tool=mastil&sub=inversiones",
        action: "Ver inversiones",
      },
    ];
  }, []);

  const completed = daily.completed.filter((id) => exercises.some((item) => item.id === id));
  const completedMinutes = exercises
    .filter((exercise) => completed.includes(exercise.id))
    .reduce((total, exercise) => total + exercise.minutes, 0);
  const progress = Math.round((completed.length / exercises.length) * 100);
  const dateLabel = new Date().toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <section className="daily-workout">
      <header className="daily-header">
        <div className="min-w-0">
          <p className="section-eyebrow">Hoy · {dateLabel}</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
            Entrenamiento diario
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Cuatro ejercicios concretos con su mapa en el mástil, audio y una tarea clara.
            Completa los bloques y registra la sesión al final.
          </p>
        </div>
        <div className="daily-score">
          <div className="daily-ring">
            <svg viewBox="0 0 44 44" className="-rotate-90">
              <circle cx="22" cy="22" r="18" fill="none" stroke="var(--line)" strokeWidth="4" />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${(progress / 100) * 113.1} 113.1`}
              />
            </svg>
            <span>{progress}%</span>
          </div>
          <div>
            <p className="text-lg font-semibold text-[var(--ink)]">
              {completed.length}/{exercises.length}
            </p>
            <p className="text-[10.5px] text-[var(--muted)]">
              {completedMinutes} de 30 min · {daily.finished ? "sesión registrada" : "en curso"}
            </p>
          </div>
        </div>
      </header>

      <div className="daily-progress-track">
        <span style={{ width: `${progress}%` }} />
      </div>

      {daily.finished && (
        <div className="daily-finished-banner">
          <CheckCircle2 className="h-5 w-5" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-[var(--ink)]">
              Entrenamiento de hoy completado · {daily.loggedMinutes} min registrados
            </p>
            <p className="text-xs text-[var(--muted)]">
              Vuelve mañana para una rutina nueva o repite esta sesión si quieres reforzar.
            </p>
          </div>
          <button type="button" className="action-btn" onClick={resetDaily}>
            <RotateCcw className="h-3.5 w-3.5" /> Repetir
          </button>
        </div>
      )}

      <div className="daily-grid">
        {exercises.map((exercise, index) => {
          const done = completed.includes(exercise.id);
          return (
            <article
              key={exercise.id}
              className={`daily-card ${done ? "done" : ""} ${daily.finished ? "locked" : ""}`}
            >
              <div className="daily-card-top">
                <span className="daily-block-badge">
                  Bloque {index + 1} · {exercise.minutes} min
                </span>
                <button
                  type="button"
                  className={`daily-done ${done ? "active" : ""}`}
                  onClick={() => toggleDailyBlock(exercise.id)}
                  disabled={daily.finished}
                  aria-pressed={done}
                >
                  {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                  {done ? "Hecho" : "Marcar"}
                </button>
              </div>

              <p className="daily-tag">{exercise.tag}</p>
              <h3 className="daily-title">{exercise.title}</h3>
              <p className="daily-focus">{exercise.focus}</p>

              <div className="daily-board">
                <Fretboard
                  notes={exercise.notes}
                  numFrets={MAX_FRET}
                  compact
                  showOctaveLinks={exercise.showOctaveLinks}
                  ariaLabel={`${exercise.title}: mapa en el mástil`}
                />
              </div>

              <div className="daily-actions">
                <button type="button" className="action-btn" onClick={exercise.audio}>
                  ▶ Escuchar
                </button>
                <Link to={exercise.link} className="action-btn">
                  {exercise.action} <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="daily-footer">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--muted)]">
          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-3.5 w-3.5" /> {completedMinutes} min completados
          </span>
          <span className="inline-flex items-center gap-1">
            <Target className="h-3.5 w-3.5" /> Meta: 30 min
          </span>
          <span className="inline-flex items-center gap-1">
            <Ear className="h-3.5 w-3.5" /> Escucha antes de tocar
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/herramientas" className="action-btn">
            <Wrench className="h-3.5 w-3.5" /> Herramientas
          </Link>
          <button
            type="button"
            className="hero-cta !py-2.5 !text-[13px]"
            onClick={() => finishDailyWorkout(completedMinutes)}
            disabled={daily.finished || completed.length === 0}
          >
            {daily.finished ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> Sesión registrada
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Finalizar y registrar {completedMinutes || 0} min
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
