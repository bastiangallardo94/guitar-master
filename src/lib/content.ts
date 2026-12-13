import manifestJson from "../content/manifest.json";
import metodologiaHtml from "../content/metodologia.html?raw";
import mod1Html from "../content/mod1.html?raw";
import mod2Html from "../content/mod2.html?raw";
import mod3Html from "../content/mod3.html?raw";
import mod4Html from "../content/mod4.html?raw";
import mod5Html from "../content/mod5.html?raw";
import mod6Html from "../content/mod6.html?raw";
import mod7Html from "../content/mod7.html?raw";
import mod8Html from "../content/mod8.html?raw";
import mod9Html from "../content/mod9.html?raw";
import mod10Html from "../content/mod10.html?raw";
import mod11Html from "../content/mod11.html?raw";
import mod12Html from "../content/mod12.html?raw";
import mod13Html from "../content/mod13.html?raw";

export interface OutlineItem {
  id: string;
  title: string;
  level: number;
}

export interface SectionMeta {
  id: string;
  sourceId: string;
  number: string | null;
  title: string;
  words: number;
  readingMinutes: number;
  outline: OutlineItem[];
}

export interface Manifest {
  app: { title: string; subtitle: string };
  sections: SectionMeta[];
}

export const manifest = manifestJson as Manifest;
export const sections = manifest.sections;

export const SECTION_CONTENT: Record<string, string> = {
  metodologia: metodologiaHtml,
  mod1: mod1Html,
  mod2: mod2Html,
  mod3: mod3Html,
  mod4: mod4Html,
  mod5: mod5Html,
  mod6: mod6Html,
  mod7: mod7Html,
  mod8: mod8Html,
  mod9: mod9Html,
  mod10: mod10Html,
  mod11: mod11Html,
  mod12: mod12Html,
  mod13: mod13Html,
};

export const MODULE_DESCRIPTIONS: Record<string, string> = {
  metodologia: "El método de los 4 pilares para estudiar sin memorizar cajas sueltas.",
  mod1: "Anclas, octavas y un entrenador para ubicar cada nota del mástil.",
  mod2: "La brújula de intervalos y su carácter sonoro desde cualquier raíz.",
  mod3: "Escalas, digitaciones, pentatónicas, menor armónica y los 7 modos.",
  mod4: "Tríadas, cuatríadas, inversiones y el sistema CAGED.",
  mod5: "Campo armónico, funciones y las 7 tríadas de la escala en el mástil.",
  mod6: "Chord tone targeting y una rutina diaria de 30 minutos.",
  mod7: "Simulador libre: elige raíz, patrón y visualiza todo el diapasón.",
  mod8: "Pulso, subdivisión, rasgueo, muteo, síncopa y groove.",
  mod9: "Método ESCUCHA: tonalidad, acordes, grados, cadencias y excepciones.",
  mod10: "Motivos, notas guía, aproximaciones y transcripción.",
  mod11: "Púa, legato, bends, vibrato, dinámica y control.",
  mod12: "Canciones, estilos y plan de repertorio por niveles.",
  mod13: "Ritmo, notación, lectura y transcripción de oído.",
};

export const MODULE_TAGS: Record<string, string[]> = {
  metodologia: ["Método"],
  mod1: ["Mástil", "Octavas"],
  mod2: ["Intervalos", "Oído"],
  mod3: ["Escalas", "Modos"],
  mod4: ["Acordes", "CAGED"],
  mod5: ["Armonía", "Campo armónico"],
  mod6: ["Práctica", "Improvisación"],
  mod7: ["Laboratorio", "Simulador"],
  mod8: ["Ritmo", "Groove"],
  mod9: ["Análisis", "Canciones"],
  mod10: ["Improvisación", "Fraseo"],
  mod11: ["Técnica", "Expresión"],
  mod12: ["Repertorio", "Estilos"],
  mod13: ["Lectura", "Transcripción"],
};

