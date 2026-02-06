import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { Hand, RhythmState, Subdivision } from '../types';
import { 
  RANDOM_DENSITY, 
  DEFAULT_BARS, 
  DEFAULT_BEATS_PER_BAR,
  DEFAULT_SUBDIVISION,
  SUBDIVISION_STEPS
} from '../utils/constants';

interface UseRhythmStateOptions {
  initialState?: Partial<RhythmState>;
}

interface UseRhythmStateReturn {
  // Pattern state
  leftHand: boolean[];
  rightHand: boolean[];
  bars: number;
  beatsPerBar: number;
  subdivision: Subdivision;
  
  // Derived values
  totalSteps: number;
  stepsPerBeat: number;
  
  // Setters
  setBars: (bars: number) => void;
  setBeatsPerBar: (beats: number) => void;
  setSubdivision: (subdivision: Subdivision) => void;
  
  // Actions
  toggleStep: (hand: Hand, step: number) => void;
  randomizeRhythm: (hand: Hand) => void;
  clearRhythm: (hand: Hand) => void;
  importPattern: (data: {
    leftHand: boolean[];
    rightHand: boolean[];
    bars: number;
    beatsPerBar: number;
    subdivision: Subdivision;
  }) => void;
  
  // For URL sync
  getState: () => Pick<RhythmState, 'leftHand' | 'rightHand' | 'bars' | 'beatsPerBar' | 'subdivision'>;
}

/**
 * Resizes a pattern array to the new length, preserving existing values.
 */
const resizePattern = (pattern: boolean[], newLength: number): boolean[] => {
  if (pattern.length === newLength) return pattern;
  const next = new Array(newLength).fill(false);
  pattern.forEach((val, i) => { if (i < newLength) next[i] = val; });
  return next;
};

/**
 * Hook for managing rhythm pattern state.
 * Handles pattern arrays, configuration, and pattern manipulation actions.
 */
