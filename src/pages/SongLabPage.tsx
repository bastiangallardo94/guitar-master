import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeftRight,
  Music2,
  Play,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  analyseSong,
  capoShapeKey,
  makeSongId,
  parseChordLine,
  scaleNotesForMode,
  transposeChordLine,
  type KeyMode,
  type Song,
  type SongSection,
} from "../lib/song-analysis";
import { createBlankSong, loadSongs, saveSongs } from "../lib/songs";
import { NOTE_NAMES } from "../lib/music";
import { playProgression } from "../lib/audio";
import { songbookIdFromSongLab } from "../lib/songbook-bridge";

const MODES: { id: KeyMode; label: string }[] = [
  { id: "major", label: "Mayor" },
  { id: "minor", label: "Menor" },
  { id: "mixolydian", label: "Mixolidio" },
  { id: "dorian", label: "Dórico" },
];

function KeyBadge({ label }: { label: string }) {
  return <span className="song-key-badge"><Sparkles className="h-3 w-3" /> {label}</span>;
}

export function SongLabPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSongId = searchParams.get("song");
  const [songs, setSongs] = useState<Song[]>(() => loadSongs());
  const [activeId, setActiveId] = useState<string>(() =>
    requestedSongId && songs.some((song) => song.id === requestedSongId)
      ? requestedSongId
      : songs[0]?.id ?? "",
  );
  const activeSong = songs.find((song) => song.id === activeId) ?? songs[0];
  const songbookId = activeSong ? songbookIdFromSongLab(activeSong.id) : null;

  useEffect(() => {
    saveSongs(songs);
  }, [songs]);

  useEffect(() => {
    if (
      requestedSongId &&
      requestedSongId !== activeId &&
      songs.some((song) => song.id === requestedSongId)
    ) {
      setActiveId(requestedSongId);
    }
  }, [requestedSongId, activeId, songs]);

  const selectSong = (id: string) => {
    setActiveId(id);
    const next = new URLSearchParams(searchParams);
    next.set("song", id);
    setSearchParams(next, { replace: true });
  };

  const analysis = useMemo(
    () =>
      activeSong
        ? analyseSong(
            activeSong.sections,
            activeSong.keyRoot !== null && activeSong.keyMode
              ? { rootPitch: activeSong.keyRoot, mode: activeSong.keyMode }
              : null,
          )
        : null,
    [activeSong],
  );

  const updateSong = (updater: (song: Song) => Song) => {
    if (!activeSong) return;
    setSongs((current) =>
      current.map((song) =>
        song.id === activeSong.id ? { ...updater(song), updatedAt: Date.now() } : song,
      ),
    );
  };

  const patchSong = (patch: Partial<Song>) => updateSong((song) => ({ ...song, ...patch }));

  const updateSection = (id: string, patch: Partial<SongSection>) =>
    updateSong((song) => ({
      ...song,
      sections: song.sections.map((section) =>
        section.id === id ? { ...section, ...patch } : section,
      ),
    }));

  const addSection = () => {
    const next: SongSection = {
      id: makeSongId(),
      name: `Sección ${((activeSong?.sections.length ?? 0) + 1)}`,
      chords: "",
    };
    updateSong((song) => ({ ...song, sections: [...song.sections, next] }));
  };

  const removeSection = (id: string) => {
    updateSong((song) => ({
      ...song,
      sections:
        song.sections.length === 1
          ? song.sections
          : song.sections.filter((section) => section.id !== id),
    }));
  };

  const newSong = () => {
    const song = createBlankSong();
    setSongs((current) => [song, ...current]);
    selectSong(song.id);
  };

  const deleteSong = () => {
    if (!activeSong) return;
    if (!window.confirm(`¿Eliminar “${activeSong.title}”?`)) return;
    const remaining = songs.filter((song) => song.id !== activeSong.id);
    if (remaining.length === 0) {
      const blank = createBlankSong();
      setSongs([blank]);
      selectSong(blank.id);
      return;
    }
    setSongs(remaining);
    selectSong(remaining[0].id);
  };

  const transpose = (semitones: number) => {
    updateSong((song) => ({
      ...song,
      sections: song.sections.map((section) => ({
        ...section,
        chords: transposeChordLine(section.chords, semitones),
      })),
      keyRoot:
        song.keyRoot === null ? null : (song.keyRoot + semitones + 12) % 12,
    }));
  };

  const stepSeconds = Math.max(0.55, (60 / Math.max(40, activeSong?.bpm ?? 90)) * 2);

  const playSection = (section: SongSection) => {
    const chords = parseChordLine(section.chords);
    if (chords.length === 0) return;
    void playProgression(
      chords.map((chord) => ({
        rootPitch: chord.rootPitch,
        intervals: chord.intervals,
      })),
      stepSeconds,
    );
  };

  const playChord = (symbol: string) => {
    const chord = parseChordLine(symbol)[0];
    if (!chord) return;
    void playProgression([{ rootPitch: chord.rootPitch, intervals: chord.intervals }], 1.2);
  };

  if (!activeSong) return null;

  const keyRootValue = activeSong.keyRoot === null ? "" : String(activeSong.keyRoot);
  const keyModeValue = activeSong.keyMode ?? "major";
  const capoInfo =
    analysis && activeSong.capo > 0
      ? `Capo ${activeSong.capo}: toca en ${capoShapeKey(analysis.key.rootName, activeSong.capo)} para sonar en ${analysis.key.rootName}.`
      : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-12">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="section-eyebrow">Análisis de canciones</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[var(--ink)] sm:text-5xl">
            Song Lab
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
            Pega los acordes de una canción y obtén tonalidad, grados romanos, funciones,
            excepciones, cadencia, escala sugerida, capo y un chart listo para practicar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {songbookId && (
            <Link
              to={`/cancionero?song=${encodeURIComponent(songbookId)}`}
              className="action-btn"
            >
              Ver en Cancionero
            </Link>
          )}
          <button type="button" className="action-btn" onClick={newSong}>
            <Plus className="h-3.5 w-3.5" /> Nueva canción
          </button>
          <button type="button" className="hero-cta !py-2.5 !text-[13px]" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Imprimir chart
          </button>
        </div>
      </header>

      <div className="song-lab-layout">
        <aside className="song-library">
          <div className="mb-3 flex items-center justify-between">
            <p className="song-panel-title">Biblioteca</p>
            <span className="text-[10px] text-[var(--muted)]">{songs.length}</span>
          </div>
          <div className="space-y-1">
            {songs.map((song) => {
              const songAnalysis = analyseSong(
                song.sections,
                song.keyRoot !== null && song.keyMode
                  ? { rootPitch: song.keyRoot, mode: song.keyMode }
                  : null,
              );
              return (
                <button
                  key={song.id}
                  type="button"
                  className={`song-library-item ${song.id === activeSong.id ? "active" : ""}`}
                  onClick={() => selectSong(song.id)}
                >
                  <span className="min-w-0 flex-1 text-left">
                    <span className="block truncate text-[12px] font-semibold text-[var(--ink)]">
                      {song.title || "Sin título"}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-[var(--muted)]">
                      {song.artist || "Anónimo"} · {songAnalysis?.key.label ?? "sin analizar"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <button type="button" className="action-btn mt-3 w-full justify-center" onClick={newSong}>
            <Plus className="h-3.5 w-3.5" /> Añadir canción
          </button>
        </aside>

        <main className="min-w-0 space-y-4">
          <section className="song-editor-card">
            <div className="song-panel-head">
              <div>
                <p className="song-panel-title">Ficha de la canción</p>
                <p className="text-[10.5px] text-[var(--muted)]">Se guarda automáticamente en este navegador.</p>
              </div>
              <div className="flex gap-1.5">
                <button type="button" className="action-btn" onClick={() => transpose(-1)} title="Transportar -1 semitono">
                  <ArrowLeftRight className="h-3.5 w-3.5" /> −1
                </button>
                <button type="button" className="action-btn" onClick={() => transpose(1)} title="Transportar +1 semitono">
                  <ArrowLeftRight className="h-3.5 w-3.5" /> +1
                </button>
                <button type="button" className="action-btn text-red-500" onClick={deleteSong} title="Eliminar canción">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="song-field sm:col-span-2">
                <span>Título</span>
                <input
                  value={activeSong.title}
                  onChange={(event) => patchSong({ title: event.target.value })}
                  placeholder="Nombre de la canción"
                />
              </label>
              <label className="song-field sm:col-span-2">
                <span>Artista / fuente</span>
                <input
                  value={activeSong.artist}
                  onChange={(event) => patchSong({ artist: event.target.value })}
                  placeholder="Artista, profe, tab…"
                />
              </label>
              <label className="song-field">
                <span>BPM</span>
                <input
                  type="number"
                  min={30}
                  max={260}
                  value={activeSong.bpm}
                  onChange={(event) => patchSong({ bpm: Number(event.target.value) || 90 })}
                />
              </label>
              <label className="song-field">
                <span>Compás</span>
                <select
                  value={activeSong.timeSignature}
                  onChange={(event) => patchSong({ timeSignature: event.target.value })}
                >
                  <option>4/4</option>
                  <option>3/4</option>
                  <option>6/8</option>
                  <option>2/4</option>
                </select>
              </label>
              <label className="song-field">
                <span>Capo</span>
                <select
                  value={activeSong.capo}
                  onChange={(event) => patchSong({ capo: Number(event.target.value) })}
                >
                  {Array.from({ length: 13 }, (_, index) => (
                    <option key={index} value={index}>
                      {index === 0 ? "Sin capo" : `Traste ${index}`}
                    </option>
                  ))}
                </select>
              </label>
              <label className="song-field">
                <span>Tonalidad</span>
                <div className="flex gap-1">
                  <select
                    value={keyRootValue}
                    onChange={(event) =>
                      patchSong({
                        keyRoot: event.target.value === "" ? null : Number(event.target.value),
                        keyMode: event.target.value === "" ? null : keyModeValue,
                      })
                    }
                  >
                    <option value="">Automática</option>
                    {NOTE_NAMES.map((name, index) => (
                      <option key={name} value={index}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={keyModeValue}
                    disabled={activeSong.keyRoot === null}
                    onChange={(event) => patchSong({ keyMode: event.target.value as KeyMode })}
                  >
                    {MODES.map((mode) => (
                      <option key={mode.id} value={mode.id}>
                        {mode.label}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            </div>
          </section>

          <section className="song-editor-card">
            <div className="song-panel-head">
              <div>
                <p className="song-panel-title">Secciones y acordes</p>
                <p className="text-[10.5px] text-[var(--muted)]">
                  Separa con espacios o barras: <span className="mono">C | G | Am | F</span>. Usa <span className="mono">%</span> para repetir el acorde anterior.
                </p>
              </div>
              <button type="button" className="action-btn" onClick={addSection}>
                <Plus className="h-3.5 w-3.5" /> Sección
              </button>
            </div>

            <div className="space-y-3">
              {activeSong.sections.map((section, index) => {
                const parsed = parseChordLine(section.chords);
                const analysed = analysis?.sections.find((item) => item.id === section.id);
                return (
                  <div key={section.id} className="song-section-card">
                    <div className="song-section-head">
                      <span className="song-section-num">{String(index + 1).padStart(2, "0")}</span>
                      <input
                        className="song-section-name"
                        value={section.name}
                        onChange={(event) => updateSection(section.id, { name: event.target.value })}
                        aria-label={`Nombre de la sección ${index + 1}`}
                      />
                      <button
                        type="button"
                        className="action-btn"
                        onClick={() => playSection(section)}
                        title="Escuchar sección"
                      >
                        <Play className="h-3 w-3" /> Escuchar
                      </button>
                      <button
                        type="button"
                        className="action-btn text-red-500"
                        onClick={() => removeSection(section.id)}
                        title="Eliminar sección"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <input
                      className="song-chord-input"
                      value={section.chords}
                      onChange={(event) => updateSection(section.id, { chords: event.target.value })}
                      placeholder="C | G | Am | F"
                      aria-label={`Acordes de ${section.name}`}
                    />

                    {parsed.length > 0 && (
                      <div className="song-parsed-row">
                        {analysed?.chords.map((chord, chordIndex) => (
                          <button
                            key={`${chord.chord.symbol}-${chordIndex}`}
                            type="button"
                            className={`song-roman-chip ${chord.diatonic ? "" : "non-diatonic"}`}
                            title={`${chord.chord.symbol}: ${chord.function}${chord.explanation ? ` · ${chord.explanation}` : ""}`}
                            onClick={() => playChord(chord.chord.symbol)}
                          >
                            <strong>{chord.chord.symbol}</strong>
                            <span>{chord.roman}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {analysed && (analysed.cadence || analysed.progressionName) && (
                      <div className="song-section-meta">
                        {analysed.progressionName && <span>{analysed.progressionName}</span>}
                        {analysed.cadence && <span>{analysed.cadence}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="song-editor-card">
            <div className="song-panel-head">
              <p className="song-panel-title">Notas de práctica</p>
            </div>
            <textarea
              className="song-notes"
              value={activeSong.notes}
              onChange={(event) => patchSong({ notes: event.target.value })}
              placeholder="Qué quieres trabajar, digitaciones, dificultades, referencias…"
            />
          </section>
        </main>

        <aside className="song-analysis">
          <div className="song-panel-head">
            <div>
              <p className="song-panel-title">Análisis</p>
              <p className="text-[10px] text-[var(--muted)]">
                {activeSong.keyRoot === null ? "Tonalidad automática" : "Tonalidad forzada"}
              </p>
            </div>
            <Wand2 className="h-4 w-4 text-[var(--accent)]" />
          </div>

          {!analysis ? (
            <div className="song-empty-analysis">
              <Music2 className="h-7 w-7" />
              <p>Añade acordes para analizar la canción.</p>
            </div>
          ) : (
            <>
              <div className="song-key-summary">
                <KeyBadge label={analysis.key.label} />
                <p>{analysis.summary}</p>
                {analysis.relativeKey && <span>Relativa: {analysis.relativeKey}</span>}
                {capoInfo && <span>{capoInfo}</span>}
              </div>

              <div className="song-candidates">
                <p className="song-subtitle">Tonalidades candidatas</p>
                {analysis.candidates.slice(0, 3).map((candidate) => (
                  <button
                    key={`${candidate.rootPitch}-${candidate.mode}`}
                    type="button"
                    className={`song-candidate ${candidate.mode === analysis.key.mode && candidate.rootPitch === analysis.key.rootPitch ? "active" : ""}`}
                    onClick={() =>
                      patchSong({ keyRoot: candidate.rootPitch, keyMode: candidate.mode })
                    }
                  >
                    <span className="flex-1 text-left">
                      <strong>{candidate.label}</strong>
                      <span className="song-candidate-bar">
                        <i style={{ width: `${candidate.confidence}%` }} />
                      </span>
                    </span>
                    <small>{candidate.confidence}%</small>
                  </button>
                ))}
                <button
                  type="button"
                  className={`song-candidate ${activeSong.keyRoot === null ? "active" : ""}`}
                  onClick={() => patchSong({ keyRoot: null, keyMode: null })}
                >
                  <span className="flex-1 text-left"><strong>Volver a automática</strong></span>
                  <small>auto</small>
                </button>
                {analysis.candidates.length > 1 &&
                  Math.abs(analysis.candidates[0].score - analysis.candidates[1].score) < 1.5 && (
                    <p className="tool-hint !mt-1">
                      Lectura ambigua: las dos primeras tonalidades están muy cerca. Decide con el
                      oído, el último acorde de cada sección y la melodía.
                    </p>
                  )}
              </div>

              <div className="song-scale-box">
                <p className="song-subtitle">Escala sugerida</p>
                <p className="mono">{analysis.suggestedScale}</p>
                <div className="pill-row" style={{ marginTop: 6 }}>
                  {scaleNotesForMode(analysis.key.rootName, analysis.key.mode).map((note, index) => (
                    <span key={`${note}-${index}`} className="pill">{note}</span>
                  ))}
                </div>
              </div>

              {analysis.exceptions.length > 0 && (
                <div className="song-exceptions">
                  <p className="song-subtitle">Excepciones</p>
                  {analysis.exceptions.map((exception, index) => (
                    <div key={`${exception.section}-${exception.chord}-${index}`} className="song-exception">
                      <strong>{exception.chord} <span>{exception.roman}</span></strong>
                      <small>{exception.section} · {exception.explanation}</small>
                    </div>
                  ))}
                </div>
              )}

              <div className="song-analysis-actions">
                <button
                  type="button"
                  className="action-btn"
                  onClick={() => {
                    const chords = activeSong.sections
                      .flatMap((section) => parseChordLine(section.chords))
                      .map((chord) => ({ rootPitch: chord.rootPitch, intervals: chord.intervals }));
                    if (chords.length > 0) void playProgression(chords, stepSeconds);
                  }}
                >
                  <Play className="h-3.5 w-3.5" /> Escuchar todo
                </button>
                <button type="button" className="action-btn" onClick={() => window.print()}>
                  <Printer className="h-3.5 w-3.5" /> Chart
                </button>
              </div>
            </>
          )}
        </aside>
      </div>

      <div className="song-print-chart">
        <div className="song-print-head">
          <p className="eyebrow">Chart de análisis</p>
          <h1>{activeSong.title}</h1>
          <p>{activeSong.artist || "Anónimo"} · {activeSong.bpm} BPM · {activeSong.timeSignature}{activeSong.capo > 0 ? ` · Capo ${activeSong.capo}` : ""}</p>
        </div>
        {analysis && (
          <div className="song-print-key">
            <strong>{analysis.key.label}</strong>
            <span>{analysis.summary}</span>
            {analysis.relativeKey && <span>Relativa: {analysis.relativeKey}</span>}
            {capoInfo && <span>{capoInfo}</span>}
          </div>
        )}
        <div className="song-print-sections">
          {activeSong.sections.map((section) => {
            const analysed = analysis?.sections.find((item) => item.id === section.id);
            return (
              <section key={section.id}>
                <h2>{section.name}</h2>
                <p className="mono song-print-chords">{section.chords}</p>
                {analysed && (
                  <p className="song-print-romans">
                    {analysed.chords.map((chord, index) => (
                      <span key={`${chord.roman}-${index}`} className={chord.diatonic ? "" : "non"}>
                        {chord.chord.symbol} <em>{chord.roman}</em>
                      </span>
                    ))}
                  </p>
                )}
                {(analysed?.progressionName || analysed?.cadence) && (
                  <p className="song-print-meta">
                    {[analysed.progressionName, analysed.cadence].filter(Boolean).join(" · ")}
                  </p>
                )}
              </section>
            );
          })}
        </div>
        {analysis?.exceptions.length ? (
          <div className="song-print-exceptions">
            <h2>Excepciones</h2>
            {analysis.exceptions.map((exception, index) => (
              <p key={`${exception.chord}-${index}`}>
                <strong>{exception.chord}</strong> ({exception.roman}) — {exception.explanation}
              </p>
            ))}
          </div>
        ) : null}
        {activeSong.notes && <p className="song-print-notes">{activeSong.notes}</p>}
      </div>
    </div>
  );
}
