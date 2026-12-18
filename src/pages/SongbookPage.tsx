import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpenText,
  ExternalLink,
  Minus,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
} from "lucide-react";
import { SONGBOOK_SONGS, type SongbookSong } from "../data/songbook";
import {
  parseChordProLine,
  transposeChordProLine,
  transposeChordText,
} from "../lib/chordpro";
import { transposeChordSymbol } from "../lib/song-analysis";
import { Tablature } from "../components/content/Tablature";
import { importSongbookSongToSongLab } from "../lib/songbook-bridge";

function ChordLyricLine({
  chordPro,
  semitones,
}: {
  chordPro: string;
  semitones: number;
}) {
  const parsed = useMemo(
    () => parseChordProLine(transposeChordProLine(chordPro, semitones)),
    [chordPro, semitones],
  );

  if (!parsed.hasWords) {
    return (
      <div className="songbook-chord-row">
        {parsed.chords.map((chord, index) => (
          <span key={`${chord}-${index}`} className="songbook-chord-chip">
            {chord}
          </span>
        ))}
      </div>
    );
  }

  return (
    <p className="songbook-line">
      {parsed.tokens.map((token, index) =>
        token.isWord ? (
          <span key={`${token.text}-${index}`} className="cl-word">
            <span className="cl-chord">{token.chord ?? "\u00A0"}</span>
            <span className="cl-text">{token.text}</span>
          </span>
        ) : (
          <span key={`space-${index}`}>{token.text}</span>
        ),
      )}
    </p>
  );
}

function InstrumentalLine({ text, semitones }: { text: string; semitones: number }) {
  const transposed = transposeChordText(text, semitones);
  const tokens = transposed.split(/\s+/).filter(Boolean);
  return (
    <div className="songbook-chord-row">
      {tokens.map((token, index) => {
        const isSeparator = /^[|()x0-9]+$/i.test(token);
        return isSeparator ? (
          <span key={`${token}-${index}`} className="songbook-chord-sep">
            {token}
          </span>
        ) : (
          <span key={`${token}-${index}`} className="songbook-chord-chip">
            {token}
          </span>
        );
      })}
    </div>
  );
}

