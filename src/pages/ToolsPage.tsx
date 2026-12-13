import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  AudioLines,
  Gauge,
  Guitar,
  Layers,
  Mic,
  Sparkles,
  Waves,
} from "lucide-react";
import { Tabs, TabPanel } from "../components/ui/Tabs";
import { Tuner } from "../components/tools/Tuner";
import { Metronome } from "../components/tools/Metronome";
import { Drone } from "../components/tools/Drone";
import { FretboardLab } from "../components/labs/FretboardLab";
import { InversionsExplorer } from "../components/labs/InversionsExplorer";
import { HarmonicFieldGenerator } from "../components/labs/HarmonicFieldGenerator";
import { VolumeControl } from "../components/tools/VolumeControl";

const TOOL_TABS = [
  { id: "afinador", label: "Afinador", icon: Mic, hint: "Afinador cromático con micrófono" },
  { id: "metronomo", label: "Metrónomo", icon: Gauge, hint: "Tempo, compases y tap tempo" },
  { id: "drone", label: "Drone", icon: Waves, hint: "Tónica sostenida para practicar" },
  { id: "mastil", label: "Mástiles", icon: Guitar, hint: "Escalas, tríadas, arpegios e inversiones" },
];

const FRETBOARD_TABS = [
  { id: "escalas", label: "Escalas y arpegios", icon: AudioLines },
  { id: "inversiones", label: "Inversiones", icon: Layers },
  { id: "armonico", label: "Campo armónico", icon: Sparkles },
];

const TOOL_HELP: Record<string, string> = {
  afinador:
    "Afina con el micrófono. Si estás en un entorno ruidoso, usa la cuerda de referencia para comparar cents.",
  metronomo:
    "Empieza a 60–70 BPM, toca limpio y sube de 4 en 4. El acento del primer pulso te ayuda a sentir el compás.",
  drone:
    "Deja sonar la tónica y practica intervalos o escalas encima. Es la forma más rápida de escuchar la tensión y el reposo.",
  mastil:
    "Explora el mástil por filtros: patrones de escala, tríadas, arpegios, inversiones y campo armónico. Todo con audio y etiquetas intercambiables.",
};

export function ToolsPage() {
  const [params, setParams] = useSearchParams();
  const requestedTool = params.get("tool") ?? "afinador";
  const tool = TOOL_TABS.some((item) => item.id === requestedTool)
    ? requestedTool
    : "afinador";
  const requestedSub = params.get("sub") ?? "escalas";
  const sub = FRETBOARD_TABS.some((item) => item.id === requestedSub)
    ? requestedSub
    : "escalas";

  const updateParams = (nextTool: string, nextSub?: string) => {
    const next = new URLSearchParams(params);
    next.set("tool", nextTool);
    if (nextTool === "mastil") {
      next.set("sub", nextSub ?? sub);
    } else {
      next.delete("sub");
    }
    setParams(next, { replace: true });
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="section-eyebrow">Para practicar</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
            Herramientas
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Afinador, metrónomo, drone y un explorador de mástil con filtros de escalas,
            tríadas, arpegios e inversiones. Todo funciona en el navegador.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <VolumeControl />
          <Link to="/entrenamiento" className="hero-cta !py-2.5 !text-[13px]">
            Ir al entrenamiento diario <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <Tabs
        tabs={TOOL_TABS}
        active={tool}
        onChange={(id) => updateParams(id)}
        ariaLabel="Herramientas de práctica"
        className="mb-4"
      />

      <p className="mb-4 max-w-2xl text-xs leading-relaxed text-[var(--muted)]">
        {TOOL_HELP[tool]}
      </p>

      <TabPanel id="afinador" active={tool}>
        <Tuner />
      </TabPanel>
      <TabPanel id="metronomo" active={tool}>
        <Metronome />
      </TabPanel>
      <TabPanel id="drone" active={tool}>
        <Drone />
      </TabPanel>
      <TabPanel id="mastil" active={tool}>
        <Tabs
          tabs={FRETBOARD_TABS}
          active={sub}
          onChange={(id) => updateParams("mastil", id)}
          ariaLabel="Filtros del mástil"
          className="mb-2"
        />
        <TabPanel id="escalas" active={sub}>
          <FretboardLab />
        </TabPanel>
        <TabPanel id="inversiones" active={sub}>
          <InversionsExplorer />
        </TabPanel>
        <TabPanel id="armonico" active={sub}>
          <HarmonicFieldGenerator />
        </TabPanel>
      </TabPanel>

      <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[var(--ink)]">
                Combinación recomendada
              </p>
              <p className="text-[11px] text-[var(--muted)]">
                Metrónomo a 70 BPM + escala en el mástil + drone de la tónica.
              </p>
            </div>
          </div>
          <Link to="/entrenamiento" className="action-btn">
            Ver rutina de hoy <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
