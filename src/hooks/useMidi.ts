import { useEffect, useState, useCallback, useRef } from 'react';
import { WebMidi, Input } from 'webmidi';
import type { MidiEvent } from '../types';
import { SPLIT_NOTE } from '../utils/constants';

// Re-export MidiEvent for backwards compatibility
export type { MidiEvent } from '../types';

interface UseMidiReturn {
  inputs: Input[];
  selectedInput: Input | null;
  setSelectedInput: (input: Input | null) => void;
  isEnabled: boolean;
}

/**
 * Hook for managing WebMidi device connections and note events.
 * Automatically selects the first available MIDI input.
 * 
 * @param onNoteOn - Callback fired when a note is pressed
 */
export const useMidi = (onNoteOn: (event: MidiEvent) => void): UseMidiReturn => {
  const [inputs, setInputs] = useState<Input[]>([]);
  const [selectedInput, setSelectedInput] = useState<Input | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);

  // Use a ref for the callback to prevent listener flapping during rapid state changes
  const onNoteOnRef = useRef(onNoteOn);
  useEffect(() => {
    onNoteOnRef.current = onNoteOn;
  }, [onNoteOn]);

  useEffect(() => {
    WebMidi.enable()
      .then(() => {
        setIsEnabled(true);
        setInputs(WebMidi.inputs);

        if (WebMidi.inputs.length > 0) {
          setSelectedInput(WebMidi.inputs[0]);
        }

        const onConnected = (): void => setInputs([...WebMidi.inputs]);
        WebMidi.addListener('connected', onConnected);
        WebMidi.addListener('disconnected', onConnected);

        return () => {
          WebMidi.removeListener('connected', onConnected);
          WebMidi.removeListener('disconnected', onConnected);
        };
      })
      .catch(err => console.error('WebMidi could not be enabled.', err));
  }, []);

  const handleNoteOn = useCallback((e: Parameters<Parameters<Input['addListener']>[1]>[0]): void => {
    if (!('note' in e)) return;
    
    const note = e.note.number;
    const velocity = e.note.attack; // WebMidi uses note.attack for velocity on note-on
    const timestamp = performance.now();
    const hand = note >= SPLIT_NOTE ? 'right' : 'left';

    onNoteOnRef.current({ note, velocity, timestamp, hand });
  }, []);

  useEffect(() => {
    if (selectedInput) {
      selectedInput.addListener('noteon', handleNoteOn);
      return () => {
        selectedInput.removeListener('noteon', handleNoteOn);
      };
    }
  }, [selectedInput, handleNoteOn]);

  return { inputs, selectedInput, setSelectedInput, isEnabled };
};