function SongSheet({ song }: { song: SongbookSong }) {
  const navigate = useNavigate();
  const [transpose, setTranspose] = useState(0);
  const [autoScroll, setAutoScroll] = useState(false);
  const [speed, setSpeed] = useState(2);

  useEffect(() => {
    setTranspose(0);
    setAutoScroll(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [song.id]);

  useEffect(() => {
    if (!autoScroll) return;
    const interval = window.setInterval(() => {
      window.scrollBy(0, speed);
    }, 60);
    return () => window.clearInterval(interval);
  }, [autoScroll, speed]);

  const transposedKey = transpose ? transposeChordSymbol(song.key, transpose) : song.key;

  const analyzeInSongLab = () => {
    const imported = importSongbookSongToSongLab(song);
    navigate(`/canciones?song=${encodeURIComponent(imported.id)}`);
  };

  return (
    <article className="songbook-sheet">
      <div className="songbook-song-head">
        <div className="min-w-0">
          <p className="section-eyebrow">
            {song.artist}
            {song.year ? ` · ${song.year}` : ""}
          </p>
          <h2 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
            {song.title}
          </h2>
          {song.notes.length > 0 && (
            <ul className="songbook-notes">
              {song.notes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          )}
        </div>

        <a
          className="songbook-video-card"
          href={song.youtubeUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`Ver ${song.title} de ${song.artist} en YouTube`}
        >
          <img
            src={`https://img.youtube.com/vi/${song.youtubeId}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <span className="songbook-video-overlay">
            <Play className="h-5 w-5" />
          </span>
          <span className="songbook-video-caption">
            <ExternalLink className="h-3.5 w-3.5" /> Ver en YouTube
          </span>
        </a>
      </div>

      <div className="songbook-meta">
        <span className="meta-pill">
          Tono <strong className="text-[var(--ink)]">{transposedKey}</strong>
          {transpose !== 0 && (
            <span className="text-[var(--muted)]"> · original {song.key}</span>
          )}
        </span>
        <span className="meta-pill">
          {song.capo > 0 ? `Cejilla traste ${song.capo}` : "Sin cejilla"}
        </span>
        <span className="meta-pill">{song.bpm} BPM</span>
        <span className="meta-pill">{song.timeSignature}</span>
        <span className="meta-pill">Fuente: {song.sources.join(" · ")}</span>
      </div>

      <div className="songbook-toolbar">
        <div className="songbook-tool-group">
          <span className="songbook-tool-label">Transporte</span>
          <button
            type="button"
            className="action-btn"
            onClick={() => setTranspose((value) => value - 1)}
            aria-label="Bajar un semitono"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="songbook-transpose-value">
            {transpose > 0 ? `+${transpose}` : transpose}
          </span>
          <button
            type="button"
            className="action-btn"
            onClick={() => setTranspose((value) => value + 1)}
            aria-label="Subir un semitono"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            className="action-btn"
            onClick={() => setTranspose(0)}
            disabled={transpose === 0}
          >
            <RotateCcw className="h-3.5 w-3.5" /> Original
          </button>
        </div>

        <div className="songbook-tool-group">
          <button
            type="button"
            className={`action-btn ${autoScroll ? "active" : ""}`}
            onClick={() => setAutoScroll((value) => !value)}
            aria-pressed={autoScroll}
          >
            {autoScroll ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {autoScroll ? "Pausar scroll" : "Auto-scroll"}
          </button>
          <select
            className="lab-select songbook-speed"
            value={speed}
            onChange={(event) => setSpeed(Number(event.target.value))}
            aria-label="Velocidad de auto-scroll"
          >
            <option value={1}>Lento</option>
            <option value={2}>Normal</option>
            <option value={3}>Rápido</option>
            <option value={5}>Muy rápido</option>
          </select>
        </div>

        <div className="songbook-tool-group">
          <button type="button" className="action-btn" onClick={() => window.print()}>
            <Printer className="h-3.5 w-3.5" /> Imprimir
          </button>
          <button type="button" className="action-btn" onClick={analyzeInSongLab}>
            <BookOpenText className="h-3.5 w-3.5" /> Analizar en Song Lab
          </button>
        </div>
      </div>

      <div className="songbook-sections">
        {song.sections.map((section) => (
          <section key={section.id} className="songbook-section">
            <h3>{section.name}</h3>
            {section.lines.map((line, index) => {
              if (line.type === "lyric") {
                return (
                  <ChordLyricLine
                    key={`${section.id}-line-${index}`}
                    chordPro={line.chordPro}
                    semitones={transpose}
                  />
                );
              }
              if (line.type === "chords") {
                return (
                  <InstrumentalLine
                    key={`${section.id}-chords-${index}`}
                    text={line.text}
                    semitones={transpose}
                  />
                );
              }
              if (line.type === "tab") {
                return (
                  <div key={`${section.id}-tab-${index}`} className="songbook-tab-block">
                    {line.caption && (
                      <p className="songbook-tab-caption">{line.caption}</p>
                    )}
                    <Tablature text={line.text} />
                  </div>
                );
              }
              return (
                <p key={`${section.id}-note-${index}`} className="songbook-note">
                  {line.text}
                </p>
              );
            })}
          </section>
        ))}
      </div>
    </article>
  );
}

export function SongbookPage() {
  const [params, setParams] = useSearchParams();
  const requestedSong = params.get("song");
  const activeSong =
    SONGBOOK_SONGS.find((song) => song.id === requestedSong) ?? SONGBOOK_SONGS[0];

  const selectSong = (songId: string) => {
    const next = new URLSearchParams(params);
    next.set("song", songId);
    setParams(next, { replace: true });
  };

  return (
    <div className="songbook-page mx-auto max-w-[1280px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-12">
      <div className="songbook-page-head mb-7 max-w-3xl">
        <p className="section-eyebrow">Para tocar y cantar</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
          Cancionero
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Las canciones que estamos tocando, con letra, acordes alineados, cejilla, transporte y
          enlace directo a YouTube.
        </p>
      </div>

      <div className="songbook-layout">
        <aside className="songbook-list">
          <p className="songbook-list-title">Canciones actuales</p>
          <div className="space-y-1">
            {SONGBOOK_SONGS.map((song) => (
              <button
                key={song.id}
                type="button"
                className={`songbook-list-item ${song.id === activeSong.id ? "active" : ""}`}
                onClick={() => selectSong(song.id)}
              >
                <span className="min-w-0 flex-1 text-left">
                  <span className="block truncate text-[12.5px] font-semibold text-[var(--ink)]">
                    {song.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[10.5px] text-[var(--muted)]">
                    {song.artist} · {song.key}
                    {song.capo > 0 ? ` · Cejilla ${song.capo}` : ""}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <p className="songbook-list-note">
            {SONGBOOK_SONGS.length} canciones · pulsa una para cambiar de hoja.
          </p>
        </aside>

        <SongSheet song={activeSong} />
      </div>
    </div>
  );
}
