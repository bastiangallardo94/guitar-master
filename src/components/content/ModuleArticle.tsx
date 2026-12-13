import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  type ComponentType,
  type LazyExoticComponent,
} from "react";
import { createRoot, type Root } from "react-dom/client";
import { Tablature } from "./Tablature";
import { splitContent, SECTION_CONTENT, type LabId } from "../../lib/content";

const LABS: Record<LabId, LazyExoticComponent<ComponentType>> = {
  "note-trainer": lazy(() =>
    import("../labs/NoteTrainer").then((module) => ({ default: module.NoteTrainer })),
  ),
  inversions: lazy(() =>
    import("../labs/InversionsExplorer").then((module) => ({
      default: module.InversionsExplorer,
    })),
  ),
  "harmonic-field": lazy(() =>
    import("../labs/HarmonicFieldGenerator").then((module) => ({
      default: module.HarmonicFieldGenerator,
    })),
  ),
  "fretboard-lab": lazy(() =>
    import("../labs/FretboardLab").then((module) => ({ default: module.FretboardLab })),
  ),
  "interval-compass": lazy(() =>
    import("../labs/IntervalCompass").then((module) => ({
      default: module.IntervalCompass,
    })),
  ),
  "practice-timer": lazy(() =>
    import("../tools/PracticeTimer").then((module) => ({
      default: module.PracticeTimer,
    })),
  ),
  "rhythm-trainer": lazy(() =>
    import("../tools/RhythmTrainer").then((module) => ({
      default: module.RhythmTrainer,
    })),
  ),
  "progression-analyzer": lazy(() =>
    import("../tools/ProgressionAnalyzer").then((module) => ({
      default: module.ProgressionAnalyzer,
    })),
  ),
};

function HtmlBlock({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    // The content is static HTML. Resetting it on every run keeps the effect
    // idempotent under React StrictMode while allowing us to mount React tab
    // components inside the original nested markup (e.g. inside a box).
    container.innerHTML = html;

    // Wrap wide tables so they can scroll on small screens.
    container.querySelectorAll("table").forEach((table) => {
      if (table.parentElement?.classList.contains("table-wrap")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "table-wrap";
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });

    const roots: Root[] = [];
    const mounts: HTMLElement[] = [];
    container.querySelectorAll<HTMLPreElement>("pre.tab").forEach((pre) => {
      const text = pre.textContent ?? "";
      const mount = document.createElement("div");
      mount.className = "tab-mount";
      pre.replaceWith(mount);
      const root = createRoot(mount);
      root.render(<Tablature text={text} />);
      roots.push(root);
      mounts.push(mount);
    });

    return () => {
      // Unmounting synchronously during another render triggers a React warning.
      // Detach the containers first and let the roots unmount on the next tick.
      mounts.forEach((mount) => mount.remove());
      window.setTimeout(() => {
        roots.forEach((root) => root.unmount());
      }, 0);
    };
  }, [html]);

  return <div ref={ref} className="prose-guide" />;
}

export function ModuleArticle({ sectionId }: { sectionId: string }) {
  const html = SECTION_CONTENT[sectionId] ?? "";
  const parts = splitContent(html);

  return (
    <div className="space-y-6">
      {parts.map((part, index) => {
        if (part.kind === "lab") {
          const Lab = LABS[part.lab];
          return Lab ? (
            <div key={`lab-${part.lab}-${index}`} className="not-prose">
              <Suspense
                fallback={
                  <div className="lab-panel lab-loading">Cargando laboratorio…</div>
                }
              >
                <Lab />
              </Suspense>
            </div>
          ) : null;
        }
        return <HtmlBlock key={`html-${sectionId}-${index}`} html={part.html} />;
      })}
    </div>
  );
}
