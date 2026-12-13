import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock3,
  FlaskConical,
  ListTree,
  Printer,
  Share2,
} from "lucide-react";
import {
  MODULE_DESCRIPTIONS,
  SECTION_CONTENT,
  getSection,
  getSectionIndex,
  sections,
  shortTitle,
} from "../lib/content";
import { useProgress } from "../lib/app-state";
import { ModuleArticle } from "../components/content/ModuleArticle";
import { MODULE_ICONS, MODULE_LABELS } from "../components/module-icons";
import { NotFoundPage } from "./NotFoundPage";

export function ModulePage() {
  const { sectionId } = useParams<{ sectionId: string }>();
  const location = useLocation();
  const section = getSection(sectionId);
  const { isComplete, toggleComplete, markVisited } = useProgress();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeHeading, setActiveHeading] = useState("");
  const [shared, setShared] = useState(false);

  const index = getSectionIndex(sectionId);
  const previous = index > 0 ? sections[index - 1] : null;
  const next = index >= 0 && index < sections.length - 1 ? sections[index + 1] : null;

  const tocItems = useMemo(
    () =>
      (section?.outline ?? []).filter((item) => item.title !== section?.title),
    [section],
  );

  const labCount = useMemo(() => {
    if (!sectionId) return 0;
    return (SECTION_CONTENT[sectionId]?.match(/<!--LAB:/g) ?? []).length;
  }, [sectionId]);

  useEffect(() => {
    if (section) markVisited(section.id);
  }, [section, markVisited]);

  useEffect(() => {
    if (!section) return;
    if (!location.hash) {
      setActiveHeading(tocItems[0]?.id ?? "");
      return;
    }
    const id = decodeURIComponent(location.hash.slice(1));
    let cancelled = false;

    const scrollToTarget = () => {
      if (cancelled) return;
      const element = document.getElementById(id);
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
      setActiveHeading(id);
    };

    const timers = [
      window.setTimeout(scrollToTarget, 0),
      window.setTimeout(scrollToTarget, 180),
      window.setTimeout(scrollToTarget, 500),
    ];

    document.fonts?.ready
      .then(() => {
        window.setTimeout(scrollToTarget, 60);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [location.hash, section, tocItems]);

  useEffect(() => {
    const onScroll = () => {
      const root = document.documentElement;
      const max = root.scrollHeight - root.clientHeight;
      setScrollProgress(max > 0 ? Math.min(100, (root.scrollTop / max) * 100) : 0);

      let current = "";
      for (const item of tocItems) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 150) {
          current = item.id;
        }
      }
      setActiveHeading(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [tocItems]);

  if (!section) return <NotFoundPage />;

  const Icon = MODULE_ICONS[section.id];
  const complete = isComplete(section.id);

  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <span style={{ width: `${scrollProgress}%` }} />
      </div>

      <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pt-12">
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_250px] xl:gap-14">
          <article className="min-w-0">
            <header className="mb-8 border-b border-[var(--line)] pb-7">
              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <span className="module-eyebrow">
                  <Icon className="h-3.5 w-3.5" />
                  {section.number ?? "METODOLOGÍA"}
                </span>
                <span className="meta-pill">
                  <Clock3 className="h-3 w-3" /> {section.readingMinutes} min de lectura
                </span>
                {tocItems.length > 0 && (
                  <span className="meta-pill">
                    <ListTree className="h-3 w-3" /> {tocItems.length} apartados
                  </span>
                )}
                {labCount > 0 && (
                  <span className="meta-pill">
                    <FlaskConical className="h-3 w-3" /> {labCount} laboratorio
                    {labCount > 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                <div className="max-w-3xl">
                  <h1 className="font-display text-[2rem] font-semibold leading-[1.1] tracking-tight text-[var(--ink)] sm:text-[2.6rem]">
                    {section.title}
                  </h1>
                  <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
                    {MODULE_DESCRIPTIONS[section.id]}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        if (navigator.share) {
                          await navigator.share({
                            title: section.title,
                            text: `Dominando el Mástil — ${section.title}`,
                            url: window.location.href,
                          });
                        } else {
                          await navigator.clipboard.writeText(window.location.href);
                          setShared(true);
                          window.setTimeout(() => setShared(false), 1800);
                        }
                      } catch {
                        /* user cancelled */
                      }
                    }}
                    className="action-btn"
                    title="Compartir este capítulo"
                  >
                    <Share2 className="h-4 w-4" />
                    <span className="hidden sm:inline">{shared ? "¡Copiado!" : "Compartir"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="action-btn"
                    title="Imprimir o guardar como PDF"
                  >
                    <Printer className="h-4 w-4" />
                    <span className="hidden sm:inline">Imprimir</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleComplete(section.id)}
                    className={`complete-btn ${complete ? "is-complete" : ""}`}
                    aria-pressed={complete}
                  >
                    {complete ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                    {complete ? "Completado" : "Marcar completado"}
                  </button>
                </div>
              </div>
            </header>

            <ModuleArticle sectionId={section.id} />

            <div className="mt-10 border-t border-[var(--line)] pt-6">
              <button
                type="button"
                onClick={() => toggleComplete(section.id)}
                className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-left transition ${
                  complete
                    ? "border-[var(--accent)]/40 bg-[var(--accent)]/8"
                    : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)]"
                }`}
              >
                <span>
                  <span className="block text-sm font-semibold text-[var(--ink)]">
                    {complete ? "Módulo completado" : "¿Terminaste este módulo?"}
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--muted)]">
                    {complete
                      ? "Tu progreso se guarda en este navegador."
                      : "Márcalo para llevar la cuenta de tu avance."}
                  </span>
                </span>
                {complete ? (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[var(--accent)]" />
                ) : (
                  <Circle className="h-6 w-6 shrink-0 text-[var(--muted)]" />
                )}
              </button>
            </div>

            <nav className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Navegación entre módulos">
              {previous ? (
                <Link to={`/${previous.id}`} className="module-nav-card group">
                  <span className="module-nav-label">
                    <ArrowLeft className="h-3.5 w-3.5" /> Anterior
                  </span>
                  <span className="module-nav-title">{shortTitle(previous)}</span>
                  <span className="module-nav-meta">
                    {MODULE_LABELS[previous.id]} · {previous.readingMinutes} min
                  </span>
                </Link>
              ) : (
                <Link to="/" className="module-nav-card group">
                  <span className="module-nav-label">
                    <ArrowLeft className="h-3.5 w-3.5" /> Volver
                  </span>
                  <span className="module-nav-title">Inicio de la guía</span>
                  <span className="module-nav-meta">Vista general</span>
                </Link>
              )}

              {next ? (
                <Link to={`/${next.id}`} className="module-nav-card group sm:text-right">
                  <span className="module-nav-label sm:justify-end">
                    Siguiente <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="module-nav-title">{shortTitle(next)}</span>
                  <span className="module-nav-meta">
                    {MODULE_LABELS[next.id]} · {next.readingMinutes} min
                  </span>
                </Link>
              ) : (
                <Link to="/" className="module-nav-card group sm:text-right">
                  <span className="module-nav-label sm:justify-end">
                    Final <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="module-nav-title">Volver al inicio</span>
                  <span className="module-nav-meta">Repasa tu progreso</span>
                </Link>
              )}
            </nav>
          </article>

          {tocItems.length > 0 && (
            <aside className="hidden xl:block">
              <div className="sticky top-24">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
                  En este módulo
                </p>
                <nav aria-label="Índice del módulo">
                  <ul className="space-y-0.5 border-l border-[var(--line)]">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={(event) => {
                            event.preventDefault();
                            document
                              .getElementById(item.id)
                              ?.scrollIntoView({ behavior: "smooth", block: "start" });
                            history.replaceState(null, "", `#${item.id}`);
                            setActiveHeading(item.id);
                          }}
                          className={`block border-l-2 py-1.5 text-[12.5px] leading-snug transition ${
                            item.level === 4 ? "pl-5" : "pl-3"
                          } ${
                            activeHeading === item.id
                              ? "-ml-px border-[var(--accent)] font-medium text-[var(--ink)]"
                              : "-ml-px border-transparent text-[var(--muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                          }`}
                        >
                          {item.title}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>

                <div className="mt-6 rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3">
                  <p className="text-[11px] font-medium text-[var(--ink)]">Atajos</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
                    <kbd className="kbd">⌘K</kbd> buscar · <kbd className="kbd">Esc</kbd> cerrar
                  </p>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </>
  );
}
