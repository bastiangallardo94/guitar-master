import { useMemo, useState } from "react";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote, GhostNote, VoicingBox } from "../fretboard/Fretboard";
import {
  HARMONIC_SCALES,
  INV_NAMES_SHORT,
  NOTE_BUTTON_LABELS,
  NOTE_NAMES,
  NUM_FRETS,
  ROLE_COLORS,
  buildScaleTriads,
  findCleanVoicings,
  pitchAt,
  spellScale,
} from "../../lib/music";
import { playChord, playNoteAt, playProgression, playScale } from "../../lib/audio";
import {
  DegreeCards,
  LabControls,
  LabField,
  LabInfo,
  LabLegend,
  LabShell,
  VoicingCards,
} from "./LabUI";

const SCALE_KEYS = [
  "major",
  "minor_nat",
  "minor_harm",
  "minor_mel",
  "dorian",
  "mixolydian",
] as const;

const STRING_SET_OPTIONS = [
  { value: "all", label: "Todas las cuerdas (mapa completo)" },
  { value: "2,1,0", label: "Cuerdas 1-2-3 (e - B - G) · Agudas" },
  { value: "3,2,1", label: "Cuerdas 2-3-4 (B - G - D) · Medias-Agudas" },
  { value: "4,3,2", label: "Cuerdas 3-4-5 (G - D - A) · Medias-Graves" },
  { value: "5,4,3", label: "Cuerdas 4-5-6 (D - A - E) · Graves" },
];

