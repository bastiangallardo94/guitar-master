import { useId } from "react";
import { NUM_FRETS, STRING_LABELS } from "../../lib/music";

export interface FretNote {
  string: number;
  fret: number;
  label: string;
  fill: string;
  stroke?: string;
  radius?: number;
  opacity?: number;
}

export interface GhostNote {
  string: number;
  fret: number;
  label: string;
}

export interface VoicingBox {
  /** Ordered low string -> high string, as returned by findCleanVoicings. */
  notes: { string: number; fret: number; degreeIndex: number; pitch: number }[];
  bassString: number;
  bassFret: number;
  label: string;
  active: boolean;
  opacity?: number;
}

interface FretboardProps {
  notes: FretNote[];
  ghostNotes?: GhostNote[];
  activeStrings?: number[] | null;
  voicingBoxes?: VoicingBox[];
  showOctaveLinks?: boolean;
  clickable?: boolean;
  onCellClick?: (string: number, fret: number) => void;
  onNoteClick?: (note: FretNote) => void;
  numFrets?: number;
  ariaLabel?: string;
  className?: string;
  compact?: boolean;
}

const LEFT_PAD = 50;
const RIGHT_PAD = 20;
const TOP_PAD = 32;
const BOTTOM_PAD = 32;
const FRET_W = 54;
const STRING_H = 29;
const SINGLE_DOTS = [3, 5, 7, 9, 15];

