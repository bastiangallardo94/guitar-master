import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Clock3, ListTree } from "lucide-react";
import { MODULE_DESCRIPTIONS, sections, shortTitle } from "../lib/content";
import { useProgress } from "../lib/app-state";
import { MODULE_ICONS, MODULE_LABELS } from "../components/module-icons";

export function IndexPage() {
  const { isComplete, completedCount, percent } = useProgress();

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-14">
      <header className="mb-10 max-w-2xl">
        <p className="section-eyebrow">Mapa de la guía</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
          Índice completo
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Todos los capítulos y apartados en una sola vista. Entra directamente al punto que
          necesites o usa este mapa para planificar el estudio.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
          <span className="meta-pill">
            <ListTree className="h-3 w-3" />{" "}
            {sections.reduce(
              (total, section) =>
                total + section.outline.filter((item) => item.title !== section.title).length,
              0,
            )}{" "}
            apartados
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-[var(--accent)]" /> {completedCount}/{sections.length}{" "}
            capítulos · {percent}%
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-start gap-4">
        {sections.map((section) => {
          const Icon = MODULE_ICONS[section.id];
          const complete = isComplete(section.id);
          const items = section.outline.filter((item) => item.title !== section.title);
          return (
            <section
              key={section.id}
              className="flex w-full flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] md:w-[calc(50%-0.5rem)]"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                    complete
                      ? "bg-[var(--accent)] text-[#1c1208]"
                      : "bg-[var(--surface-2)] text-[var(--accent)]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] text-[var(--muted)]">
                      {MODULE_LABELS[section.id]}
                    </span>
                    {complete && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent)]" />
                    )}
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-semibold leading-snug text-[var(--ink)]">
                    <Link to={`/${section.id}`} className="hover:text-[var(--accent)]">
                      {shortTitle(section)}
                    </Link>
                  </h2>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--muted)]">
                    {MODULE_DESCRIPTIONS[section.id]}
                  </p>
                </div>
              </div>

              {items.length > 0 && (
                <ul className="mt-4 space-y-0.5 border-t border-[var(--line)] pt-3">
                  {items.map((item) => (
                    <li key={item.id}>
                      <Link
                        to={`/${section.id}#${item.id}`}
                        className={`group flex items-start gap-2 rounded-md py-1.5 text-[12.5px] leading-snug text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)] ${
                          item.level === 4 ? "pl-5" : "pl-2"
                        }`}
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--line-strong)] group-hover:bg-[var(--accent)]" />
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-auto flex items-center justify-between border-t border-[var(--line)] pt-3 text-[11px] text-[var(--muted)]">
                <span className="inline-flex items-center gap-1">
                  <Clock3 className="h-3 w-3" /> {section.readingMinutes} min
                </span>
                <Link
                  to={`/${section.id}`}
                  className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline"
                >
                  Abrir capítulo <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