export function HarmonicFieldGenerator() {
  const [key, setKey] = useState(0);
  const [scaleId, setScaleId] = useState<string>("major");
  const [stringSet, setStringSet] = useState("all");
  const [labelMode, setLabelMode] = useState<"intervals" | "notes">("notes");
  const [selectedDegree, setSelectedDegree] = useState(0);
  const [showGhost, setShowGhost] = useState(true);
  const [highlighted, setHighlighted] = useState<number | null>(null);

  const scale = HARMONIC_SCALES[scaleId];
  const scalePitches = useMemo(
    () => scale.intervals.map((interval) => (key + interval) % 12),
    [scale, key],
  );
  const scaleNotes = useMemo(
    () => spellScale(key, scale.intervals),
    [scale, key],
  );
  const triads = useMemo(() => buildScaleTriads(key, scaleId), [key, scaleId]);
  const activeTriad = triads[selectedDegree];

  const allVoicings = useMemo(() => {
    if (stringSet === "all") return [];
    const strings = stringSet.split(",").map(Number);
    return findCleanVoicings(activeTriad.rootPitch, activeTriad.intervals, strings);
  }, [activeTriad, stringSet]);

  const activeHighlight =
    highlighted !== null && highlighted < allVoicings.length ? highlighted : null;

  const notes: FretNote[] = useMemo(() => {
    const result: FretNote[] = [];
    if (stringSet === "all") {
      for (let string = 0; string < 6; string += 1) {
        for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
          const pitch = pitchAt(string, fret);
          const interval = (pitch - activeTriad.rootPitch + 12) % 12;
          const degreeIndex = activeTriad.intervals.indexOf(interval);
          if (degreeIndex !== -1) {
            result.push({
              string,
              fret,
              fill:
                degreeIndex === 0
                  ? ROLE_COLORS.root
                  : degreeIndex === 1
                    ? ROLE_COLORS.chord
                    : ROLE_COLORS.chord,
              label:
                labelMode === "notes"
                  ? NOTE_NAMES[pitch]
                  : activeTriad.labels[degreeIndex],
            });
          }
        }
      }
      return result;
    }

    allVoicings.forEach((voicing, index) => {
      const opacity = activeHighlight !== null && activeHighlight !== index ? 0.22 : 1;
      voicing.notes.forEach((note) => {
        result.push({
          string: note.string,
          fret: note.fret,
          fill: note.degreeIndex === 0 ? ROLE_COLORS.root : ROLE_COLORS.chord,
          label:
            labelMode === "notes"
              ? NOTE_NAMES[note.pitch]
              : activeTriad.labels[note.degreeIndex],
          opacity,
        });
      });
    });
    return result;
  }, [stringSet, activeTriad, labelMode, allVoicings, activeHighlight]);

  const ghostNotes: GhostNote[] = useMemo(() => {
    if (!showGhost) return [];
    const result: GhostNote[] = [];
    const spelled = new Map<number, string>();
    scalePitches.forEach((pitch, index) => {
      if (!spelled.has(pitch)) spelled.set(pitch, scaleNotes[index] ?? NOTE_NAMES[pitch]);
    });
    for (let string = 0; string < 6; string += 1) {
      for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
        const pitch = pitchAt(string, fret);
        const intervalFromRoot = (pitch - activeTriad.rootPitch + 12) % 12;
        if (
          !activeTriad.intervals.includes(intervalFromRoot) &&
          scalePitches.includes(pitch)
        ) {
          result.push({ string, fret, label: spelled.get(pitch) ?? NOTE_NAMES[pitch] });
        }
      }
    }
    return result;
  }, [showGhost, activeTriad, scalePitches, scaleNotes]);

  const boxes: VoicingBox[] = useMemo(() => {
    if (stringSet === "all") return [];
    return allVoicings.map((voicing, index) => ({
      notes: voicing.notes,
      bassString: voicing.bassNote.string,
      bassFret: voicing.bassNote.fret,
      label: INV_NAMES_SHORT[voicing.inversion],
      active: activeHighlight === index,
      opacity: activeHighlight !== null && activeHighlight !== index ? 0.22 : 1,
    }));
  }, [stringSet, allVoicings, activeHighlight]);

  return (
    <LabShell title="Generador de campo armónico">
      <LabControls>
        <LabField label="Tonalidad (Key)" step="1">
          <select
            className="lab-select"
            value={key}
            onChange={(event) => {
              setKey(Number(event.target.value));
              setHighlighted(null);
            }}
          >
            {NOTE_BUTTON_LABELS.map((label, value) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Escala base" step="2">
          <select
            className="lab-select"
            value={scaleId}
            onChange={(event) => {
              setScaleId(event.target.value);
              setSelectedDegree(0);
              setHighlighted(null);
            }}
          >
            {SCALE_KEYS.map((id) => (
              <option key={id} value={id}>
                {HARMONIC_SCALES[id].name}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Juego de cuerdas" step="3">
          <select
            className="lab-select"
            value={stringSet}
            onChange={(event) => {
              setStringSet(event.target.value);
              setHighlighted(null);
            }}
          >
            {STRING_SET_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Etiqueta en el diapasón" step="4">
          <select
            className="lab-select"
            value={labelMode}
            onChange={(event) => setLabelMode(event.target.value as "intervals" | "notes")}
          >
            <option value="notes">Notas (C, E, G)</option>
            <option value="intervals">Intervalos de tríada (R, 3, 5)</option>
          </select>
        </LabField>
      </LabControls>

      <div className="mod1-toolbar">
        <div className="scale-line">
          <strong>Escala activa:</strong>{" "}
          <span className="mono accent">
            {scaleNotes.join(" - ")}
          </span>
        </div>
        <button
          type="button"
          className={`action-btn ${showGhost ? "active" : ""}`}
          onClick={() => setShowGhost((value) => !value)}
          aria-pressed={showGhost}
        >
          👁️ Notas fantasma de la escala: {showGhost ? "ON" : "OFF"}
        </button>
      </div>

      <DegreeCards
        triads={triads}
        selected={selectedDegree}
        onSelect={(degree) => {
          setSelectedDegree(degree);
          setHighlighted(null);
        }}
      />

      <LabInfo>
        <div>
          <span className="lab-info-label">Tríada seleccionada:</span>{" "}
          <strong>
            Grado {activeTriad.roman} — {activeTriad.symbol} ({activeTriad.quality})
          </strong>
        </div>
        <div>
          <span className="lab-info-label">Notas:</span>{" "}
          <span className="mono">{activeTriad.notes.join(" - ")}</span>
          <span className="lab-sep">|</span>
          <span className="lab-info-label">Función:</span>{" "}
          <strong>{activeTriad.fn}</strong>
        </div>
        <button
          type="button"
          className="action-btn"
          onClick={() => playChord(activeTriad.rootPitch, activeTriad.intervals)}
        >
          ▶ Oír tríada
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={() => playScale(key, scale.intervals)}
        >
          ▶ Oír escala
        </button>
        <button
          type="button"
          className="action-btn active"
          onClick={() =>
            playProgression(
              [0, 3, 4, 5].map((degree) => ({
                rootPitch: triads[degree].rootPitch,
                intervals: triads[degree].intervals,
              })),
            )
          }
        >
          ▶ Backing I–IV–V–vi
        </button>
      </LabInfo>

      <Fretboard
        notes={notes}
        ghostNotes={ghostNotes}
        voicingBoxes={boxes}
        activeStrings={stringSet === "all" ? null : stringSet.split(",").map(Number)}
        ariaLabel={`Campo armónico de ${NOTE_NAMES[key]} en ${scale.name}`}
        onNoteClick={(note) => playNoteAt(note.string, note.fret)}
      />

      <VoicingCards
        voicings={allVoicings}
        labels={activeTriad.labels}
        highlighted={activeHighlight}
        onSelect={(index) =>
          setHighlighted((current) => (current === index ? null : index))
        }
        emptyMessage={
          stringSet === "all" ? (
            <>
              💡 Selecciona un <strong>juego de cuerdas</strong> (por ejemplo cuerdas 1-2-3 o
              2-3-4) para ver las 3 inversiones exactas de{" "}
              <strong>{activeTriad.symbol}</strong> a lo largo del mástil.
            </>
          ) : undefined
        }
      />

      <LabLegend
        items={[
          { color: ROLE_COLORS.root, label: "Raíz de la tríada (R)" },
          { color: ROLE_COLORS.chord, label: "3ª y 5ª de la tríada" },
          { ghost: true, label: "Resto de la escala (notas fantasma)" },
        ]}
      />
    </LabShell>
  );
}
