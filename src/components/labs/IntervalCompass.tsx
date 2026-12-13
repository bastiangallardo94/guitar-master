import { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote } from "../fretboard/Fretboard";
import {
  INTERVALS,
  NOTE_BUTTON_LABELS,
  NUM_FRETS,
  STRING_LABELS,
  STRING_NAMES,
  STRING_TUNING,
  intervalBySemitones,
  pitchAt,
  spellNote,
} from "../../lib/music";
import { playInterval, playNoteAt, playPitch } from "../../lib/audio";
import {
  LabControls,
  LabField,
  LabInfo,
  LabLegend,
  LabShell,
} from "./LabUI";

type Direction = "down" | "up" | "both";

export function IntervalCompass() {
  const [rootPitch, setRootPitch] = useState(9); // A
  const [rootString, setRootString] = useState(0); // 1ª cuerda
  const [semitones, setSemitones] = useState(4); // 3ª mayor
  const [direction, setDirection] = useState<Direction>("down");

  const interval = intervalBySemitones(semitones);

  const targetStrings = useMemo(() => {
    if (direction === "down") {
      return Array.from({ length: 6 }, (_, index) => index).filter(
        (string) => string > rootString,
      );
    }
    if (direction === "up") {
      return Array.from({ length: 6 }, (_, index) => index).filter(
        (string) => string < rootString,
      );
    }
    return Array.from({ length: 6 }, (_, index) => index).filter(
      (string) => string !== rootString,
    );
  }, [direction, rootString]);

  const baseRootFret = (rootPitch - STRING_TUNING[rootString] + 12) % 12;

  const rootPositions = useMemo(
    () =>
      Array.from({ length: NUM_FRETS + 1 }, (_, fret) => fret).filter(
        (fret) => pitchAt(rootString, fret) === rootPitch,
      ),
    [rootString, rootPitch],
  );

  const positionsByString = useMemo(() => {
    return targetStrings.map((string) => {
      const targetFrets = Array.from({ length: NUM_FRETS + 1 }, (_, fret) => fret).filter(
        (fret) => (pitchAt(string, fret) - rootPitch + 12) % 12 === semitones % 12,
      );
      const octaveFrets = Array.from({ length: NUM_FRETS + 1 }, (_, fret) => fret).filter(
        (fret) => pitchAt(string, fret) === rootPitch,
      );
      const offset = (STRING_TUNING[rootString] - STRING_TUNING[string] + 12) % 12;
      return { string, targetFrets, octaveFrets, offset };
    });
  }, [targetStrings, rootPitch, rootString, semitones]);

  const notes = useMemo(() => {
    const result: FretNote[] = [];
    rootPositions.forEach((fret) => {
      result.push({
        string: rootString,
        fret,
        fill: "#dc2626",
        label: "R",
        radius: fret === baseRootFret ? 12.5 : 10,
        stroke: fret === baseRootFret ? "#fbbf24" : "#0f172a",
      });
    });

    if (semitones % 12 !== 0) {
      positionsByString.forEach(({ string, octaveFrets, targetFrets }) => {
        octaveFrets.forEach((fret) => {
          result.push({
            string,
            fret,
            fill: "#7c2d12",
            label: "R",
            radius: 7.2,
            stroke: "#fb923c",
          });
        });
        targetFrets.forEach((fret) => {
          result.push({
            string,
            fret,
            fill: "#059669",
            label: interval.short,
            radius: 10.5,
          });
        });
      });
    } else {
      positionsByString.forEach(({ string, targetFrets }) => {
        targetFrets.forEach((fret) => {
          result.push({
            string,
            fret,
            fill: "#059669",
            label: interval.short,
            radius: 10.5,
          });
        });
      });
    }
    return result;
  }, [rootPositions, rootString, baseRootFret, positionsByString, interval.short, semitones]);

  const handleRootString = (next: number) => {
    setRootString(next);
    if (next === 0 && direction === "up") setDirection("down");
    if (next === 5 && direction === "down") setDirection("up");
  };

  const allDirectionOptions: { value: Direction; label: string }[] = [
    { value: "down", label: "Hacia las graves (↓)" },
    { value: "up", label: "Hacia las agudas (↑)" },
    { value: "both", label: "Ambos lados (↕)" },
  ];
  const directionOptions = allDirectionOptions.filter((option) => {
    if (option.value === "down") return rootString < 5;
    if (option.value === "up") return rootString > 0;
    return true;
  });

  return (
    <LabShell title="Brújula bidireccional de intervalos">
      <LabControls>
        <LabField label="Nota raíz (R)" step="1">
          <select
            className="lab-select"
            value={rootPitch}
            onChange={(event) => setRootPitch(Number(event.target.value))}
          >
            {NOTE_BUTTON_LABELS.map((label, value) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Cuerda de partida" step="2">
          <select
            className="lab-select"
            value={rootString}
            onChange={(event) => handleRootString(Number(event.target.value))}
          >
            {STRING_NAMES.map((label, index) => (
              <option key={label} value={index}>
                {label} {index <= 1 ? "· aguda" : index >= 4 ? "· grave" : ""}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Intervalo" step="3">
          <select
            className="lab-select"
            value={semitones}
            onChange={(event) => setSemitones(Number(event.target.value))}
          >
            {INTERVALS.map((item) => (
              <option key={item.semitones} value={item.semitones}>
                {item.short} · {item.name} ({item.semitones} trastes)
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Recorrido" step="4">
          <select
            className="lab-select"
            value={direction}
            onChange={(event) => setDirection(event.target.value as Direction)}
          >
            {directionOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </LabField>
      </LabControls>

      <div className="mod1-toolbar">
        <div className="scale-line">
          <strong>Método:</strong> primero la octava (ámbar), después el intervalo (verde).
        </div>
        <div className="mod1-actions">
          <button
            type="button"
            className="action-btn"
            onClick={() => playPitch(rootPitch, 4)}
          >
            <Play className="h-3.5 w-3.5" /> Oír raíz
          </button>
          <button
            type="button"
            className="action-btn active"
            onClick={() => playInterval(rootPitch, semitones)}
          >
            <Play className="h-3.5 w-3.5" /> Oír intervalo
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={() => {
              setRootPitch(9);
              setRootString(0);
              setSemitones(4);
              setDirection("down");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>
      </div>

      <LabInfo>
        <div>
          <span className="lab-info-label">Raíz:</span>{" "}
          <strong>
            {spellNote(rootPitch, 0, "R")} en {STRING_LABELS[rootString]} · traste {baseRootFret}
          </strong>
        </div>
        <div>
          <span className="lab-info-label">Intervalo:</span>{" "}
          <strong>
            {interval.short} — {interval.name}
          </strong>{" "}
          <span className="mono accent">+{semitones} semitonos</span>
        </div>
        <div>
          <span className="lab-info-label">Cuerdas destino:</span>{" "}
          <span className="mono">
            {targetStrings.length > 0
              ? targetStrings.map((string) => STRING_LABELS[string]).join(" · ")
              : "ninguna en esta dirección"}
          </span>
        </div>
      </LabInfo>

      <Fretboard
        notes={notes}
        onNoteClick={(note) => playNoteAt(note.string, note.fret)}
        ariaLabel={`Brújula de intervalos desde ${spellNote(rootPitch, 0, "R")} en la cuerda ${STRING_LABELS[rootString]}`}
      />

      {positionsByString.length > 0 ? (
        <div className="interval-compass-grid">
          {positionsByString.map(({ string, targetFrets, octaveFrets, offset }) => (
            <div key={string} className="interval-compass-card">
              <div className="vc-header">
                <span>Destino {STRING_NAMES[string]}</span>
                <span>Δ +{offset}</span>
              </div>
              <div className="vc-frets">
                R en {octaveFrets.length ? octaveFrets.join(" / ") : "—"}
              </div>
              <div className="vc-sub">
                {interval.short} en{" "}
                <strong>{targetFrets.length ? targetFrets.join(" / ") : "—"}</strong>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="lab-empty">
          Esta cuerda no tiene cuerdas en esa dirección. Elige «Hacia las graves» o
          cambia la cuerda de partida.
        </div>
      )}

      <LabLegend
        items={[
          { color: "#dc2626", label: "Raíz (R) en la cuerda de partida" },
          { color: "#fb923c", label: "Octava de la raíz en la cuerda destino" },
          { color: "#059669", label: `Intervalo objetivo (${interval.short})` },
          { dashed: true, label: "Haz clic en cualquier nota para escucharla" },
        ]}
      />
    </LabShell>
  );
}
