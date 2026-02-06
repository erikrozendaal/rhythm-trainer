import { useEffect, useCallback } from 'react';
import type { RhythmState } from '../types';
import { encodeRhythm, decodeRhythm } from '../utils/rhythmUtils';

interface UseUrlSyncOptions {
  onLoad?: (state: RhythmState) => void;
}

interface UseUrlSyncReturn {
  /** Encodes current state to URL and copies to clipboard */
  shareUrl: (state: RhythmState) => void;
  /** Reads and decodes initial state from URL hash */
  getInitialState: () => RhythmState | null;
}

/**
 * Hook for syncing rhythm state with URL hash.
 * Enables sharing exercises via URL and loading from shared links.
 */
export const useUrlSync = (options: UseUrlSyncOptions = {}): UseUrlSyncReturn => {
  const { onLoad } = options;

  // Load from URL on mount
  useEffect(() => {
    if (window.location.hash && onLoad) {
      const saved = decodeRhythm(window.location.hash.slice(1));
      if (saved) {
        onLoad(saved);
      }
    }
  }, [onLoad]);

  /**
   * Encodes rhythm state to URL hash and copies full URL to clipboard.
   */
  const shareUrl = useCallback((state: RhythmState): void => {
    const hash = encodeRhythm(state);
    window.location.hash = hash;
    navigator.clipboard.writeText(window.location.href);
  }, []);

  /**
   * Attempts to decode rhythm state from current URL hash.
   * Returns null if no hash present or decoding fails.
   */
  const getInitialState = useCallback((): RhythmState | null => {
    if (!window.location.hash) return null;
    return decodeRhythm(window.location.hash.slice(1));
  }, []);

  return {
    shareUrl,
    getInitialState
  };
};
