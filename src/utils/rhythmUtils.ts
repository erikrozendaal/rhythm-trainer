import type { RhythmState, AccuracyResult, Subdivision } from '../types';
import { DEFAULT_BARS, DEFAULT_BEATS_PER_BAR, DEFAULT_SUBDIVISION } from './constants';

/**
 * Encodes rhythm state to a base64 string for URL sharing.
 * @param state - The complete rhythm state to encode
 * @returns Base64 encoded string
 */
export const encodeRhythm = (state: RhythmState): string => {
  const lh = state.leftHand.map(b => b ? '1' : '0').join('');
  const rh = state.rightHand.map(b => b ? '1' : '0').join('');
  const data = JSON.stringify({ 
    lh, 
    rh, 
    bpm: state.bpm, 
    bars: state.bars, 
    beats: state.beatsPerBar,
    subdiv: state.subdivision
  });
  return btoa(data);
};

/**
 * Decodes a base64 rhythm string back to state.
 * @param hash - Base64 encoded rhythm string
 * @returns Decoded rhythm state or null if invalid
 */
export const decodeRhythm = (hash: string): RhythmState | null => {
  try {
    const data = JSON.parse(atob(hash));
    return {
      leftHand: data.lh.split('').map((c: string) => c === '1'),
      rightHand: data.rh.split('').map((c: string) => c === '1'),
      bpm: data.bpm,
      bars: data.bars || DEFAULT_BARS,
      beatsPerBar: data.beats || DEFAULT_BEATS_PER_BAR,
      subdivision: (data.subdiv as Subdivision) || DEFAULT_SUBDIVISION
    };
  } catch {
    return null;
  }
};

/**
 * Calculates the time position of a given step in seconds.
 * Each step corresponds to one beat.
 * @param step - Step index (0-based)
 * @param bpm - Beats per minute
 * @returns Time in seconds when the step occurs
 */
export const getStepTime = (step: number, bpm: number): number => {
  const secondsPerStep = 60 / bpm;
  return step * secondsPerStep;
};

/**
 * Calculates the accuracy of a hit relative to the expected timing.
 * Determines the closest step and the offset in milliseconds.
 * 
 * @param currentTime - The current transport time in seconds
 * @param loopDuration - Total duration of one loop in seconds
 * @param stepDuration - Duration of one step in seconds
 * @param totalSteps - Total number of steps in the pattern
 * @returns Object containing closest step index and offset in milliseconds
 */
export const calculateAccuracy = (
  currentTime: number,
  loopDuration: number,
  stepDuration: number,
  totalSteps: number
): AccuracyResult => {
  const loopTime = currentTime % loopDuration;
  const closestStep = Math.round(loopTime / stepDuration) % totalSteps;
  const expectedTime = closestStep * stepDuration;
  
  let offset = loopTime - expectedTime;
  
  // Handle wrap-around at loop boundaries
  if (offset > loopDuration / 2) offset -= loopDuration;
  if (offset < -loopDuration / 2) offset += loopDuration;
  
  return { 
    closestStep, 
    offsetMs: offset * 1000 
  };
};
