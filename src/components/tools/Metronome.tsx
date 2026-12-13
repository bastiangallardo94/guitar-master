import { useEffect, useRef, useState } from "react";
import { Minus, Pause, Play, Plus } from "lucide-react";
import { setMetronomeBpm, startMetronome, stopMetronome } from "../../lib/audio";
import { LabShell } from "../labs/LabUI";

const BEAT_OPTIONS = [2, 3, 4, 6];

export function Metronome() {
  const [bpm, setBpm] = useState(80);
  const [beats, setBeats] = useState(4);
  const [playing, setPlaying] = useState(false);
  const [beat, setBeat] = useState(-1);
  const [error, setError] = useState("");
  const taps = useRef<number[]>([]);

  useEffect(() => {
    if (playing) setMetronomeBpm(bpm);
  }, [bpm, playing]);

  useEffect(() => {
    return () => {
      void stopMetronome();
    };
  }, []);

  const toggle = async () => {
    setError("");
    if (playing) {
      await stopMetronome();
      setPlaying(false);
      setBeat(-1);
      return;
    }
    try {
      await startMetronome({
        bpm,
        beats,
        onBeat: (index) => setBeat(index),
      });
      setPlaying(true);
    } catch {
      setError("El navegador bloqueó el audio. Pulsa de nuevo o revisa los permisos.");
      setPlaying(false);
    }
  };

  const tapTempo = () => {
    const now = performance.now();
    taps.current = [...taps.current.filter((time) => now - time < 2200), now];
    if (taps.current.length >= 2) {
      const intervals = taps.current
        .slice(1)
        .map((time, index) => time - taps.current[index]);
      const average = intervals.reduce((total, value) => total + value, 0) / intervals.length;
      const next = Math.round(60000 / average);
      if (next >= 40 && next <= 240) setBpm(next);
    }
  };

  return (
    <LabShell title="Metrónomo">
      <div className="metronome-display">
        <span className="metronome-bpm">{bpm}</span>
        <span className="metronome-unit">BPM</span>
      </div>

      <div className="metronome-beats" aria-live="off">
        {Array.from({ length: beats }, (_, index) => (
          <span
            key={index}
            className={`metronome-beat ${beat === index && playing ? "active" : ""} ${
              index === 0 ? "accent" : ""
            }`}
          />
        ))}
      </div>

      <input
        type="range"
        min={40}
        max={240}
        value={bpm}
        onChange={(event) => setBpm(Number(event.target.value))}
        className="metronome-range"
        aria-label="Tempo en BPM"
      />

      <div className="metronome-controls">
        <button
          type="button"
          className="action-btn"
          onClick={() => setBpm((value) => Math.max(40, value - 1))}
          aria-label="Bajar un BPM"
        >
          <Minus className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`action-btn ${playing ? "active" : ""}`}
          onClick={() => void toggle()}
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {playing ? "Detener" : "Iniciar"}
        </button>
        <button
          type="button"
          className="action-btn"
          onClick={() => setBpm((value) => Math.min(240, value + 1))}
          aria-label="Subir un BPM"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button type="button" className="action-btn" onClick={tapTempo}>
          Tap tempo
        </button>
        <select
          className="lab-select metronome-beats-select"
          value={beats}
          onChange={(event) => {
            setBeats(Number(event.target.value));
            setBeat(-1);
          }}
          aria-label="Pulsos por compás"
        >
          {BEAT_OPTIONS.map((value) => (
            <option key={value} value={value}>
              {value}/4
            </option>
          ))}
        </select>
      </div>

      {error && <p className="tool-error">{error}</p>}
      <p className="tool-hint">
        Acento en el primer pulso. Empieza lento y sube 4 BPM solo cuando puedas tocar sin
        tensión.
      </p>
    </LabShell>
  );
}
