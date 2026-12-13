import { useMemo, useState } from "react";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote } from "../fretboard/Fretboard";
import {
  NOTE_BUTTON_LABELS,
  NOTE_NAMES,
  NUM_FRETS,
  PATTERNS,
  PATTERN_GROUPS,
  ROLE_COLORS,
  pitchAt,
  spellScale,
} from "../../lib/music";
import { LabControls, LabField, LabInfo, LabLegend, LabShell } from "./LabUI";
import { playNoteAt, playScale } from "../../lib/audio";

export function FretboardLab() {
  const [root, setRoot] = useState(9);
  const [patternKey, setPatternKey] = useState("penta_min");
  const [displayMode, setDisplayMode] = useState<"intervals" | "notes">("intervals");

  const pattern = PATTERNS[patternKey];

  const notes: FretNote[] = useMemo(() => {
    const result: FretNote[] = [];
    for (let string = 0; string < 6; string += 1) {
      for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
        const pitch = pitchAt(string, fret);
        const interval = (pitch - root + 12) % 12;
        if (pattern.intervals.includes(interval)) {
          result.push({
            string,
            fret,
            fill: ROLE_COLORS[pattern.roles[interval]],
            label:
              displayMode === "intervals" ? pattern.labels[interval] : NOTE_NAMES[pitch],
          });
        }
      }
    }
    return result;
  }, [root, pattern, displayMode]);

  const formula = pattern.intervals.map((interval) => pattern.labels[interval]).join(" - ");
  const noteNames = spellScale(
    root,
    pattern.intervals,
    pattern.intervals.map((interval) => pattern.labels[interval]),
  ).join(" - ");

  return (
    <LabShell title="Laboratorio libre del mástil">
      <LabControls>
        <LabField label="Punto de partida (Root)" step="1">
          <select
            className="lab-select"
            value={root}
            onChange={(event) => setRoot(Number(event.target.value))}
          >
            {NOTE_BUTTON_LABELS.map((label, value) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Escala, intervalo o acorde" step="2">
          <select
            className="lab-select"
            value={patternKey}
            onChange={(event) => setPatternKey(event.target.value)}
          >
            {PATTERN_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.keys.map((key) => (
                  <option key={key} value={key}>
                    {PATTERNS[key].name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </LabField>

        <LabField label="Etiqueta en el diapasón" step="3">
          <select
            className="lab-select"
            value={displayMode}
            onChange={(event) => setDisplayMode(event.target.value as "intervals" | "notes")}
          >
            <option value="intervals">Mostrar intervalos (R, b3, 5...)</option>
            <option value="notes">Mostrar notas (A, C, E...)</option>
          </select>
        </LabField>
      </LabControls>

      <LabInfo>
        <div>
          <span className="lab-info-label">Fórmula:</span>{" "}
          <span className="mono accent">{formula}</span>
        </div>
        <div>
          <span className="lab-info-label">Notas activas:</span>{" "}
          <span className="mono">{noteNames}</span>
        </div>
        <button
          type="button"
          className="action-btn"
          onClick={() => playScale(root, pattern.intervals)}
        >
          ▶ Oír patrón
        </button>
      </LabInfo>

      <Fretboard
        notes={notes}
        ariaLabel={`${pattern.name} de ${NOTE_NAMES[root]} en el mástil`}
        onNoteClick={(note) => playNoteAt(note.string, note.fret)}
      />

      <LabLegend
        items={[
          { color: ROLE_COLORS.root, label: "Raíz (R)" },
          { color: ROLE_COLORS.chord, label: "Notas del acorde (3ª, 5ª)" },
          { color: ROLE_COLORS.scale, label: "Notas de la escala" },
          { color: ROLE_COLORS.blue, label: "Nota característica / color" },
        ]}
      />
    </LabShell>
  );
}
