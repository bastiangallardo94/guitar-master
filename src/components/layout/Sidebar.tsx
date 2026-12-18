import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Guitar, Home, Search, CheckCircle2, Circle, ListTree, Dumbbell, BarChart3, Wrench, Library, BookOpenText, RefreshCw } from "lucide-react";
import { sections, MODULE_DESCRIPTIONS, shortTitle } from "../../lib/content";
import { useProgress } from "../../lib/app-state";
import { MODULE_ICONS, MODULE_LABELS } from "../module-icons";
import { useAppUpdate } from "./UpdateManager";

export function Sidebar({
  onNavigate,
  onOpenSearch,
}: {
  onNavigate?: () => void;
  onOpenSearch: () => void;
}) {
  const location = useLocation();
  const { isComplete, percent, completedCount } = useProgress();
  const { needRefresh, applying, checkState, checkForUpdate, applyUpdate } = useAppUpdate();
  const activeId = location.pathname.split("/")[1] ?? "";
  const [expanded, setExpanded] = useState<string | null>(activeId || null);

  useEffect(() => {
    if (activeId) setExpanded(activeId);
  }, [activeId]);

  const total = sections.length;

  const items = useMemo(
    () =>
      sections.map((section, index) => ({
        section,
        icon: MODULE_ICONS[section.id] ?? Guitar,
        label: MODULE_LABELS[section.id] ?? String(index + 1).padStart(2, "0"),
        description: MODULE_DESCRIPTIONS[section.id] ?? "",
      })),
    [],
  );

  return (
    <div className="flex h-full flex-col bg-[var(--sidebar)] text-[var(--sidebar-ink)]">
      <div className="flex items-center gap-3 px-5 pb-4 pt-5">
        <Link
          to="/"
          onClick={onNavigate}
          className="group flex items-center gap-3"
          aria-label="Dominando el Mástil — inicio"
        >
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[var(--accent)] text-[#1c1208] shadow-[0_8px_24px_rgba(194,65,12,0.28)]">
            <Guitar className="h-6 w-6" strokeWidth={2.2} />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[1.15rem] font-semibold tracking-tight">
              Dominando
            </span>
            <span className="block font-display text-[1.15rem] font-semibold tracking-tight text-[var(--accent)]">
              el Mástil
            </span>
          </span>
        </Link>
      </div>

      <div className="px-4 pb-3">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex w-full items-center gap-2 rounded-xl border border-[var(--sidebar-line)] bg-white/5 px-3 py-2.5 text-left text-sm text-[var(--sidebar-muted)] transition hover:border-[var(--sidebar-line-strong)] hover:bg-white/10 hover:text-[var(--sidebar-ink)]"
        >
          <Search className="h-4 w-4" />
          <span className="flex-1">Buscar en la guía…</span>
          <kbd className="hidden rounded border border-[var(--sidebar-line)] px-1.5 py-0.5 text-[10px] font-medium md:inline">
            ⌘K
          </kbd>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Índice de la guía">
        <Link
          to="/"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <Home className="h-4 w-4" />
          Inicio
        </Link>

        <Link
          to="/entrenamiento"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/entrenamiento"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <Dumbbell className="h-4 w-4" />
          Entrenamiento
        </Link>
        <Link
          to="/herramientas"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/herramientas"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <Wrench className="h-4 w-4" />
          Herramientas
        </Link>
        <Link
          to="/canciones"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/canciones"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <Library className="h-4 w-4" />
          Song Lab
        </Link>
        <Link
          to="/cancionero"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/cancionero"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <BookOpenText className="h-4 w-4" />
          Cancionero
        </Link>
        <Link
          to="/progreso"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/progreso"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Progreso
        </Link>
        <Link
          to="/indice"
          onClick={onNavigate}
          className={`mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            location.pathname === "/indice"
              ? "bg-white/10 text-white"
              : "text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white"
          }`}
        >
          <ListTree className="h-4 w-4" />
          Índice completo
        </Link>

        <div className="mb-2 mt-4 flex items-center justify-between px-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--sidebar-muted)]">
            Secciones
          </span>
          <span className="text-[10px] tabular-nums text-[var(--sidebar-muted)]">
            {completedCount}/{total}
          </span>
        </div>

        <ul className="space-y-1">
          {items.map(({ section, label, description }) => {
            const isActive = activeId === section.id;
            const isExpanded = expanded === section.id;
            const hasOutline = section.outline.length > 0;
            return (
              <li key={section.id}>
                <div
                  className={`group flex items-stretch rounded-xl transition ${
                    isActive ? "bg-white/10" : "hover:bg-white/5"
                  }`}
                >
                  <NavLink
                    to={`/${section.id}`}
                    onClick={onNavigate}
                    className="flex min-w-0 flex-1 items-start gap-3 px-3 py-2.5"
                  >
                    <span
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? "bg-[var(--accent)] text-[#1c1208]"
                          : "bg-white/5 text-[var(--sidebar-muted)] group-hover:text-[var(--sidebar-ink)]"
                      }`}
                    >
                      {isComplete(section.id) ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        label
                      )}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`line-clamp-2 text-[12.5px] font-medium leading-tight ${
                          isActive ? "text-white" : "text-[var(--sidebar-ink)]"
                        }`}
                      >
                        {shortTitle(section)}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] leading-tight text-[var(--sidebar-muted)]">
                        {description}
                      </span>
                    </span>
                    {isActive && !isComplete(section.id) && (
                      <Circle className="ml-auto mt-1 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                    )}
                  </NavLink>
                  {hasOutline && (
                    <button
                      type="button"
                      onClick={() => setExpanded(isExpanded ? null : section.id)}
                      className="flex w-8 shrink-0 items-center justify-center rounded-r-xl text-[var(--sidebar-muted)] transition hover:text-white"
                      aria-label={
                        isExpanded
                          ? `Ocultar índice de ${section.title}`
                          : `Mostrar índice de ${section.title}`
                      }
                      aria-expanded={isExpanded}
                    >
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  )}
                </div>

                {hasOutline && isExpanded && (
                  <ul className="mb-2 ml-5 mt-1 space-y-0.5 border-l border-[var(--sidebar-line)] pl-3">
                    {section.outline.map((item) => (
                      <li key={item.id}>
                        <Link
                          to={`/${section.id}#${item.id}`}
                          onClick={onNavigate}
                          className={`block rounded-md py-1.5 pr-2 text-[11.5px] leading-snug transition ${
                            item.level === 4 ? "pl-3" : "pl-2"
                          } text-[var(--sidebar-muted)] hover:bg-white/5 hover:text-white`}
                        >
                          {item.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[var(--sidebar-line)] p-4">
        <div className="mb-2 flex items-center justify-between text-[11px] text-[var(--sidebar-muted)]">
          <span>Progreso de la guía</span>
          <span className="font-semibold tabular-nums text-[var(--sidebar-ink)]">{percent}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-[var(--sidebar-muted)]">
          Marca cada módulo como completado para seguir tu avance.
        </p>

        <div className="sidebar-update">
          <button
            type="button"
            className={`sidebar-update-btn ${needRefresh ? "available" : ""}`}
            onClick={() => {
              if (needRefresh) applyUpdate();
              else checkForUpdate();
            }}
            disabled={applying || checkState === "checking"}
          >
            {checkState === "checking" || applying ? (
              <RefreshCw className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            {needRefresh
              ? applying
                ? "Actualizando…"
                : "Actualizar ahora"
              : checkState === "checking"
                ? "Buscando…"
                : "Buscar actualización"}
          </button>
          {needRefresh ? (
            <span className="sidebar-update-status available" role="status" aria-live="polite">
              Nueva versión disponible
            </span>
          ) : checkState === "latest" ? (
            <span className="sidebar-update-status" role="status" aria-live="polite">
              Estás al día
            </span>
          ) : checkState === "offline" ? (
            <span className="sidebar-update-status" role="status" aria-live="polite">
              Sin conexión
            </span>
          ) : checkState === "unsupported" ? (
            <span className="sidebar-update-status" role="status" aria-live="polite">
              No disponible en este navegador
            </span>
          ) : checkState === "error" ? (
            <span className="sidebar-update-status" role="status" aria-live="polite">
              No se pudo comprobar
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
