import { lazy, Suspense, useEffect, useRef, type ComponentType, type LazyExoticComponent } from "react";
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
};

function HtmlBlock({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;

    // Wrap wide tables so they can scroll on small screens.
    container.querySelectorAll("table").forEach((table) => {
      if (table.parentElement?.classList.contains("table-wrap")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "table-wrap";
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });

    // Add a copy button to every tab block.
    container.querySelectorAll<HTMLPreElement>("pre.tab").forEach((pre) => {
      if (pre.parentElement?.classList.contains("tab-wrap")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "tab-wrap";
      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "copy-tab-btn";
      button.textContent = "Copiar";
      button.setAttribute("aria-label", "Copiar tablatura");
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(pre.textContent ?? "");
          button.textContent = "¡Copiado!";
          button.classList.add("copied");
          window.setTimeout(() => {
            button.textContent = "Copiar";
            button.classList.remove("copied");
          }, 1600);
        } catch {
          button.textContent = "No disponible";
        }
      });
      wrapper.appendChild(button);
    });
  }, [html]);

  return (
    <div
      ref={ref}
      className="prose-guide"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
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
