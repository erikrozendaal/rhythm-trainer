import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { Hand, RhythmState } from '../types';
import { 
  RANDOM_DENSITY, 
  DEFAULT_BARS, 
  DEFAULT_BEATS_PER_BAR 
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
  
  // Derived values
  totalSteps: number;
  
  // Setters
  setBars: (bars: number) => void;
  setBeatsPerBar: (beats: number) => void;
  
  // Actions
  toggleStep: (hand: Hand, step: number) => void;
  randomizeRhythm: (hand: Hand) => void;
  clearRhythm: (hand: Hand) => void;
  
  // For URL sync
  getState: () => Pick<RhythmState, 'leftHand' | 'rightHand' | 'bars' | 'beatsPerBar'>;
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
  
  // Refs to read current values synchronously without nesting state callbacks
  const barsRef = useRef(bars);
  const beatsPerBarRef = useRef(beatsPerBar);
  
  // Keep refs in sync with state
  useEffect(() => { barsRef.current = bars; }, [bars]);
  useEffect(() => { beatsPerBarRef.current = beatsPerBar; }, [beatsPerBar]);
  
  const totalSteps = useMemo(() => bars * beatsPerBar, [bars, beatsPerBar]);
  
  // Calculate initial pattern size
  const initialBars = initialState?.bars ?? DEFAULT_BARS;
  const initialBeats = initialState?.beatsPerBar ?? DEFAULT_BEATS_PER_BAR;
  const initialTotalSteps = initialBars * initialBeats;
  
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
    
    // Resize patterns using ref to get current beatsPerBar
    const newTotalSteps = newBars * beatsPerBarRef.current;
    setLeftHand(prev => resizePattern(prev, newTotalSteps));
    setRightHand(prev => resizePattern(prev, newTotalSteps));
  }, []);

  /**
   * Sets beats per bar and resizes patterns accordingly.
   */
  const setBeatsPerBar = useCallback((newBeats: number): void => {
    if (newBeats === beatsPerBarRef.current) return;
    
    setBeatsPerBarState(newBeats);
    
    // Resize patterns using ref to get current bars
    const newTotalSteps = barsRef.current * newBeats;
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

  const getState = useCallback(() => ({
    leftHand,
    rightHand,
    bars,
    beatsPerBar
  }), [leftHand, rightHand, bars, beatsPerBar]);

  return {
    leftHand,
    rightHand,
    bars,
    beatsPerBar,
    totalSteps,
    setBars,
    setBeatsPerBar,
    toggleStep,
    randomizeRhythm,
    clearRhythm,
    getState
  };
};
