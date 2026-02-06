/** Hand identifier for left/right keyboard split */
export type Hand = 'left' | 'right';

/** Training mode for practicing specific hands */
export type TrainingMode = 'left' | 'right' | 'both';

/** Subdivision type for rhythm grid resolution */
export type Subdivision = 'quarter' | 'eighth' | 'sixteenth' | 'triplet' | 'swing';

/** A single step in the sequencer pattern */
export interface Step {
  active: boolean;
  hit?: boolean;
  offset?: number; // ms offset from expected time
}

/** Complete rhythm configuration for sharing/persistence */
export interface RhythmState {
  leftHand: boolean[];
  rightHand: boolean[];
  bpm: number;
  bars: number;
  beatsPerBar: number;
  subdivision: Subdivision;
}

/** Rhythm timing configuration (without patterns) */
export interface RhythmConfig {
  bars: number;
  beatsPerBar: number;
  bpm: number;
}

/** Scoring metrics tracked during practice */
export interface ScoreMetrics {
  hits: number;
  total: number;
  accuracy: number;
}

/** Result of accuracy calculation for a hit */
export interface AccuracyResult {
  closestStep: number;
  offsetMs: number;
}

/** A recorded user hit for visualization */
export interface UserHit {
  timestamp: number;
  hand: Hand;
  note: number;
  offset: number;
  accuracy: number;
}

/** MIDI note event from controller */
export interface MidiEvent {
  note: number;
  velocity: number;
  timestamp: number;
  hand: Hand;
}
