import { useEffect, useMemo, useRef, useState } from "react";
import { Cable, CheckCircle2, Lightbulb, Play, SkipForward, XCircle } from "lucide-react";import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote } from "../fretboard/Fretboard";
import {
  NOTE_NAMES,
  STRING_LABELS,
  STRING_NAMES,
  intervalBySemitones,
  pitchAt,
  spellNote,
} from "../../lib/music";
import { playNoteAt, playPitch } from "../../lib/audio";
import { connectMidi, type MidiSession } from "../../lib/midi";
import { usePractice } from "../../lib/practice";
import { LabField, LabLegend, LabShell } from "../labs/LabUI";
import { track } from "../../lib/analytics";

type Zone = "highToLow" | "lowToHigh" | "both";
type Result = "correct" | "wrong" | null;

interface Challenge {
  rootPitch: number;
  rootString: number;
  targetString: number;
  semitones: number;
  targetPitch: number;
  rootFrets: number[];
  octaveFrets: number[];
  targetFrets: number[];
}

const BASIC_INTERVALS = [2, 3, 4, 5, 7, 9, 10, 11];
const ALL_INTERVALS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function makeChallenge(zone: Zone, pool: number[]): Challenge {
  const rootPitch = Math.floor(Math.random() * 12);
  let rootString: number;
  let targetString: number;

  if (zone === "highToLow") {
    rootString = pick([0, 1]);
    targetString = pick(
      Array.from({ length: 6 }, (_, index) => index).filter((string) => string > rootString),
    );
  } else if (zone === "lowToHigh") {
    rootString = pick([4, 5]);
    targetString = pick(
      Array.from({ length: 6 }, (_, index) => index).filter((string) => string < rootString),
    );
  } else {
    rootString = Math.floor(Math.random() * 6);
    targetString = pick(
      Array.from({ length: 6 }, (_, index) => index).filter((string) => string !== rootString),
    );
  }

  const semitones = pick(pool);
  const targetPitch = (rootPitch + semitones) % 12;
  const rootFrets = Array.from({ length: 16 }, (_, fret) => fret).filter(
    (fret) => pitchAt(rootString, fret) === rootPitch,
  );
  const octaveFrets = Array.from({ length: 16 }, (_, fret) => fret).filter(
    (fret) => pitchAt(targetString, fret) === rootPitch,
  );
  const targetFrets = Array.from({ length: 16 }, (_, fret) => fret).filter(
    (fret) => pitchAt(targetString, fret) === targetPitch,
  );

  return {
    rootPitch,
    rootString,
    targetString,
    semitones,
    targetPitch,
    rootFrets,
    octaveFrets,
    targetFrets,
  };
}

