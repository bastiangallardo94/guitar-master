import type { PolySynth, Synth } from "tone";
import { NOTES_SHARP } from "./music";

type ToneModule = typeof import("tone");

let toneModule: ToneModule | null = null;
let synth: PolySynth<Synth> | null = null;
let metronomeLoop: import("tone").Loop | null = null;
let metronomeClick: import("tone").Synth | null = null;
let rhythmLoop: import("tone").Loop | null = null;
let rhythmClick: import("tone").Synth | null = null;
let metronomeBeat = 0;
let droneSynth: PolySynth<Synth> | null = null;
let masterVolume = (() => {
  try {
    const stored = Number(localStorage.getItem("guitar-master:audio-volume"));
    return Number.isFinite(stored) && stored >= 0 && stored <= 1 ? stored : 0.7;
  } catch {
    return 0.7;
  }
})();

const OPEN_MIDI = [64, 59, 55, 50, 45, 40];

export function midiForPosition(string: number, fret: number): number {
  return OPEN_MIDI[string] + fret;
}

function midiToNote(midi: number): string {
  const rounded = Math.round(midi);
  const pitch = ((rounded % 12) + 12) % 12;
  const octave = Math.floor(rounded / 12) - 1;
  return `${NOTES_SHARP[pitch]}${octave}`;
}

async function getTone(): Promise<ToneModule> {
  if (!toneModule) {
    toneModule = await import("tone");
  }
  await toneModule.start();
  return toneModule;
}

async function getSynth(): Promise<{ Tone: ToneModule; synth: PolySynth<Synth> }> {
  const Tone = await getTone();
  if (!synth) {
    synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: { attack: 0.008, decay: 0.18, sustain: 0.28, release: 1.1 },
    }).toDestination();
    synth.volume.value = -30 + masterVolume * 30;
  }
  return { Tone, synth };
}

export async function setAudioVolume(value: number) {
  masterVolume = Math.min(1, Math.max(0, value));
  try {
    localStorage.setItem("guitar-master:audio-volume", String(masterVolume));
  } catch {
    /* ignore */
  }
  if (synth) synth.volume.value = -30 + masterVolume * 30;
  if (droneSynth) droneSynth.volume.value = -42 + masterVolume * 24;
}

export function getAudioVolume(): number {
  return masterVolume;
}

export async function playNoteAt(
  string: number,
  fret: number,
  duration = "8n",
): Promise<void> {
  try {
    const { Tone, synth: instrument } = await getSynth();
    instrument.triggerAttackRelease(
      midiToNote(midiForPosition(string, fret)),
      duration,
      Tone.now(),
    );
  } catch {
    /* Audio is a progressive enhancement. */
  }
}

export async function playPitch(
  pitch: number,
  octave = 4,
  duration = "8n",
): Promise<void> {
  try {
    const { Tone, synth: instrument } = await getSynth();
    instrument.triggerAttackRelease(
      midiToNote((octave + 1) * 12 + pitch),
      duration,
      Tone.now(),
    );
  } catch {
    /* ignore */
  }
}

export async function playInterval(
  rootPitch: number,
  semitones: number,
  options: { direction?: "up" | "down"; mode?: "melodic" | "harmonic" } = {},
): Promise<void> {
  try {
    const { Tone, synth: instrument } = await getSynth();
    const { direction = "up", mode = "melodic" } = options;
    const rootMidi = 60 + rootPitch;
    const targetMidi = direction === "up" ? rootMidi + semitones : rootMidi - semitones;
    const now = Tone.now();
    if (mode === "harmonic") {
      instrument.triggerAttackRelease(
        [midiToNote(rootMidi), midiToNote(targetMidi)],
        "2n",
        now,
      );
    } else {
      instrument.triggerAttackRelease(midiToNote(rootMidi), "8n", now);
      instrument.triggerAttackRelease(midiToNote(targetMidi), "4n", now + 0.48);
    }
  } catch {
    /* ignore */
  }
}

export async function playScale(
  rootPitch: number,
  intervals: number[],
  options: { descending?: boolean; stepSeconds?: number } = {},
): Promise<void> {
  try {
    const { Tone, synth: instrument } = await getSynth();
    const { descending = false, stepSeconds = 0.2 } = options;
    const list = descending ? [...intervals].reverse() : intervals;
    const now = Tone.now();
    list.forEach((interval, index) => {
      const midi = 60 + rootPitch + interval;
      instrument.triggerAttackRelease(
        midiToNote(midi),
        "8n",
        now + index * stepSeconds,
      );
    });
  } catch {
    /* ignore */
  }
}

export async function playChord(
  rootPitch: number,
  intervals: number[],
): Promise<void> {
  try {
    const { Tone, synth: instrument } = await getSynth();
    const notes = intervals.map((interval) => midiToNote(60 + rootPitch + interval));
    instrument.triggerAttackRelease(notes, "2n", Tone.now());
  } catch {
    /* ignore */
  }
}

export interface ProgressionChord {
  rootPitch: number;
  intervals: number[];
}

export async function playProgression(
  chords: ProgressionChord[],
  stepSeconds = 1.35,
): Promise<void> {
  try {
    const { Tone, synth: instrument } = await getSynth();
    const now = Tone.now() + 0.05;
    chords.forEach((chord, index) => {
      const notes = chord.intervals.map((interval) =>
        midiToNote(60 + chord.rootPitch + interval),
      );
      const bass = midiToNote(48 + chord.rootPitch);
      instrument.triggerAttackRelease(bass, stepSeconds * 0.9, now + index * stepSeconds);
      instrument.triggerAttackRelease(notes, stepSeconds * 0.85, now + index * stepSeconds + 0.04);
    });
  } catch {
    /* ignore */
  }
}

