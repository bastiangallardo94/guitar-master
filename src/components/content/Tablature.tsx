import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Pause, Play } from "lucide-react";
import { parseTablature, tabNoteCount, type TabRow } from "../../lib/tab";
import { playNoteAt, playTabSequence } from "../../lib/audio";

function RowTokens({
  row,
  onPlay,
}: {
  row: TabRow;
  onPlay: (string: number, fret: number) => void;
}) {
  const tokenByColumn = useMemo(() => {
    const map = new Map<number, (typeof row.tokens)[number]>();
    row.tokens.forEach((token) => map.set(token.col, token));
    return map;
  }, [row.tokens]);

  const parts: React.ReactNode[] = [];
  const regex = /\d{1,2}|x/gi;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let partIndex = 0;

  while ((match = regex.exec(row.content)) !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`text-${partIndex}`}>{row.content.slice(lastIndex, match.index)}</span>,
      );
      partIndex += 1;
    }
    const token = tokenByColumn.get(match.index);
    const text = match[0];
    if (token && token.fret !== null) {
      parts.push(
        <span
          key={`token-${partIndex}`}
          className="tab-fret"
          role="button"
          tabIndex={0}
          data-string={row.string}
          data-fret={token.fret}
          aria-label={`Cuerda ${row.label}, traste ${token.fret}`}
          title={`${row.label} · traste ${token.fret}`}
          onClick={() => onPlay(row.string, token.fret ?? 0)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onPlay(row.string, token.fret ?? 0);
            }
          }}
        >
          {text}
        </span>,
      );
    } else {
      parts.push(<span key={`text-${partIndex}`}>{text}</span>);
    }
    partIndex += 1;
    lastIndex = match.index + text.length;
  }
  if (lastIndex < row.content.length) {
    parts.push(<span key={`text-${partIndex}`}>{row.content.slice(lastIndex)}</span>);
  }
  return <>{parts}</>;
}

export function Tablature({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);
  const blocks = useMemo(() => parseTablature(text), [text]);
  const systems = blocks.filter((block) => block.type === "system");
  const noteCount = useMemo(() => tabNoteCount(blocks), [blocks]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (systems.length === 0) {
    return (
      <details className="tab-fallback">
        <summary>Tablatura</summary>
        <pre>{text}</pre>
      </details>
    );
  }

  const playAll = () => {
    if (playing) return;
    const notes = systems.flatMap((block) =>
      block.type === "system"
        ? [...block.system.rows]
            .flatMap((row) => row.tokens.map((token) => ({ ...token, rowString: row.string })))
            .filter((token) => token.fret !== null)
            .sort((a, b) => a.col - b.col || a.rowString - b.rowString)
            .map((token) => ({ string: token.rowString, fret: token.fret as number }))
        : [],
    );
    if (notes.length === 0) return;
    setPlaying(true);
    void playTabSequence(notes);
    const duration = Math.max(1200, notes.length * 320 + 300);
    timerRef.current = window.setTimeout(() => setPlaying(false), duration);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="tab-component">
      <div className="tab-toolbar">
        <div className="tab-toolbar-label">
          <span className="tab-badge">Tablatura</span>
          <span className="tab-meta">
            {systems.length} sistema{systems.length === 1 ? "" : "s"} · {noteCount} nota
            {noteCount === 1 ? "" : "s"}
          </span>
        </div>
        <div className="tab-actions">
          <button type="button" className="tab-action" onClick={playAll} disabled={playing}>
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Reproduciendo…" : "Escuchar"}
          </button>
          <button type="button" className="tab-action" onClick={copy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copiada" : "Copiar"}
          </button>
        </div>
      </div>

      <div className="tab-body">
        <div className="tab-body-inner">
          {blocks.map((block, index) =>
            block.type === "text" ? (
              <p key={`caption-${index}`} className="tab-caption">
                {block.text.trim()}
              </p>
            ) : (
              <div key={`system-${block.system.id}`} className="tab-system">
                {systems.length > 1 && (
                  <span className="tab-system-label">Sistema {block.system.id + 1}</span>
                )}
                {block.system.rows.map((row) => (
                  <div key={`${block.system.id}-${row.label}`} className="tab-row">
                    <span className="tab-string-label">{row.label}</span>
                    <span className="tab-row-line">
                      <span className="tab-pipe">|</span>
                      <RowTokens
                        row={row}
                        onPlay={(string, fret) => void playNoteAt(string, fret)}
                      />
                    </span>
                  </div>
                ))}
              </div>
            ),
          )}
        </div>
      </div>
      <p className="tab-hint">
        Haz clic en un número para escucharlo · Tablatura interactiva
      </p>
    </div>
  );
}
