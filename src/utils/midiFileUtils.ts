import { Midi } from '@tonejs/midi';
import type { Subdivision } from '../types';
import { SPLIT_NOTE, BARS_MAX, BEATS_MIN, BEATS_MAX, SUBDIVISION_STEPS } from './constants';

/**
 * Result of parsing a MIDI file for rhythm import
 */
export interface MidiImportResult {
  leftHand: boolean[];
  rightHand: boolean[];
  bpm: number;
  bars: number;
  beatsPerBar: number;
  subdivision: Subdivision;
}

/**
 * Parses a MIDI file and extracts rhythm pattern data.
 * Notes are split into left/right hand based on SPLIT_NOTE (middle C).
 * Pattern is quantized to quarter notes and capped at BARS_MAX.
 * 
 * @param arrayBuffer - The MIDI file content as ArrayBuffer
 * @returns Parsed rhythm data including patterns and timing settings
 * @throws Error if the file is invalid or contains no usable notes
 */
export function parseMidiFile(arrayBuffer: ArrayBuffer): MidiImportResult {
  let midi: Midi;
  
  try {
    midi = new Midi(arrayBuffer);
  } catch {
    throw new Error('Failed to parse MIDI file. Please ensure it is a valid MIDI file.');
  }

  // Extract tempo (default to 120 if not specified)
  const bpm = Math.round(midi.header.tempos[0]?.bpm ?? 120);

  // Extract time signature (default to 4/4)
  const timeSig = midi.header.timeSignatures[0];
  let beatsPerBar = timeSig?.timeSignature[0] ?? 4;
  
  // Clamp beatsPerBar to valid range
  beatsPerBar = Math.max(BEATS_MIN, Math.min(BEATS_MAX, beatsPerBar));

  // Collect all notes from all tracks
  const allNotes = midi.tracks.flatMap(track => track.notes);

  if (allNotes.length === 0) {
    throw new Error('MIDI file contains no notes.');
  }

  // Use quarter notes for quantization
  const subdivision: Subdivision = 'quarter';
  const stepsPerBeat = SUBDIVISION_STEPS[subdivision];
  const secondsPerBeat = 60 / bpm;
  const secondsPerStep = secondsPerBeat / stepsPerBeat;

  // Determine duration and calculate bars needed (capped at BARS_MAX)
  const lastNoteTime = Math.max(...allNotes.map(n => n.time));
  const totalBeats = Math.ceil(lastNoteTime / secondsPerBeat);
  const barsNeeded = Math.max(1, Math.ceil(totalBeats / beatsPerBar));
  const bars = Math.min(barsNeeded, BARS_MAX);

  // Calculate total steps based on capped bars
  const totalSteps = bars * beatsPerBar * stepsPerBeat;
  const maxTime = totalSteps * secondsPerStep;

  // Initialize patterns
  const leftHand = new Array(totalSteps).fill(false);
  const rightHand = new Array(totalSteps).fill(false);

  // Quantize notes to grid (truncate notes beyond maxTime)
  for (const note of allNotes) {
    // Skip notes beyond the capped duration
    if (note.time >= maxTime) continue;

    const step = Math.round(note.time / secondsPerStep);
    if (step >= 0 && step < totalSteps) {
      if (note.midi >= SPLIT_NOTE) {
        rightHand[step] = true;
      } else {
        leftHand[step] = true;
      }
    }
  }

  // Validate - at least one note should be in the pattern
  if (!leftHand.some(Boolean) && !rightHand.some(Boolean)) {
    throw new Error('No notes could be mapped to the rhythm grid.');
  }

  return {
    leftHand,
    rightHand,
    bpm,
    bars,
    beatsPerBar,
    subdivision
  };
}
