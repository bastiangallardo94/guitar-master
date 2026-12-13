import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import { sections, search, type SearchResult } from "../../lib/content";
import { MODULE_ICONS, MODULE_LABELS } from "../module-icons";

export function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => (query.trim() ? search(query) : []), [query]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handler = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      const max = query.trim() ? results.length : sections.length;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((current) => (max ? (current + 1) % max : 0));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((current) => (max ? (current - 1 + max) % max : 0));
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (query.trim() && results[active]) {
          const result = results[active];
          navigate(
            `/${result.document.sectionId}${
              result.document.anchor ? `#${result.document.anchor}` : ""
            }`,
          );
          onClose();
        } else if (!query.trim() && sections[active]) {
          navigate(`/${sections[active].id}`);
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, results, active, query, navigate, onClose]);

  if (!open) return null;

  const showResults = query.trim().length > 0;

  return (
    <div
      className="search-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Buscar en la guía">
        <div className="search-input-row">
          <Search className="h-5 w-5 shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Busca «intervalos», «CAGED», «pentatónica»…"
            className="search-input"
            aria-label="Texto de búsqueda"
          />
          <button
            type="button"
            onClick={onClose}
            className="search-close"
            aria-label="Cerrar búsqueda"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="search-results" role="listbox" aria-label="Resultados">
          {showResults ? (
            results.length > 0 ? (
              results.map((result: SearchResult, index) => {
                const Icon = MODULE_ICONS[result.document.sectionId];
                return (
                  <button
                    key={`${result.document.sectionId}-${result.document.anchor ?? "top"}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    className={`search-result ${index === active ? "active" : ""}`}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => {
                      navigate(
                        `/${result.document.sectionId}${
                          result.document.anchor ? `#${result.document.anchor}` : ""
                        }`,
                      );
                      onClose();
                    }}
                  >
                    <span className="search-result-icon">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="search-result-title">
                        {result.document.heading ?? result.document.sectionTitle}
                      </span>
                      <span className="search-result-path">
                        {result.document.sectionNumber
                          ? `${result.document.sectionNumber} · `
                          : ""}
                        {result.document.sectionTitle}
                      </span>
                      <span className="search-result-snippet">{result.snippet}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                  </button>
                );
              })
            ) : (
              <div className="search-empty">
                <p className="font-medium text-[var(--ink)]">Sin resultados para «{query}»</p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Prueba con «intervalos», «octavas», «tríadas», «modos» o «rutina».
                </p>
              </div>
            )
          ) : (
            <div>
              <p className="search-group-label">Ir a un módulo</p>
              <div className="grid gap-1">
                {sections.map((section, index) => {
                  const Icon = MODULE_ICONS[section.id];
                  return (
                    <button
                      key={section.id}
                      type="button"
                      className={`search-quick ${index === active ? "active" : ""}`}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => {
                        navigate(`/${section.id}`);
                        onClose();
                      }}
                    >
                      <span className="search-result-icon">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="flex-1 text-left">
                        <span className="block text-sm font-medium text-[var(--ink)]">
                          {section.number ? `${section.number} · ` : ""}
                          {section.title}
                        </span>
                      </span>
                      <span className="text-[11px] tabular-nums text-[var(--muted)]">
                        {MODULE_LABELS[section.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="search-footer">
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> navegar
          </span>
          <span>
            <kbd>Enter</kbd> abrir
          </span>
          <span>
            <kbd>Esc</kbd> cerrar
          </span>
          <span className="ml-auto flex items-center gap-1">
            <CornerDownLeft className="h-3 w-3" /> Búsqueda local, sin conexión
          </span>
        </div>
      </div>
    </div>
  );
}
