// User hit tracking
export const MAX_USER_HITS_SHOWN = 20;

// Timing tolerance for accuracy scoring (in milliseconds)
export const HIT_WINDOW_MS = 150;

// Visualizer dimensions and positioning
export const PIXELS_PER_SECOND = 200;
export const PLAYHEAD_X = 100;
export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 256;

// Hit display duration (in seconds)
export const HIT_DISPLAY_DURATION_S = 1.5;

// MIDI keyboard split point (Middle C = 60)
export const SPLIT_NOTE = 60;

// Rhythm randomization density (probability of step being active)
export const RANDOM_DENSITY = 0.75;

// Accuracy thresholds for visual feedback
export const ACCURACY_GOOD = 0.8;
export const ACCURACY_OK = 0.5;

// Default rhythm configuration
export const DEFAULT_BPM = 120;
export const DEFAULT_BARS = 1;
export const DEFAULT_BEATS_PER_BAR = 4;

// Audio defaults (in dB)
export const DEFAULT_METRONOME_VOLUME = -12;
export const DEFAULT_FEEDBACK_VOLUME = -6;

// Slider ranges
export const BPM_MIN = 40;
export const BPM_MAX = 240;
export const BARS_MIN = 1;
export const BARS_MAX = 8;
export const BEATS_MIN = 2;
export const BEATS_MAX = 7;
export const VOLUME_MIN = -40;
export const VOLUME_MAX = 0;

// Training mode
export const DEFAULT_TRAINING_MODE = 'both' as const;

// Count-in configuration
export const DEFAULT_COUNT_IN_BARS = 2;
export const COUNT_IN_BARS_MIN = 0;
export const COUNT_IN_BARS_MAX = 4;

// Keyboard input
export const KEYBOARD_LEFT_KEY = 'f';
export const KEYBOARD_RIGHT_KEY = 'j';
export const KEYBOARD_LEFT_NOTE = 48; // C3 (left hand range)
export const KEYBOARD_RIGHT_NOTE = 72; // C5 (right hand range)
export const KEYBOARD_VELOCITY = 100;

// Subdivision configuration
import type { Subdivision } from '../types';

export const DEFAULT_SUBDIVISION: Subdivision = 'quarter';

/** Steps per beat for each subdivision type */
export const SUBDIVISION_STEPS: Record<Subdivision, number> = {
  quarter: 1,
  eighth: 2,
  sixteenth: 4,
  triplet: 3,
  swing: 2  // Same as eighth, but with swing timing
};

/** Display labels for subdivision selector */
export const SUBDIVISION_LABELS: Record<Subdivision, string> = {
  quarter: 'Quarter Notes',
  eighth: 'Eighth Notes',
  sixteenth: 'Sixteenth Notes',
  triplet: 'Triplets',
  swing: 'Swing Eighths'
};

/** Swing ratio - first note gets this fraction of the beat pair */
export const SWING_RATIO = 0.67;

// Visualizer colors
export const COLORS = {
  // Track colors
  rightHand: '#3b82f6',      // Blue
  leftHand: '#10b981',       // Emerald
  
  // Accuracy feedback colors (RGB for alpha blending)
  accuracyGood: '74, 222, 128',    // Green
  accuracyOk: '250, 204, 21',      // Yellow
  accuracyBad: '248, 113, 113',    // Red
  
  // Canvas background
  canvasBackground: '#0f172a',
  
  // Grid lines
  gridLine: '#334155',
  
  // Playhead
  playhead: '#ffffff',
} as const;
