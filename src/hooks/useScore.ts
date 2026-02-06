import { useState, useCallback } from 'react';
import type { ScoreMetrics } from '../types';

interface UseScoreReturn {
  score: ScoreMetrics;
  recordHit: (accuracy: number) => void;
  recordMiss: () => void;
  resetScore: () => void;
}

const INITIAL_SCORE: ScoreMetrics = {
  hits: 0,
  total: 0,
  accuracy: 0
};

/**
 * Hook for managing practice session scoring.
 * Tracks hits, misses, and running accuracy percentage.
 */
export const useScore = (): UseScoreReturn => {
  const [score, setScore] = useState<ScoreMetrics>(INITIAL_SCORE);

  /**
   * Records a successful hit with the given accuracy.
   * Updates running average accuracy.
   */
  const recordHit = useCallback((accuracy: number): void => {
    setScore(prev => {
      const newHits = prev.hits + 1;
      const newTotal = prev.total + 1;
      // Calculate weighted running average
      const newAccuracy = (prev.accuracy * prev.total + accuracy) / newTotal;
      return {
        hits: newHits,
        total: newTotal,
        accuracy: newAccuracy
      };
    });
  }, []);

  /**
   * Records a miss (extra note or outside hit window).
   * Only increments total, not hits.
   */
  const recordMiss = useCallback((): void => {
    setScore(prev => ({
      ...prev,
      total: prev.total + 1
    }));
  }, []);

  /**
   * Resets all scoring metrics to initial state.
   */
  const resetScore = useCallback((): void => {
    setScore(INITIAL_SCORE);
  }, []);

  return {
    score,
    recordHit,
    recordMiss,
    resetScore
  };
};