export function Fretboard({
  notes,
  ghostNotes = [],
  activeStrings = null,
  voicingBoxes = [],
  showOctaveLinks = false,
  clickable = false,
  onCellClick,
  onNoteClick,
  numFrets = NUM_FRETS,
  ariaLabel = "Diapasón de guitarra",
  className = "",
  compact = false,
}: FretboardProps) {
  const id = useId().replace(/:/g, "");
  const width = LEFT_PAD + numFrets * FRET_W + RIGHT_PAD;
  const height = TOP_PAD + 5 * STRING_H + BOTTOM_PAD;
  const boardWidth = numFrets * FRET_W;

  const getX = (fret: number) =>
    fret === 0 ? LEFT_PAD - 14 : LEFT_PAD + (fret - 0.5) * FRET_W;
  const getY = (string: number) => TOP_PAD + string * STRING_H;

  const octavePairs: [number, number, number][] = [
    [5, 3, 2],
    [4, 2, 2],
    [3, 1, 3],
    [2, 0, 3],
  ];

  return (
    <div className={`fretboard-scroll ${compact ? "fretboard-compact" : ""} ${className}`}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="fretboard-svg"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id={`wood-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1c2537" />
            <stop offset="100%" stopColor="#141b29" />
          </linearGradient>
          <filter id={`glow-${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={width} height={height} rx="12" fill="#080d16" />
        <rect
          x={LEFT_PAD}
          y={TOP_PAD}
          width={boardWidth}
          height={5 * STRING_H}
          rx="4"
          fill={`url(#wood-${id})`}
        />

        {/* Inlay dots */}
        {Array.from({ length: numFrets }, (_, index) => index + 1).map((fret) => {
          const cx = LEFT_PAD + (fret - 0.5) * FRET_W;
          if (SINGLE_DOTS.includes(fret) && fret <= numFrets) {
            return (
              <circle
                key={`dot-${fret}`}
                cx={cx}
                cy={TOP_PAD + 2.5 * STRING_H}
                r="4.5"
                fill="#334155"
              />
            );
          }
          if (fret === 12 && fret <= numFrets) {
            return (
              <g key={`dot-${fret}`}>
                <circle cx={cx} cy={TOP_PAD + 1.5 * STRING_H} r="4.5" fill="#334155" />
                <circle cx={cx} cy={TOP_PAD + 3.5 * STRING_H} r="4.5" fill="#334155" />
              </g>
            );
          }
          return null;
        })}

        {/* Frets + fret numbers */}
        {Array.from({ length: numFrets + 1 }, (_, fret) => {
          const x = LEFT_PAD + fret * FRET_W;
          if (fret === 0) {
            return (
              <g key={`fret-${fret}`}>
                <line
                  x1={x}
                  y1={TOP_PAD - 2}
                  x2={x}
                  y2={TOP_PAD + 5 * STRING_H + 2}
                  stroke="#f8fafc"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <text
                  x={LEFT_PAD - 14}
                  y={TOP_PAD + 5 * STRING_H + 20}
                  fill="#94a3b8"
                  fontSize="11"
                  fontFamily="'JetBrains Mono Variable', monospace"
                  textAnchor="middle"
                >
                  0
                </text>
              </g>
            );
          }
          return (
            <g key={`fret-${fret}`}>
              <line
                x1={x}
                y1={TOP_PAD}
                x2={x}
                y2={TOP_PAD + 5 * STRING_H}
                stroke="#5b6a80"
                strokeWidth="1.7"
              />
              <text
                x={x - FRET_W / 2}
                y={TOP_PAD + 5 * STRING_H + 20}
                fill="#94a3b8"
                fontSize="11"
                fontFamily="'JetBrains Mono Variable', monospace"
                textAnchor="middle"
              >
                {fret}
              </text>
            </g>
          );
        })}

        {/* Strings */}
        {STRING_LABELS.map((label, string) => {
          const y = getY(string);
          const isActive = !activeStrings || activeStrings.includes(string);
          return (
            <g key={`string-${string}`}>
              <line
                x1={LEFT_PAD}
                y1={y}
                x2={LEFT_PAD + boardWidth}
                y2={y}
                stroke={isActive ? "#cbd5e1" : "#263242"}
                strokeWidth={(1.2 + string * 0.35).toFixed(2)}
              />
              <text
                x={LEFT_PAD - 32}
                y={y + 4}
                fill={isActive ? "#e2e8f0" : "#475569"}
                fontSize="12"
                fontWeight="700"
                fontFamily="'JetBrains Mono Variable', monospace"
                textAnchor="middle"
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Octave connector lines */}
        {showOctaveLinks &&
          octavePairs.flatMap(([from, to, shift]) =>
            notes
              .filter((note) => note.string === from)
              .map((note) => {
                const target = notes.find(
                  (candidate) =>
                    candidate.string === to && candidate.fret === note.fret + shift,
                );
                if (!target) return null;
                return (
                  <line
                    key={`oct-${from}-${note.fret}-${to}`}
                    x1={getX(note.fret)}
                    y1={getY(from)}
                    x2={getX(target.fret)}
                    y2={getY(to)}
                    stroke="#7c8ba1"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                  />
                );
              }),
          )}

        {/* Ghost notes of the parent scale */}
        {ghostNotes.map((note) => {
          const cx = getX(note.fret);
          const cy = getY(note.string);
          return (
            <g key={`ghost-${note.string}-${note.fret}`}>
              <circle cx={cx} cy={cy} r="8.5" fill="#172554" stroke="#334155" strokeWidth="1" />
              <text
                x={cx}
                y={cy + 3.2}
                fill="#64748b"
                fontSize="8.5"
                fontFamily="'Inter Variable', sans-serif"
                textAnchor="middle"
              >
                {note.label}
              </text>
            </g>
          );
        })}

        {/* Voicing grouping boxes */}
        {voicingBoxes.map((box, boxIndex) => {
          if (box.notes.length === 0) return null;
          const xs = box.notes.map((note) => getX(note.fret));
          const ys = box.notes.map((note) => getY(note.string));
          const minX = Math.min(...xs) - 15;
          const maxX = Math.max(...xs) + 15;
          const minY = Math.min(...ys) - 14;
          const maxY = Math.max(...ys) + 14;
          return (
            <g key={`box-${boxIndex}`} opacity={box.opacity ?? 1}>
              <rect
                x={minX}
                y={minY}
                width={maxX - minX}
                height={maxY - minY}
                rx="8"
                fill="rgba(56, 189, 248, 0.06)"
                stroke={box.active ? "#38bdf8" : "#475569"}
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <text
                x={(minX + maxX) / 2}
                y={minY - 4}
                fill="#38bdf8"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="'Inter Variable', sans-serif"
                textAnchor="middle"
              >
                {box.label}
              </text>
            </g>
          );
        })}

        {/* Active notes */}
        {notes.map((note, index) => {
          const cx = getX(note.fret);
          const cy = getY(note.string);
          const isBass = voicingBoxes.some(
            (box) => box.bassString === note.string && box.bassFret === note.fret,
          );
          const radius = note.radius ?? (note.fret === 0 ? 10.5 : 11.5);
          const stroke =
            note.stroke ??
            (isBass ? "#fbbf24" : note.fret === 0 ? "#f8fafc" : "#0f172a");
          const strokeWidth = isBass ? 2.4 : 1.5;
          return (
            <g
              key={`note-${note.string}-${note.fret}-${index}`}
              opacity={note.opacity ?? 1}
              className={onNoteClick ? "fretboard-note-clickable" : undefined}
              onClick={onNoteClick ? () => onNoteClick(note) : undefined}
              role={onNoteClick ? "button" : undefined}
              tabIndex={onNoteClick ? 0 : undefined}
              aria-label={
                onNoteClick
                  ? `Nota ${note.label} en cuerda ${STRING_LABELS[note.string]}, traste ${note.fret}`
                  : undefined
              }
              onKeyDown={
                onNoteClick
                  ? (event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        onNoteClick(note);
                      }
                    }
                  : undefined
              }
            >
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill={note.fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
              />
              <text
                x={cx}
                y={cy + 3.8}
                fill="#ffffff"
                fontSize={note.label.length > 3 ? 8.3 : 10}
                fontWeight="700"
                fontFamily="'Inter Variable', sans-serif"
                textAnchor="middle"
              >
                {note.label}
              </text>
            </g>
          );
        })}

        {/* Invisible click targets */}
        {clickable &&
          Array.from({ length: 6 }, (_, string) =>
            Array.from({ length: numFrets + 1 }, (_, fret) => {
              const x = fret === 0 ? LEFT_PAD - 28 : LEFT_PAD + (fret - 1) * FRET_W;
              const cellWidth = fret === 0 ? 28 : FRET_W;
              return (
                <rect
                  key={`hit-${string}-${fret}`}
                  x={x}
                  y={getY(string) - STRING_H / 2}
                  width={cellWidth}
                  height={STRING_H}
                  fill="transparent"
                  className="fretboard-hit"
                  onClick={() => onCellClick?.(string, fret)}
                >
                  <title>{`Cuerda ${STRING_LABELS[string]}, traste ${fret}`}</title>
                </rect>
              );
            }),
          )}

        {/* Quiet reference of tuning for screen readers */}
        <desc>
          {`Afinación estándar. ${STRING_LABELS.map(
            (label, index) => `Cuerda ${6 - index}: ${label}`,
          ).join(". ")}.`}
        </desc>
      </svg>
    </div>
  );
}
