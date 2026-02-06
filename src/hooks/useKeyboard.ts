import { useEffect, useCallback, useRef } from 'react';
import type { MidiEvent, Hand } from '../types';
import {
  KEYBOARD_LEFT_KEY,
  KEYBOARD_RIGHT_KEY,
  KEYBOARD_LEFT_NOTE,
  KEYBOARD_RIGHT_NOTE,
  KEYBOARD_VELOCITY
} from '../utils/constants';

/**
 * Hook for keyboard input to simulate MIDI events.
 * F key = left hand, J key = right hand
 */
export function useKeyboard(onNoteOn: (event: MidiEvent) => void): void {
  const onNoteOnRef = useRef(onNoteOn);
  
  // Keep callback ref up to date
  useEffect(() => {
    onNoteOnRef.current = onNoteOn;
  }, [onNoteOn]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if typing in an input field
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
      return;
    }
    
    // Ignore repeated keydown events (key held down)
    if (e.repeat) return;

    const key = e.key.toLowerCase();
    let hand: Hand | null = null;
    let note: number = 0;

    if (key === KEYBOARD_LEFT_KEY) {
      hand = 'left';
      note = KEYBOARD_LEFT_NOTE;
    } else if (key === KEYBOARD_RIGHT_KEY) {
      hand = 'right';
      note = KEYBOARD_RIGHT_NOTE;
    }

    if (hand) {
      const event: MidiEvent = {
        note,
        velocity: KEYBOARD_VELOCITY,
        timestamp: performance.now(),
        hand
      };
      onNoteOnRef.current(event);
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
