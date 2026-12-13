import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { GUITAR_STRINGS, TunerEngine, type PitchReading } from "../../lib/tuner";
import { LabField, LabShell } from "../labs/LabUI";

export function Tuner() {
  const engineRef = useRef<TunerEngine | null>(null);
  const [active, setActive] = useState(false);
  const [reading, setReading] = useState<PitchReading | null>(null);
  const [targetString, setTargetString] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      engineRef.current?.stop();
    };
  }, []);

  const start = async () => {
    setError("");
    try {
      if (!engineRef.current) engineRef.current = new TunerEngine();
      engineRef.current.setPreferredString(targetString);
      await engineRef.current.start(setReading);
      setActive(true);
    } catch {
      setError(
        "No se pudo acceder al micrófono. Revisa los permisos del navegador y usa HTTPS o localhost.",
      );
      setActive(false);
    }
  };

  const stop = () => {
    engineRef.current?.stop();
    engineRef.current = null;
    setActive(false);
    setReading(null);
  };

  const cents = reading?.cents ?? 0;
  const inTune = reading ? Math.abs(cents) <= 5 : false;
  const needlePosition = Math.max(0, Math.min(100, 50 + cents));

  return (
    <LabShell title="Afinador cromático">
      <div className="tuner-top">
        <div className={`tuner-note ${inTune ? "in-tune" : ""}`}>
          {reading ? (
            <>
              <span>{reading.note}</span>
              <small>{reading.octave}</small>
            </>
          ) : (
            <span className="tuner-placeholder">—</span>
          )}
        </div>
        <div className="tuner-details">
          <p>
            {reading
              ? `${reading.frequency.toFixed(1)} Hz · ${cents > 0 ? "+" : ""}${cents} cents`
              : "Toca una cuerda cerca del micrófono"}
          </p>
          <p className="tool-hint !mt-0">
            {reading
              ? inTune
                ? "Afinada. Mantén la cuerda sonando para comprobar la estabilidad."
                : cents > 0
                  ? "Un poco alta: afloja la clavija."
                  : "Un poco baja: tensa la clavija."
              : "La detección funciona mejor con notas limpias y silencio alrededor."}
          </p>
        </div>
        <button
          type="button"
          className={`action-btn ${active ? "active" : ""}`}
          onClick={() => (active ? stop() : void start())}
        >
          {active ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {active ? "Detener micrófono" : "Activar micrófono"}
        </button>
      </div>

      <div className="tuner-meter" aria-hidden="true">
        <div className="tuner-meter-scale">
          <span>-50</span>
          <span>0</span>
          <span>+50</span>
        </div>
        <div className="tuner-meter-track">
          <span className="tuner-meter-center" />
          <span
            className={`tuner-meter-needle ${inTune ? "in-tune" : ""}`}
            style={{ left: `${needlePosition}%` }}
          />
        </div>
      </div>

      <div className="mt-4 max-w-xs">
        <LabField label="Cuerda de referencia (opcional)">
          <select
            className="lab-select"
            value={targetString ?? ""}
            onChange={(event) => {
              const value = event.target.value === "" ? null : Number(event.target.value);
              setTargetString(value);
              engineRef.current?.setPreferredString(value);
            }}
          >
            <option value="">Automática</option>
            {GUITAR_STRINGS.map((string) => (
              <option key={string.string} value={string.string}>
                {string.label} · {string.note} ({string.frequency.toFixed(2)} Hz)
              </option>
            ))}
          </select>
        </LabField>
      </div>

      {error && <p className="tool-error">{error}</p>}
    </LabShell>
  );
}
