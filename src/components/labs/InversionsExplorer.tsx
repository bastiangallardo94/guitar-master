import { useMemo, useState } from "react";
import { Fretboard } from "../fretboard/Fretboard";
import type { FretNote, GhostNote, VoicingBox } from "../fretboard/Fretboard";
import {
  CHORD_DEFS,
  INV_NAMES_SHORT,
  NOTE_NAMES,
  NOTE_BUTTON_LABELS,
  NUM_FRETS,
  ROLE_COLORS,
  STRING_SETS_3,
  STRING_SETS_4,
  findCleanVoicings,
  pitchAt,
  spellNote,
  spellScale,
} from "../../lib/music";
import { LabControls, LabField, LabInfo, LabLegend, LabShell, VoicingCards } from "./LabUI";
import { playChord, playNoteAt } from "../../lib/audio";
import { usePractice } from "../../lib/practice";
import { Save } from "lucide-react";

const CHORD_KEYS_3 = ["maj", "min", "dim", "aug", "sus2", "sus4"];
const CHORD_KEYS_4 = ["maj7", "dom7", "min7", "m7b5", "dim7", "mmaj7", "maj6", "min6"];

export function InversionsExplorer() {
  const [root, setRoot] = useState(0);
  const [chordKey, setChordKey] = useState("maj");
  const [stringSet, setStringSet] = useState(STRING_SETS_3[0].value);
  const [invFilter, setInvFilter] = useState("all");
  const [labelMode, setLabelMode] = useState<"intervals" | "notes">("intervals");
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const { saveVoicing } = usePractice();

  const chord = CHORD_DEFS[chordKey];
  const stringSetOptions = chord.size === 3 ? STRING_SETS_3 : STRING_SETS_4;
  const effectiveStringSet = stringSetOptions.some((option) => option.value === stringSet)
    ? stringSet
    : stringSetOptions[0].value;

  const handleChordChange = (nextKey: string) => {
    const nextChord = CHORD_DEFS[nextKey];
    const options = nextChord.size === 3 ? STRING_SETS_3 : STRING_SETS_4;
    setChordKey(nextKey);
    if (!options.some((option) => option.value === stringSet)) {
      setStringSet(options[0].value);
    }
    setInvFilter("all");
    setHighlighted(null);
  };

  const allVoicings = useMemo(() => {
    if (effectiveStringSet === "all") return [];
    const strings = effectiveStringSet.split(",").map(Number);
    return findCleanVoicings(root, chord.intervals, strings);
  }, [root, chord, effectiveStringSet]);

  const voicings = useMemo(() => {
    if (invFilter === "all") return allVoicings;
    return allVoicings.filter((voicing) => voicing.inversion === Number(invFilter));
  }, [allVoicings, invFilter]);

  const activeHighlight =
    highlighted !== null && highlighted < voicings.length ? highlighted : null;

  const notes: FretNote[] = useMemo(() => {
    const result: FretNote[] = [];
    if (effectiveStringSet === "all") {
      for (let string = 0; string < 6; string += 1) {
        for (let fret = 0; fret <= NUM_FRETS; fret += 1) {
          const pitch = pitchAt(string, fret);
          const interval = (pitch - root + 12) % 12;
          const degreeIndex = chord.intervals.indexOf(interval);
          if (degreeIndex !== -1) {
            result.push({
              string,
              fret,
              fill:
                degreeIndex === 0
                  ? ROLE_COLORS.root
                  : degreeIndex <= 2
                    ? ROLE_COLORS.chord
                    : ROLE_COLORS.blue,
              label:
                labelMode === "notes" ? NOTE_NAMES[pitch] : chord.labels[degreeIndex],
            });
          }
        }
      }
      return result;
    }

    voicings.forEach((voicing, index) => {
      const opacity = activeHighlight !== null && activeHighlight !== index ? 0.22 : 1;
      voicing.notes.forEach((note) => {
        result.push({
          string: note.string,
          fret: note.fret,
          fill:
            note.degreeIndex === 0
              ? ROLE_COLORS.root
              : note.degreeIndex <= 2
                ? ROLE_COLORS.chord
                : ROLE_COLORS.blue,
          label:
            labelMode === "notes" ? NOTE_NAMES[note.pitch] : chord.labels[note.degreeIndex],
          opacity,
        });
      });
    });
    return result;
  }, [effectiveStringSet, root, chord, labelMode, voicings, activeHighlight]);

  const boxes: VoicingBox[] = useMemo(() => {
    if (effectiveStringSet === "all") return [];
    return voicings.map((voicing, index) => ({
      notes: voicing.notes,
      bassString: voicing.bassNote.string,
      bassFret: voicing.bassNote.fret,
      label: INV_NAMES_SHORT[voicing.inversion],
      active: activeHighlight === index,
      opacity: activeHighlight !== null && activeHighlight !== index ? 0.22 : 1,
    }));
  }, [effectiveStringSet, voicings, activeHighlight]);

  const ghostNotes: GhostNote[] = [];
  const activeVoicing =
    activeHighlight !== null ? voicings[activeHighlight] ?? null : null;

  return (
    <LabShell title="Explorador de inversiones">
      <LabControls>
        <LabField label="Raíz del acorde (Root)" step="1">
          <select
            className="lab-select"
            value={root}
            onChange={(event) => {
              setRoot(Number(event.target.value));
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

        <LabField label="Acorde (3 o 4 notas)" step="2">
          <select
            className="lab-select"
            value={chordKey}
            onChange={(event) => handleChordChange(event.target.value)}
          >
            <optgroup label="Acordes de 3 notas (Tríadas)">
              {CHORD_KEYS_3.map((key) => (
                <option key={key} value={key}>
                  {CHORD_DEFS[key].name} ({CHORD_DEFS[key].labels.join(" - ")})
                </option>
              ))}
            </optgroup>
            <optgroup label="Acordes de 4 notas (Cuatríadas)">
              {CHORD_KEYS_4.map((key) => (
                <option key={key} value={key}>
                  {CHORD_DEFS[key].name} ({CHORD_DEFS[key].labels.join(" - ")})
                </option>
              ))}
            </optgroup>
          </select>
        </LabField>

        <LabField label="Juego de cuerdas" step="3">
          <select
            className="lab-select"
            value={effectiveStringSet}
            onChange={(event) => {
              setStringSet(event.target.value);
              setHighlighted(null);
            }}
          >
            {stringSetOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Filtro de inversión" step="4">
          <select
            className="lab-select"
            value={invFilter}
            onChange={(event) => {
              setInvFilter(event.target.value);
              setHighlighted(null);
            }}
          >
            <option value="all">Todas las inversiones</option>
            <option value="0">Posición fundamental (bajo en R)</option>
            <option value="1">1ª inversión (bajo en 3ª)</option>
            <option value="2">2ª inversión (bajo en 5ª)</option>
            <option value="3" disabled={chord.size === 3}>
              3ª inversión {chord.size === 3 ? "(solo 4 notas)" : "(bajo en 7ª / 6ª)"}
            </option>
          </select>
        </LabField>

        <LabField label="Etiqueta en el mástil" step="5">
          <select
            className="lab-select"
            value={labelMode}
            onChange={(event) => setLabelMode(event.target.value as "intervals" | "notes")}
          >
            <option value="intervals">Intervalos (R, 3, 5...)</option>
            <option value="notes">Notas (C, E, G...)</option>
          </select>
        </LabField>
      </LabControls>

      <LabInfo>
        <div>
          <span className="lab-info-label">Acorde:</span>{" "}
          <strong>
            {spellNote(root, 0, "R")} {chord.name}
          </strong>
        </div>
        <div>
          <span className="lab-info-label">Fórmula:</span>{" "}
          <span className="mono accent">{chord.labels.join(" - ")}</span>
        </div>
        <div>
          <span className="lab-info-label">Notas:</span>{" "}
          <span className="mono">
            {spellScale(root, chord.intervals, chord.labels).join(" - ")}
          </span>
        </div>
        <button
          type="button"
          className="action-btn"
          onClick={() => playChord(root, chord.intervals)}
        >
          ▶ Oír acorde
        </button>
      </LabInfo>

      <Fretboard
        notes={notes}
        ghostNotes={ghostNotes}
        voicingBoxes={boxes}
        activeStrings={
          effectiveStringSet === "all"
            ? null
            : effectiveStringSet.split(",").map(Number)
        }
        ariaLabel={`Inversiones de ${NOTE_NAMES[root]} ${chord.name}`}
        onNoteClick={(note) => playNoteAt(note.string, note.fret)}
      />

      <VoicingCards
        voicings={voicings}
        labels={chord.labels}
        highlighted={activeHighlight}
        onSelect={(index) =>
          setHighlighted((current) => (current === index ? null : index))
        }
        emptyMessage={
          effectiveStringSet === "all" ? (
            <>
              💡 Selecciona un <strong>juego de cuerdas específico</strong> (por ejemplo cuerdas
              1-2-3 o 1-2-3-4) para ver las posiciones exactas de cada inversión y filtrarlas una
              por una.
            </>
          ) : (
            <>No hay posiciones limpias para este filtro. Prueba otra inversión o juego de cuerdas.</>
          )
        }
      />

      {activeVoicing && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="action-btn active"
            onClick={() =>
              saveVoicing({
                root,
                chordKey,
                stringSet: effectiveStringSet,
                notes: activeVoicing.notes,
              })
            }
          >
            <Save className="h-3.5 w-3.5" /> Guardar este voicing
          </button>
          <span className="tool-hint !mt-0">
            Se guarda en tu progreso local y aparece en la página de Progreso.
          </span>
        </div>
      )}

      <LabLegend
        items={[
          { color: ROLE_COLORS.root, label: "Raíz del acorde (R)" },
          { color: ROLE_COLORS.chord, label: "3ª y 5ª del acorde" },
          { color: ROLE_COLORS.blue, label: "7ª / 6ª (cuatríadas)" },
          { color: "#fbbf24", label: "Nota más grave (bajo del voicing)" },
        ]}
      />
    </LabShell>
  );
}
