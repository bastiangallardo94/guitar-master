import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { startDrone, stopDrone } from "../../lib/audio";
import { NOTE_BUTTON_LABELS } from "../../lib/music";
import { LabField, LabShell } from "../labs/LabUI";

export function Drone() {
  const [pitch, setPitch] = useState(9);
  const [octave, setOctave] = useState(3);
  const [withFifth, setWithFifth] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    return () => {
      void stopDrone();
    };
  }, []);

  const toggle = async () => {
    if (playing) {
      await stopDrone();
      setPlaying(false);
      return;
    }
    await startDrone(pitch, { octave, withFifth });
    setPlaying(true);
  };

  return (
    <LabShell title="Drone armónico">
      <div className="grid gap-3 sm:grid-cols-3">
        <LabField label="Tónica">
          <select
            className="lab-select"
            value={pitch}
            onChange={(event) => {
              setPitch(Number(event.target.value));
              if (playing) void startDrone(Number(event.target.value), { octave, withFifth });
            }}
          >
            {NOTE_BUTTON_LABELS.map((label, value) => (
              <option key={label} value={value}>
                {label}
              </option>
            ))}
          </select>
        </LabField>

        <LabField label="Octava">
          <select
            className="lab-select"
            value={octave}
            onChange={(event) => {
              setOctave(Number(event.target.value));
              if (playing) void startDrone(pitch, { octave: Number(event.target.value), withFifth });
            }}
          >
            <option value={2}>Grave (2)</option>
            <option value={3}>Media (3)</option>
            <option value={4}>Aguda (4)</option>
          </select>
        </LabField>

        <LabField label="Color">
          <select
            className="lab-select"
            value={withFifth ? "fifth" : "root"}
            onChange={(event) => {
              const next = event.target.value === "fifth";
              setWithFifth(next);
              if (playing) void startDrone(pitch, { octave, withFifth: next });
            }}
          >
            <option value="root">Solo tónica</option>
            <option value="fifth">Tónica + 5ª</option>
          </select>
        </LabField>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className={`action-btn ${playing ? "active" : ""}`}
          onClick={() => void toggle()}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Detener drone" : "Iniciar drone"}
        </button>
        <span className="tool-hint !mt-0">
          Deja sonar la tónica y practica la escala encima. Baja el volumen si compites con la
          guitarra.
        </span>
      </div>
    </LabShell>
  );
}