export function IntervalChallenge() {
  const [zone, setZone] = useState<Zone>("highToLow");
  const [difficulty, setDifficulty] = useState<"basic" | "all">("basic");
  const [challenge, setChallenge] = useState<Challenge>(() =>
    makeChallenge("highToLow", BASIC_INTERVALS),
  );
  const [result, setResult] = useState<Result>(null);
  const [wrongNote, setWrongNote] = useState<{ string: number; fret: number } | null>(null);
  const [hint, setHint] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0, streak: 0 });
  const [midiStatus, setMidiStatus] = useState("");
  const [midiConnected, setMidiConnected] = useState(false);
  const midiRef = useRef<MidiSession | null>(null);
  const targetPitchRef = useRef(challenge.targetPitch);
  const resultRef = useRef<Result>(null);
  const { logSession } = usePractice();

  useEffect(() => {
    targetPitchRef.current = challenge.targetPitch;
  }, [challenge.targetPitch]);

  useEffect(() => {
    resultRef.current = result;
  }, [result]);

  useEffect(() => {
    return () => {
      midiRef.current?.stop();
    };
  }, []);

  const pool = difficulty === "basic" ? BASIC_INTERVALS : ALL_INTERVALS;
  const interval = intervalBySemitones(challenge.semitones);
  const rootName = spellNote(challenge.rootPitch, 0, "R");
  const targetName = spellNote(challenge.rootPitch, challenge.semitones, interval.short);

  const notes: FretNote[] = useMemo(() => {
    const list: FretNote[] = [];
    challenge.rootFrets.forEach((fret) => {
      list.push({ string: challenge.rootString, fret, fill: "#dc2626", label: "R", radius: 11.5 });
    });
    if (hint || result) {
      challenge.octaveFrets.forEach((fret) => {
        list.push({
          string: challenge.targetString,
          fret,
          fill: "#7c2d12",
          label: "R",
          radius: 7.5,
          stroke: "#fb923c",
        });
      });
    }
    if (result === "correct") {
      challenge.targetFrets.forEach((fret) => {
        list.push({ string: challenge.targetString, fret, fill: "#059669", label: interval.short });
      });
    }
    if (result === "wrong") {
      challenge.targetFrets.forEach((fret) => {
        list.push({ string: challenge.targetString, fret, fill: "#059669", label: interval.short });
      });
      if (wrongNote) {
        list.push({
          string: wrongNote.string,
          fret: wrongNote.fret,
          fill: "#ef4444",
          label: NOTE_NAMES[pitchAt(wrongNote.string, wrongNote.fret)],
          stroke: "#ffffff",
        });
      }
    }
    return list;
  }, [challenge, hint, result, wrongNote, interval.short]);

  const registerAnswer = (correct: boolean) => {
    if (resultRef.current) return;
    resultRef.current = correct ? "correct" : "wrong";
    setResult(correct ? "correct" : "wrong");
    track("interval_challenge_answer", {
      correct: correct ? 1 : 0,
      semitones: challenge.semitones,
    });
    setScore((current) => {
      const next = {
        correct: current.correct + (correct ? 1 : 0),
        total: current.total + 1,
        streak: correct ? current.streak + 1 : 0,
      };
      if (correct && next.correct % 5 === 0) {
        logSession(2, "free", "Retos de intervalos");
      }
      return next;
    });
  };

  const handleCellClick = (string: number, fret: number) => {
    if (result) return;
    const correct =
      string === challenge.targetString && pitchAt(string, fret) === challenge.targetPitch;
    if (!correct) setWrongNote({ string, fret });
    void playNoteAt(string, fret);
    registerAnswer(correct);
  };

  const newChallenge = () => {
    setChallenge(makeChallenge(zone, pool));
    setResult(null);
    setWrongNote(null);
    setHint(false);
  };

  const toggleMidi = async () => {
    if (midiRef.current) {
      midiRef.current.stop();
      midiRef.current = null;
      setMidiConnected(false);
      setMidiStatus("");
      return;
    }
    try {
      const session = await connectMidi((note) => {
        if (resultRef.current) return;
        const pitch = note % 12;
        if (pitch === targetPitchRef.current) {
          registerAnswer(true);
        }
      });
      if (session) {
        midiRef.current = session;
        setMidiConnected(true);
        setMidiStatus(`MIDI: ${session.inputNames.join(", ")}`);
      } else {
        setMidiStatus("No se detectaron dispositivos MIDI.");
      }
    } catch {
      setMidiStatus("MIDI no disponible o permiso denegado.");
    }
  };

  return (
    <LabShell title="Reto de intervalos">
      <div className="ear-hero">
        <div>
          <p className="ear-question-label">Encuentra la nota en el mástil</p>
          <p className="ear-root">
            <strong>{interval.name}</strong> ({interval.short}, +{challenge.semitones} trastes)
            desde <strong>{rootName}</strong> en {STRING_NAMES[challenge.rootString]} · busca en{" "}
            <strong>{STRING_NAMES[challenge.targetString]}</strong>
          </p>
          <p className="tool-hint !mt-0">
            Haz clic en el traste correcto o toca la nota con tu instrumento MIDI. La nota
            buscada es <strong>{targetName}</strong>.
          </p>
        </div>
        <div className="ear-score">
          <span>Sesión <strong>{score.correct}/{score.total}</strong></span>
          <span>Racha <strong>{score.streak}</strong></span>
          {midiStatus && <span className="mono text-[10px]">{midiStatus}</span>}
        </div>
      </div>

      <div className="mod1-toolbar">
        <div className="mod1-actions">
          <button type="button" className="action-btn" onClick={() => playPitch(challenge.rootPitch, 4)}>
            <Play className="h-3.5 w-3.5" /> Oír raíz
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={() => playNoteAt(challenge.targetString, challenge.targetFrets[0])}
          >
            <Play className="h-3.5 w-3.5" /> Oír solución
          </button>
          <button type="button" className="action-btn" onClick={() => setHint(true)}>
            <Lightbulb className="h-3.5 w-3.5" /> Ver pista
          </button>
          <button type="button" className={`action-btn ${midiConnected ? "active" : ""}`} onClick={() => void toggleMidi()}>
            <Cable className="h-3.5 w-3.5" /> MIDI
          </button>
          <button type="button" className="action-btn" onClick={newChallenge}>
            <SkipForward className="h-3.5 w-3.5" /> Nuevo reto
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <LabField label="Zona del mástil">
          <select
            className="lab-select"
            value={zone}
            onChange={(event) => {
              const next = event.target.value as Zone;
              setZone(next);
              setChallenge(makeChallenge(next, pool));
              setResult(null);
              setWrongNote(null);
              setHint(false);
            }}
          >
            <option value="highToLow">Agudas → graves</option>
            <option value="lowToHigh">Graves → agudas</option>
            <option value="both">Ambos lados</option>
          </select>
        </LabField>
        <LabField label="Dificultad">
          <select
            className="lab-select"
            value={difficulty}
            onChange={(event) => {
              const next = event.target.value as "basic" | "all";
              setDifficulty(next);
              setChallenge(makeChallenge(zone, next === "basic" ? BASIC_INTERVALS : ALL_INTERVALS));
              setResult(null);
              setWrongNote(null);
              setHint(false);
            }}
          >
            <option value="basic">Intervalos esenciales</option>
            <option value="all">Los 12 intervalos</option>
          </select>
        </LabField>
        <LabField label="Progreso">
          <div className="lab-select !cursor-default">
            {score.total === 0
              ? "Sin intentos todavía"
              : `${Math.round((score.correct / score.total) * 100)}% de acierto`}
          </div>
        </LabField>
      </div>

      <Fretboard
        notes={notes}
        clickable={!result}
        onCellClick={handleCellClick}
        onNoteClick={(note) => playNoteAt(note.string, note.fret)}
        ariaLabel="Reto: encuentra el intervalo en la cuerda indicada"
      />

      {result && (
        <div className={`ear-feedback ${result}`} role="status" aria-live="polite">
          <div className="flex items-center gap-2 font-semibold">
            {result === "correct" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {result === "correct"
              ? "¡Correcto!"
              : `No era esa. La respuesta estaba en ${STRING_LABELS[challenge.targetString]} trastes ${challenge.targetFrets.join(" / ")}.`}
          </div>
          <p>
            {interval.name}: {challenge.semitones} semitonos desde {rootName}. La nota es{" "}
            <strong>{targetName}</strong>.
          </p>
          <button type="button" className="action-btn mt-2" onClick={newChallenge}>
            Siguiente reto <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <LabLegend
        items={[
          { color: "#dc2626", label: "Raíz (R)" },
          { color: "#fb923c", label: "Pista: octava de la raíz en la cuerda destino" },
          { color: "#059669", label: "Respuesta correcta" },
          { color: "#ef4444", label: "Tu intento incorrecto" },
        ]}
      />
      <p className="tool-hint">
        Si fallas, observa la distancia entre la octava ámbar y la respuesta verde: esa es la
        geometría que debes memorizar. Cuando el intervalo supera la octava, la respuesta puede
        quedar por debajo de la raíz.
      </p>
    </LabShell>
  );
}
