import { Link } from "react-router-dom";
import { ArrowLeft, Guitar } from "lucide-react";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--accent)]">
        <Guitar className="h-8 w-8" />
      </span>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
        Error 404
      </p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)]">
        Esta cuerda no está afinada
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
        No encontramos la página que buscabas. Vuelve al índice para seguir con la guía.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[#1c1208] transition hover:brightness-110"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al inicio
      </Link>
    </div>
  );
}