export async function playTabNote(
  string: number,
  fret: number,
): Promise<void> {
  await playNoteAt(string, fret, "8n");
}

export async function playTabSequence(
  notes: { string: number; fret: number }[],
  stepSeconds = 0.32,
): Promise<void> {
  if (notes.length === 0) return;
  try {
    const { Tone, synth: instrument } = await getSynth();
    const now = Tone.now() + 0.05;
    notes.forEach((note, index) => {
      instrument.triggerAttackRelease(
        midiToNote(midiForPosition(note.string, note.fret)),
        "8n",
        now + index * stepSeconds,
      );
    });
  } catch {
    /* ignore */
  }
}

/* ------------------------------------------------------------------ */
/* Metronome                                                          */
/* ------------------------------------------------------------------ */

export async function startMetronome(options: {
  bpm: number;
  beats: number;
  onBeat: (beat: number) => void;
}): Promise<void> {
  const Tone = await getTone();
  await stopMetronome();
  await stopRhythmTrainer();

  if (!metronomeClick) {
    metronomeClick = new Tone.Synth({
      oscillator: { type: "square" },
      envelope: { attack: 0.001, decay: 0.03, sustain: 0, release: 0.02 },
    }).toDestination();
    metronomeClick.volume.value = -14;
  }

  metronomeBeat = 0;
  const transport = Tone.getTransport();
  transport.bpm.value = options.bpm;

  metronomeLoop = new Tone.Loop((time) => {
    const beat = metronomeBeat;
    metronomeClick?.triggerAttackRelease(beat === 0 ? "C6" : "C5", "32n", time);
    Tone.getDraw().schedule(() => options.onBeat(beat), time);
    metronomeBeat = (metronomeBeat + 1) % options.beats;
  }, "4n");

  metronomeLoop.start(0);
  transport.start();
}

export function setMetronomeBpm(bpm: number): void {
  if (toneModule) {
    toneModule.getTransport().bpm.value = bpm;
  }
}

export async function stopMetronome(): Promise<void> {
  if (!toneModule) return;
  const transport = toneModule.getTransport();
  transport.stop();
  transport.cancel();
  if (metronomeLoop) {
    metronomeLoop.dispose();
    metronomeLoop = null;
  }
  metronomeBeat = 0;
}

/* ------------------------------------------------------------------ */
/* Rhythm trainer                                                     */
/* ------------------------------------------------------------------ */

export async function startRhythmTrainer(options: {
  bpm: number;
  pattern: number[];
  onStep: (step: number) => void;
}): Promise<void> {
  const Tone = await getTone();
  await stopMetronome();
  await stopRhythmTrainer();

  if (!rhythmClick) {
    rhythmClick = new Tone.Synth({
      oscillator: { type: "triangle" },
      envelope: { attack: 0.001, decay: 0.04, sustain: 0, release: 0.03 },
    }).toDestination();
    rhythmClick.volume.value = -16;
  }

  let step = 0;
  const transport = Tone.getTransport();
  transport.bpm.value = options.bpm;

  rhythmLoop = new Tone.Loop((time) => {
    const current = step % 16;
    if (options.pattern.includes(current)) {
      const accent = current % 4 === 0;
      rhythmClick?.triggerAttackRelease(accent ? "C6" : "C5", "32n", time);
    }
    Tone.getDraw().schedule(() => options.onStep(current), time);
    step += 1;
  }, "16n");

  rhythmLoop.start(0);
  transport.start();
}

export async function stopRhythmTrainer(): Promise<void> {
  if (!toneModule) return;
  if (rhythmLoop) {
    rhythmLoop.dispose();
    rhythmLoop = null;
  }
  toneModule.getTransport().stop();
  toneModule.getTransport().cancel();
}

/* ------------------------------------------------------------------ */
/* Drone                                                              */
/* ------------------------------------------------------------------ */

export async function startDrone(
  rootPitch: number,
  options: { octave?: number; withFifth?: boolean } = {},
): Promise<void> {
  try {
    const Tone = await getTone();
    await stopDrone();
    const { octave = 3, withFifth = false } = options;

    droneSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "sawtooth" },
      envelope: { attack: 1.4, decay: 0.4, sustain: 0.85, release: 2.2 },
    }).toDestination();
    droneSynth.volume.value = -42 + masterVolume * 24;

    const notes = [midiToNote((octave + 1) * 12 + rootPitch)];
    if (withFifth) {
      notes.push(midiToNote((octave + 1) * 12 + rootPitch + 7));
    }
    droneSynth.triggerAttack(notes, Tone.now());
  } catch {
    /* ignore */
  }
}

export async function stopDrone(): Promise<void> {
  if (!droneSynth) return;
  try {
    droneSynth.releaseAll();
    const old = droneSynth;
    droneSynth = null;
    window.setTimeout(() => old.dispose(), 2600);
  } catch {
    droneSynth = null;
  }
}

export async function stopAllAudio(): Promise<void> {
  await stopMetronome();
  await stopRhythmTrainer();
  await stopDrone();
}
