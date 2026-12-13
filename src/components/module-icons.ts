import {
  AudioWaveform,
  Compass,
  FlaskConical,
  Layers,
  Map,
  Music2,
  Ruler,
  Target,
  type LucideIcon,
} from "lucide-react";

export const MODULE_ICONS: Record<string, LucideIcon> = {
  metodologia: Compass,
  mod1: Map,
  mod2: Ruler,
  mod3: Music2,
  mod4: Layers,
  mod5: AudioWaveform,
  mod6: Target,
  mod7: FlaskConical,
};

export const MODULE_LABELS: Record<string, string> = {
  metodologia: "00",
  mod1: "01",
  mod2: "02",
  mod3: "03",
  mod4: "04",
  mod5: "05",
  mod6: "06",
  mod7: "07",
};
