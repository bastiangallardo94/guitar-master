import { useEffect, useRef, type ComponentType } from "react";
import { splitContent, SECTION_CONTENT, type LabId } from "../../lib/content";
import { NoteTrainer } from "../labs/NoteTrainer";
import { InversionsExplorer } from "../labs/InversionsExplorer";
import { HarmonicFieldGenerator } from "../labs/HarmonicFieldGenerator";
import { FretboardLab } from "../labs/FretboardLab";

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

const LABS: Record<LabId, ComponentType> = {
  "note-trainer": NoteTrainer,
  inversions: InversionsExplorer,
  "harmonic-field": HarmonicFieldGenerator,
  "fretboard-lab": FretboardLab,
};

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
              <Lab />
            </div>
          ) : null;
        }
        return <HtmlBlock key={`html-${sectionId}-${index}`} html={part.html} />;
      })}
    </div>
  );
}
