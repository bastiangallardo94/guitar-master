import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { setMetronomeBpm, startRhythmTrainer, stopRhythmTrainer } from "../../lib/audio";
import { LabShell } from "../labs/LabUI";

const PATTERNS: { id: string; label: string; steps: number[] }[] = [
  { id: "quarters", label: "Negras (1 por pulso)", steps: [0, 4, 8, 12] },
  { id: "eighths", label: "Corcheas (1 y 2 y…)", steps: [0, 2, 4, 6, 8, 10, 12, 14] },
  { id: "sixteenths", label: "Semicorcheas", steps: Array.from({ length: 16 }, (_, index) => index) },
  { id: "offbeat", label: "Contratiempo", steps: [2, 6, 10, 14] },
  { id: "syncopation", label: "Síncopa", steps: [0, 2, 3, 6, 8, 10, 11, 14] },
  { id: "tresillo", label: "Tresillo (3+3+2)", steps: [0, 3, 6, 8, 11, 14] },
  { id: "clave", label: "Clave 3-2", steps: [0, 3, 6, 10, 12] },
];

const SUBDIVISION_LABELS = ["1", "e", "&", "a", "2", "e", "&", "a", "3", "e", "&", "a", "4", "e", "&", "a"];

export function RhythmTrainer() {
  const [patternId, setPatternId] = useState("eighths");
  const [steps, setSteps] = useState<number[]>(PATTERNS[1].steps);
  const [bpm, setBpm] = useState(80);
  const [playing, setPlaying] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);
  const [error, setError] = useState("");

  useEffect(() => {
    if (playing) setMetronomeBpm(bpm);
  }, [bpm, playing]);

  useEffect(() => {
    return () => {
      void stopRhythmTrainer();
    };
  }, []);

  const choosePattern = (id: string) => {
    const pattern = PATTERNS.find((item) => item.id === id) ?? PATTERNS[0];
    setPatternId(id);
    setSteps(pattern.steps);
    if (playing) {
      void stopRhythmTrainer();
      setPlaying(false);
      setActiveStep(-1);
    }
  };

  const toggleStep = (step: number) => {
    if (playing) {
      void stopRhythmTrainer();
      setPlaying(false);
      setActiveStep(-1);
    }
    setPatternId("custom");
    setSteps((current) =>
      current.includes(step)
        ? current.filter((value) => value !== step)
        : [...current, step].sort((a, b) => a - b),
    );
  };

  const toggle = async () => {
    setError("");
    if (playing) {
      await stopRhythmTrainer();
      setPlaying(false);
      setActiveStep(-1);
      return;
    }
    if (steps.length === 0) {
      setError("Activa al menos un paso del patrón.");
      return;
    }
    try {
      await startRhythmTrainer({
        bpm,
        pattern: steps,
        onStep: (step) => setActiveStep(step),
      });
      setPlaying(true);
    } catch {
      setError("El navegador bloqueó el audio. Prueba de nuevo.");
      setPlaying(false);
    }
  };

  return (
    <LabShell title="Entrenador de ritmo y subdivisión">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="lab-group sm:col-span-2">
          <span className="lab-label">Patrón</span>
          <select
            className="lab-select"
            value={patternId}
            onChange={(event) => choosePattern(event.target.value)}
          >
            {PATTERNS.map((pattern) => (
              <option key={pattern.id} value={pattern.id}>
                {pattern.label}
              </option>
            ))}
            {patternId === "custom" && <option value="custom">Patrón personalizado</option>}
          </select>
        </label>
        <label className="lab-group">
          <span className="lab-label">Tempo</span>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={40}
              max={200}
              value={bpm}
              onChange={(event) => setBpm(Number(event.target.value))}
              className="w-full"
              aria-label="Tempo del entrenador de ritmo"
            />
            <span className="mono text-xs text-[var(--ink)]">{bpm}</span>
          </div>
        </label>
      </div>

      <div className="rhythm-grid" role="group" aria-label="Editor de patrón rítmico">
        {Array.from({ length: 4 }, (_, beat) => (
          <div key={beat} className="rhythm-beat-group">
            <span className="rhythm-beat-label">Pulso {beat + 1}</span>
            <div className="rhythm-beat-steps">
              {Array.from({ length: 4 }, (_, subdivision) => {
                const step = beat * 4 + subdivision;
                const active = steps.includes(step);
                return (
                  <button
                    key={step}
                    type="button"
                    className={`rhythm-step ${active ? "on" : ""} ${activeStep === step && playing ? "current" : ""}`}
                    onClick={() => toggleStep(step)}
                    aria-pressed={active}
                    aria-label={`Pulso ${beat + 1}, subdivisión ${SUBDIVISION_LABELS[step]}`}
                  >
                    <span>{SUBDIVISION_LABELS[step]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mod1-toolbar mt-3">
        <div className="mod1-actions">
          <button type="button" className={`action-btn ${playing ? "active" : ""}`} onClick={() => void toggle()}>
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? "Detener" : "Iniciar"}
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={() => {
              choosePattern("eighths");
              setBpm(80);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar
          </button>
        </div>
        <span className="tool-hint !mt-0">
          {steps.length} golpes por compás · Haz clic en los pasos para crear tu patrón.
        </span>
      </div>

      {error && <p className="tool-error">{error}</p>}
      <p className="tool-hint">
        Practica primero con palmas o cuerda al aire. Después aplica el mismo patrón a un acorde y
        añade muteo con la mano derecha.
      </p>
    </LabShell>
  );
}