export const useRhythmState = (options: UseRhythmStateOptions = {}): UseRhythmStateReturn => {
  const { initialState } = options;
  
  const [bars, setBarsState] = useState(initialState?.bars ?? DEFAULT_BARS);
  const [beatsPerBar, setBeatsPerBarState] = useState(initialState?.beatsPerBar ?? DEFAULT_BEATS_PER_BAR);
  const [subdivision, setSubdivisionState] = useState<Subdivision>(initialState?.subdivision ?? DEFAULT_SUBDIVISION);
  
  // Refs to read current values synchronously without nesting state callbacks
  const barsRef = useRef(bars);
  const beatsPerBarRef = useRef(beatsPerBar);
  const subdivisionRef = useRef(subdivision);
  
  // Keep refs in sync with state
  useEffect(() => { barsRef.current = bars; }, [bars]);
  useEffect(() => { beatsPerBarRef.current = beatsPerBar; }, [beatsPerBar]);
  useEffect(() => { subdivisionRef.current = subdivision; }, [subdivision]);
  
  const stepsPerBeat = useMemo(() => SUBDIVISION_STEPS[subdivision], [subdivision]);
  const totalSteps = useMemo(() => bars * beatsPerBar * stepsPerBeat, [bars, beatsPerBar, stepsPerBeat]);
  
  // Calculate initial pattern size
  const initialBars = initialState?.bars ?? DEFAULT_BARS;
  const initialBeats = initialState?.beatsPerBar ?? DEFAULT_BEATS_PER_BAR;
  const initialSubdiv = initialState?.subdivision ?? DEFAULT_SUBDIVISION;
  const initialStepsPerBeat = SUBDIVISION_STEPS[initialSubdiv];
  const initialTotalSteps = initialBars * initialBeats * initialStepsPerBeat;
  
  const [leftHand, setLeftHand] = useState<boolean[]>(
    initialState?.leftHand ?? new Array(initialTotalSteps).fill(false)
  );
  const [rightHand, setRightHand] = useState<boolean[]>(
    initialState?.rightHand ?? new Array(initialTotalSteps).fill(false)
  );

  /**
   * Sets bars and resizes patterns accordingly.
   */
  const setBars = useCallback((newBars: number): void => {
    if (newBars === barsRef.current) return;
    
    setBarsState(newBars);
    
    // Resize patterns using refs to get current values
    const currentStepsPerBeat = SUBDIVISION_STEPS[subdivisionRef.current];
    const newTotalSteps = newBars * beatsPerBarRef.current * currentStepsPerBeat;
    setLeftHand(prev => resizePattern(prev, newTotalSteps));
    setRightHand(prev => resizePattern(prev, newTotalSteps));
  }, []);

  /**
   * Sets beats per bar and resizes patterns accordingly.
   */
  const setBeatsPerBar = useCallback((newBeats: number): void => {
    if (newBeats === beatsPerBarRef.current) return;
    
    setBeatsPerBarState(newBeats);
    
    // Resize patterns using refs to get current values
    const currentStepsPerBeat = SUBDIVISION_STEPS[subdivisionRef.current];
    const newTotalSteps = barsRef.current * newBeats * currentStepsPerBeat;
    setLeftHand(prev => resizePattern(prev, newTotalSteps));
    setRightHand(prev => resizePattern(prev, newTotalSteps));
  }, []);

  /**
   * Sets subdivision and resizes patterns accordingly.
   */
  const setSubdivision = useCallback((newSubdiv: Subdivision): void => {
    if (newSubdiv === subdivisionRef.current) return;
    
    setSubdivisionState(newSubdiv);
    
    // Resize patterns using refs to get current values
    const newStepsPerBeat = SUBDIVISION_STEPS[newSubdiv];
    const newTotalSteps = barsRef.current * beatsPerBarRef.current * newStepsPerBeat;
    setLeftHand(prev => resizePattern(prev, newTotalSteps));
    setRightHand(prev => resizePattern(prev, newTotalSteps));
  }, []);

  const toggleStep = useCallback((hand: Hand, step: number): void => {
    const setter = hand === 'left' ? setLeftHand : setRightHand;
    setter(prev => {
      const next = [...prev];
      next[step] = !next[step];
      return next;
    });
  }, []);

  const randomizeRhythm = useCallback((hand: Hand): void => {
    const setter = hand === 'left' ? setLeftHand : setRightHand;
    setter(prev => prev.map(() => Math.random() > RANDOM_DENSITY));
  }, []);

  const clearRhythm = useCallback((hand: Hand): void => {
    const setter = hand === 'left' ? setLeftHand : setRightHand;
    setter(prev => prev.map(() => false));
  }, []);

  /**
   * Imports a complete pattern, replacing all current settings.
   * Used for MIDI file import.
   */
  const importPattern = useCallback((data: {
    leftHand: boolean[];
    rightHand: boolean[];
    bars: number;
    beatsPerBar: number;
    subdivision: Subdivision;
  }): void => {
    setBarsState(data.bars);
    setBeatsPerBarState(data.beatsPerBar);
    setSubdivisionState(data.subdivision);
    setLeftHand(data.leftHand);
    setRightHand(data.rightHand);
    
    // Update refs immediately for consistency
    barsRef.current = data.bars;
    beatsPerBarRef.current = data.beatsPerBar;
    subdivisionRef.current = data.subdivision;
  }, []);

  const getState = useCallback(() => ({
    leftHand,
    rightHand,
    bars,
    beatsPerBar,
    subdivision
  }), [leftHand, rightHand, bars, beatsPerBar, subdivision]);

  return {
    leftHand,
    rightHand,
    bars,
    beatsPerBar,
    subdivision,
    totalSteps,
    stepsPerBeat,
    setBars,
    setBeatsPerBar,
    setSubdivision,
    toggleStep,
    randomizeRhythm,
    clearRhythm,
    importPattern,
    getState
  };
};
