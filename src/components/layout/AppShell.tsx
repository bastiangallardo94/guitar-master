import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ChevronRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import { getSection, shortTitle } from "../../lib/content";
import { useProgress, useTheme } from "../../lib/app-state";
import { Sidebar } from "./Sidebar";
import { SearchDialog } from "./SearchDialog";
import { UpdateBanner } from "./UpdateManager";
import { MODULE_LABELS } from "../module-icons";

export function AppShell() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { percent } = useProgress();

  const activeSection = getSection(location.pathname.split("/")[1]);
  const staticPageLabels: Record<string, string> = {
    "/indice": "Índice completo",
    "/entrenamiento": "Entrenamiento",
    "/herramientas": "Herramientas",
    "/canciones": "Song Lab",
    "/cancionero": "Cancionero",
    "/progreso": "Progreso",
  };
  const staticPageLabel = staticPageLabels[location.pathname];

  useEffect(() => {
    setMobileOpen(false);
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[300px] border-r border-[var(--sidebar-line)] lg:block">
        <Sidebar onOpenSearch={() => setSearchOpen(true)} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-label="Cerrar menú"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[310px] max-w-[86vw] shadow-2xl">
            <button
              type="button"
              className="absolute -right-12 top-3 grid h-10 w-10 place-items-center rounded-full bg-black/50 text-white"
              onClick={() => setMobileOpen(false)}
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar
              onNavigate={() => setMobileOpen(false)}
              onOpenSearch={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
            />
          </aside>
        </div>
      )}

      <div className="app-main-shell lg:pl-[300px]">
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--bg)]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)] lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav className="flex min-w-0 items-center gap-1.5 text-sm" aria-label="Migas de pan">
              <Link
                to="/"
                className="shrink-0 rounded-md px-1.5 py-1 text-[var(--muted)] transition hover:text-[var(--ink)]"
              >
                Guía
              </Link>
              {staticPageLabel && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                  <span className="truncate font-medium text-[var(--ink)]">
                    {staticPageLabel}
                  </span>
                </>
              )}
              {activeSection && (
                <>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                  <span className="truncate font-medium text-[var(--ink)]">
                    <span className="mr-1.5 hidden text-[var(--muted)] sm:inline">
                      {MODULE_LABELS[activeSection.id]}
                    </span>
                    {shortTitle(activeSection)}
                  </span>
                </>
              )}
            </nav>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] transition hover:border-[var(--line-strong)] hover:text-[var(--ink)] sm:flex"
              >
                <Search className="h-3.5 w-3.5" />
                Buscar
                <kbd className="rounded border border-[var(--line)] px-1 py-0.5 text-[10px]">
                  ⌘K
                </kbd>
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:text-[var(--ink)] sm:hidden"
                aria-label="Buscar"
              >
                <Search className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--muted)] transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]"
                aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}
              >
                {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
              <div
                className="ml-1 hidden items-center gap-2 md:flex"
                title={`${percent}% completado`}
              >
                <div className="relative h-9 w-9">
                  <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
                    <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line)" strokeWidth="3" />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={`${(percent / 100) * 94.2} 94.2`}
                    />
                  </svg>
                  <span className="absolute inset-0 grid place-items-center text-[9px] font-semibold tabular-nums">
                    {percent}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main id="contenido">
          <Outlet />
        </main>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      <UpdateBanner />
    </div>
  );
}
