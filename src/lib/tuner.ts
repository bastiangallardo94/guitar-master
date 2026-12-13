import { NOTES_SHARP } from "./music";

export interface PitchReading {
  frequency: number;
  note: string;
  octave: number;
  cents: number;
  midi: number;
  targetString: number | null;
  targetNote: string;
}

export const GUITAR_STRINGS = [
  { string: 5, label: "6ª E", note: "E", midi: 40, frequency: 82.41 },
  { string: 4, label: "5ª A", note: "A", midi: 45, frequency: 110.0 },
  { string: 3, label: "4ª D", note: "D", midi: 50, frequency: 146.83 },
  { string: 2, label: "3ª G", note: "G", midi: 55, frequency: 196.0 },
  { string: 1, label: "2ª B", note: "B", midi: 59, frequency: 246.94 },
  { string: 0, label: "1ª e", note: "E", midi: 64, frequency: 329.63 },
] as const;

function autoCorrelate(buffer: Float32Array, sampleRate: number): number {
  const size = buffer.length;
  let rms = 0;
  for (let i = 0; i < size; i += 1) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.008) return -1;

  let start = 0;
  let end = size - 1;
  const threshold = 0.2;
  for (let i = 0; i < size / 2; i += 1) {
    if (Math.abs(buffer[i]) < threshold) {
      start = i;
      break;
    }
  }
  for (let i = 1; i < size / 2; i += 1) {
    if (Math.abs(buffer[size - i]) < threshold) {
      end = size - i;
      break;
    }
  }

  const trimmed = buffer.slice(start, end);
  const length = trimmed.length;
  if (length < 32) return -1;

  const correlations = new Float32Array(length);
  for (let offset = 0; offset < length; offset += 1) {
    let sum = 0;
    for (let i = 0; i < length - offset; i += 1) {
      sum += trimmed[i] * trimmed[i + offset];
    }
    correlations[offset] = sum;
  }

  let offset = 0;
  while (offset < length - 1 && correlations[offset] > correlations[offset + 1]) {
    offset += 1;
  }

  let maxValue = -1;
  let maxPosition = -1;
  for (let i = offset; i < length; i += 1) {
    if (correlations[i] > maxValue) {
      maxValue = correlations[i];
      maxPosition = i;
    }
  }
  if (maxPosition <= 0) return -1;

  let period = maxPosition;
  if (period > 0 && period < length - 1) {
    const x1 = correlations[period - 1];
    const x2 = correlations[period];
    const x3 = correlations[period + 1];
    const a = (x1 + x3 - 2 * x2) / 2;
    const b = (x3 - x1) / 2;
    if (a !== 0) period -= b / (2 * a);
  }

  const frequency = sampleRate / period;
  return frequency > 40 && frequency < 1400 ? frequency : -1;
}

export function analyseFrequency(
  frequency: number,
  preferredString: number | null = null,
): PitchReading | null {
  if (!frequency || frequency <= 0) return null;
  const midiFloat = 69 + 12 * Math.log2(frequency / 440);
  const midi = Math.round(midiFloat);
  const cents = Math.round((midiFloat - midi) * 100);
  const pitch = ((midi % 12) + 12) % 12;
  const octave = Math.floor(midi / 12) - 1;

  const inRange = GUITAR_STRINGS.filter(
    (item) => Math.abs(69 + 12 * Math.log2(frequency / 440) - item.midi) < 8,
  );
  const nearest =
    preferredString !== null
      ? GUITAR_STRINGS.find((item) => item.string === preferredString) ?? null
      : (inRange[0] ?? null);

  return {
    frequency,
    note: NOTES_SHARP[pitch],
    octave,
    cents,
    midi,
    targetString: nearest?.string ?? null,
    targetNote: nearest?.label ?? "—",
  };
}

export class TunerEngine {
  private context: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: number | null = null;
  private buffer: Float32Array<ArrayBuffer> | null = null;
  private preferredString: number | null = null;

  setPreferredString(string: number | null) {
    this.preferredString = string;
  }

  async start(onReading: (reading: PitchReading | null) => void): Promise<void> {
    this.stop();
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });
    this.context = new AudioContext();
    const source = this.context.createMediaStreamSource(this.stream);
    this.analyser = this.context.createAnalyser();
    this.analyser.fftSize = 2048;
    this.analyser.smoothingTimeConstant = 0.2;
    source.connect(this.analyser);
    this.buffer = new Float32Array(this.analyser.fftSize);

    this.timer = window.setInterval(() => {
      if (!this.analyser || !this.buffer || !this.context) return;
      this.analyser.getFloatTimeDomainData(this.buffer);
      const frequency = autoCorrelate(this.buffer, this.context.sampleRate);
      onReading(analyseFrequency(frequency, this.preferredString));
    }, 100);
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    if (this.context) {
      void this.context.close();
      this.context = null;
    }
    this.analyser = null;
    this.buffer = null;
  }
}