export function getSection(id: string | undefined): SectionMeta | undefined {
  return sections.find((section) => section.id === id);
}

export function getSectionIndex(id: string | undefined): number {
  return sections.findIndex((section) => section.id === id);
}

/** Compact title for navigation: drops the subtitle after ":" and trailing parentheses. */
export function shortTitle(section: SectionMeta): string {
  return section.title
    .split(":")[0]
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
}

export type ContentPart =
  | { kind: "html"; html: string }
  | { kind: "lab"; lab: LabId };

export type LabId =
  | "note-trainer"
  | "inversions"
  | "harmonic-field"
  | "fretboard-lab"
  | "interval-compass"
  | "practice-timer"
  | "rhythm-trainer"
  | "progression-analyzer";

export function splitContent(html: string): ContentPart[] {
  const parts: ContentPart[] = [];
  const regex = /<!--LAB:([\w-]+)-->/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ kind: "html", html: html.slice(lastIndex, match.index) });
    }
    parts.push({ kind: "lab", lab: match[1] as LabId });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < html.length) {
    parts.push({ kind: "html", html: html.slice(lastIndex) });
  }
  return parts;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export interface SearchDocument {
  sectionId: string;
  sectionNumber: string | null;
  sectionTitle: string;
  anchor?: string;
  heading?: string;
  text: string;
}

export interface SearchResult {
  document: SearchDocument;
  score: number;
  snippet: string;
}

let cachedDocuments: SearchDocument[] | null = null;

export function getSearchDocuments(): SearchDocument[] {
  if (cachedDocuments) return cachedDocuments;

  const documents: SearchDocument[] = [];
  for (const section of sections) {
    const html = SECTION_CONTENT[section.id] ?? "";
    const dom = new DOMParser().parseFromString(html, "text/html");
    documents.push({
      sectionId: section.id,
      sectionNumber: section.number,
      sectionTitle: section.title,
      text: stripHtml(html),
    });

    const headings = Array.from(dom.querySelectorAll("h2, h3, h4"));
    for (const heading of headings) {
      const id = heading.getAttribute("id");
      if (!id) continue;
      const chunks: string[] = [];
      let node = heading.nextElementSibling;
      while (node && !/^H[234]$/.test(node.tagName)) {
        chunks.push(node.textContent ?? "");
        node = node.nextElementSibling;
      }
      documents.push({
        sectionId: section.id,
        sectionNumber: section.number,
        sectionTitle: section.title,
        anchor: id,
        heading: heading.textContent ?? "",
        text: `${heading.textContent ?? ""} ${chunks.join(" ")}`.trim(),
      });
    }
  }
  cachedDocuments = documents;
  return documents;
}

export function search(query: string, limit = 8): SearchResult[] {
  const tokens = normalize(query).split(/\s+/).filter((token) => token.length > 1);
  if (tokens.length === 0) return [];

  const results: SearchResult[] = [];
  for (const document of getSearchDocuments()) {
    const title = normalize(document.sectionTitle);
    const heading = normalize(document.heading ?? "");
    const text = normalize(document.text);
    const haystack = `${title} ${heading} ${text}`;

    let score = 0;
    let allPresent = true;
    for (const token of tokens) {
      if (!haystack.includes(token)) {
        allPresent = false;
        break;
      }
      if (title.includes(token)) score += 12;
      if (heading.includes(token)) score += 6;
      const occurrences = text.split(token).length - 1;
      score += Math.min(occurrences, 8);
    }
    if (!allPresent) continue;

    const normalized = normalize(document.text);
    const firstToken = tokens[0];
    const position = normalized.indexOf(firstToken);
    const sliceStart = Math.max(0, position - 70);
    const snippetSource = document.text.slice(sliceStart, sliceStart + 220).trim();
    const snippet = `${sliceStart > 0 ? "…" : ""}${snippetSource}${
      sliceStart + 220 < document.text.length ? "…" : ""
    }`;

    results.push({ document, score, snippet });
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}
