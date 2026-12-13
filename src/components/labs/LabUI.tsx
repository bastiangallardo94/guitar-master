import type { ReactNode } from "react";
import { NOTE_NAMES, STRING_LABELS, INV_NAMES_LONG } from "../../lib/music";
import type { Voicing } from "../../lib/music";

export function LabShell({
  children,
  title = "Laboratorio interactivo",
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <section className="lab-panel" aria-label={title}>
      <div className="lab-panel-badge">
        <span className="lab-dot" aria-hidden="true" />
        {title}
      </div>
      {children}
    </section>
  );
}

export function LabControls({ children }: { children: ReactNode }) {
  return <div className="lab-controls">{children}</div>;
}

export function LabField({
  label,
  step,
  children,
}: {
  label: string;
  step?: string;
  children: ReactNode;
}) {
  return (
    <label className="lab-group">
      <span className="lab-label">
        {step && <span className="lab-step">{step}</span>}
        {label}
      </span>
      {children}
    </label>
  );
}

export function LabInfo({ children }: { children: ReactNode }) {
  return <div className="lab-info">{children}</div>;
}

export function LabLegend({
  items,
}: {
  items: { color?: string; ghost?: boolean; dashed?: boolean; label: string }[];
}) {
  return (
    <div className="legend">
      {items.map((item) => (
        <div key={item.label} className="legend-item">
          {item.dashed ? (
            <span className="legend-dash" aria-hidden="true">
              - - -
            </span>
          ) : (
            <span
              className={`dot-sample ${item.ghost ? "ghost" : ""}`}
              style={item.color ? { background: item.color } : undefined}
              aria-hidden="true"
            />
          )}
          {item.label}
        </div>
      ))}
    </div>
  );
}

export function NoteBadges({
  notes,
  labels,
}: {
  notes: string[];
  labels?: string[];
}) {
  return (
    <div className="note-badges">
      {notes.map((note, index) => (
        <span key={`${note}-${index}`} className="note-badge">
          {note}
          {labels?.[index] && <em>{labels[index]}</em>}
        </span>
      ))}
    </div>
  );
}

export function VoicingCards({
  voicings,
  labels,
  highlighted,
  onSelect,
  emptyMessage,
}: {
  voicings: Voicing[];
  labels: string[];
  highlighted: number | null;
  onSelect: (index: number) => void;
  emptyMessage?: ReactNode;
}) {
  if (voicings.length === 0) {
    return (
      <div className="lab-empty">
        {emptyMessage ?? "No se han encontrado posiciones limpias para este juego de cuerdas."}
      </div>
    );
  }

  return (
    <div className="voicing-cards-grid">
      {voicings.map((voicing, index) => {
        const tab = voicing.notes
          .map((note) => `${STRING_LABELS[note.string]}:${note.fret}`)
          .join(" · ");
        return (
          <button
            key={`${voicing.bassNote.fret}-${voicing.inversion}-${index}`}
            type="button"
            className={`voicing-card ${highlighted === index ? "active" : ""}`}
            onClick={() => onSelect(index)}
            aria-pressed={highlighted === index}
          >
            <span className="vc-header">
              <span>{INV_NAMES_LONG[voicing.inversion]}</span>
              <span>
                Trastes {voicing.minFret}–{voicing.maxFret}
              </span>
            </span>
            <span className="vc-frets">{tab}</span>
            <span className="vc-sub">
              Bajo en {STRING_LABELS[voicing.bassNote.string]}:{" "}
              <strong>
                {NOTE_NAMES[voicing.bassNote.pitch]} ({labels[voicing.inversion]})
              </strong>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function DegreeCards({
  triads,
  selected,
  onSelect,
}: {
  triads: {
    degree: number;
    roman: string;
    symbol: string;
    notes: string[];
    fn: string;
    fnClass: string;
  }[];
  selected: number;
  onSelect: (degree: number) => void;
}) {
  return (
    <div className="triad-degrees-grid">
      {triads.map((triad) => (
        <button
          key={triad.degree}
          type="button"
          className={`degree-card ${triad.degree === selected ? "active" : ""}`}
          onClick={() => onSelect(triad.degree)}
          aria-pressed={triad.degree === selected}
        >
          <span className="deg-roman">Grado {triad.roman}</span>
          <span className="deg-chord">{triad.symbol}</span>
          <span className="deg-notes">{triad.notes.join(" - ")}</span>
          <span className={`deg-badge ${triad.fnClass}`}>{triad.fn}</span>
        </button>
      ))}
    </div>
  );
}
