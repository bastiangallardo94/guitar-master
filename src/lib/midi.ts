export interface MidiSession {
  stop: () => void;
  inputNames: string[];
}

type MidiEventLike = { data: Uint8Array | null };

interface MidiInputLike {
  name?: string;
  onmidimessage: ((event: MidiEventLike) => void) | null;
}

export async function connectMidi(
  onNoteOn: (midiNote: number) => void,
): Promise<MidiSession | null> {
  const nav = navigator as Navigator & {
    requestMIDIAccess?: () => Promise<{ inputs: Map<string, MidiInputLike> }>;
  };
  if (!nav.requestMIDIAccess) return null;

  const access = await nav.requestMIDIAccess();
  const inputs = Array.from(access.inputs.values()) as unknown as MidiInputLike[];
  if (inputs.length === 0) return null;

  const handler = (event: MidiEventLike) => {
    if (!event.data) return;
    const [status, note, velocity] = event.data;
    const isNoteOn = (status & 0xf0) === 0x90 && velocity > 0;
    if (isNoteOn) onNoteOn(note);
  };

  inputs.forEach((input) => {
    input.onmidimessage = handler;
  });

  return {
    inputNames: inputs.map((input) => input.name ?? "MIDI"),
    stop: () => {
      inputs.forEach((input) => {
        input.onmidimessage = null;
      });
    },
  };
}
