import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { analyseSong, parseChordLine } from "../../lib/song-analysis";
import { playProgression } from "../../lib/audio";
import { LabShell } from "../labs/LabUI";

const EXAMPLES = [
  { label: "Pop I–V–vi–IV", chords: "C G Am F" },
  { label: "Jazz ii–V–I", chords: "Dm7 G7 Cmaj7" },
  { label: "Andaluza", chords: "Am G F E7" },
  { label: "Mixolidio", chords: "D C G D" },
  { label: "Préstamo iv", chords: "C G Am Fm" },
];

export function ProgressionAnalyzer() {
  const [chords, setChords] = useState("C G Am F");
  const analysis = useMemo(
    () => analyseSong([{ id: "progression", name: "Progresión", chords }]),
    [chords],
  );

  const play = () => {
    const parsed = parseChordLine(chords);
    if (parsed.length === 0) return;
    void playProgression(
      parsed.map((chord) => ({ rootPitch: chord.rootPitch, intervals: chord.intervals })),
    );
  };

  return (
    <LabShell title="Analizador de progresiones">
      <label className="lab-group">
        <span className="lab-label">Acordes de la progresión</span>
        <input
          className="song-chord-input"
          value={chords}
          onChange={(event) => setChords(event.target.value)}
          placeholder="C | G | Am | F"
        />
      </label>

      <div className="flex flex-wrap gap-1.5 mt-2">
        {EXAMPLES.map((example) => (
          <button
            key={example.label}
            type="button"
            className="action-btn"
            onClick={() => setChords(example.chords)}
          >
            {example.label}
          </button>
        ))}
        <button type="button" className="action-btn active" onClick={play}>
          <Play className="h-3.5 w-3.5" /> Escuchar
        </button>
      </div>

      {analysis ? (
        <>
          <div className="progression-key">
            <span className="song-key-badge">
              <Sparkles className="h-3 w-3" /> {analysis.key.label}
            </span>
            <span>{analysis.summary}</span>
          </div>

          <div className="progression-chips">
            {analysis.sections[0]?.chords.map((chord, index) => (
              <span
                key={`${chord.chord.symbol}-${index}`}
                className={`song-roman-chip ${chord.diatonic ? "" : "non-diatonic"}`}
                title={chord.function}
              >
                <strong>{chord.chord.symbol}</strong>
                <span>{chord.roman}</span>
                <em>{chord.function}</em>
              </span>
            ))}
          </div>

          {analysis.candidates.length > 1 &&
            Math.abs(analysis.candidates[0].score - analysis.candidates[1].score) < 1.5 && (
              <p className="tool-hint !mt-1">
                Lectura ambigua: prueba a cambiar el último acorde o el bajo para confirmar el centro
                tonal.
              </p>
            )}

          <div className="progression-details">
            <div>
              <span>Escala sugerida</span>
              <strong>{analysis.suggestedScale}</strong>
            </div>
            {analysis.relativeKey && (
              <div>
                <span>Relativa</span>
                <strong>{analysis.relativeKey}</strong>
              </div>
            )}
            {analysis.exceptions.length > 0 && (
              <div>
                <span>Excepciones</span>
                <strong>{analysis.exceptions.map((item) => item.chord).join(", ")}</strong>
              </div>
            )}
          </div>
        </>
      ) : (
        <p className="tool-hint">Escribe al menos un acorde válido.</p>
      )}

      <Link to="/canciones" className="action-btn mt-3">
        Abrir Song Lab <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </LabShell>
  );
}
