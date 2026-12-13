import { useState } from "react";
import { Volume2 } from "lucide-react";
import { getAudioVolume, setAudioVolume } from "../../lib/audio";

export function VolumeControl({ compact = false }: { compact?: boolean }) {
  const [volume, setVolume] = useState(() => Math.round(getAudioVolume() * 100));

  return (
    <label className={`volume-control ${compact ? "compact" : ""}`}>
      <Volume2 className="h-3.5 w-3.5" />
      <span>{compact ? "" : "Volumen"}</span>
      <input
        type="range"
        min={0}
        max={100}
        value={volume}
        onChange={(event) => {
          const next = Number(event.target.value);
          setVolume(next);
          void setAudioVolume(next / 100);
        }}
        aria-label="Volumen del audio"
      />
    </label>
  );
}
