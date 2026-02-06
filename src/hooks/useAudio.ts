import { useState, useEffect, useCallback, useRef } from 'react';
import * as Tone from 'tone';

export const useAudio = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [metronomeVolume, setMetronomeVolume] = useState(-12);
  const [feedbackVolume, setFeedbackVolume] = useState(-6);
  const [isMuted, setIsMuted] = useState(false);
  
  const metronomeSynth = useRef<Tone.MembraneSynth | null>(null);
  const feedbackSynth = useRef<Tone.PolySynth | null>(null);

  // Initialize synths once
  useEffect(() => {
    metronomeSynth.current = new Tone.MembraneSynth({
      octaves: 0,
      pitchDecay: 0.01,
    }).toDestination();
    
    feedbackSynth.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.1, release: 1 }
    }).toDestination();

    return () => {
      metronomeSynth.current?.dispose();
      feedbackSynth.current?.dispose();
    };
  }, []);

  // Update volumes and BPM
  useEffect(() => {
    Tone.getTransport().bpm.value = bpm;
  }, [bpm]);

  useEffect(() => {
    if (metronomeSynth.current) metronomeSynth.current.volume.value = metronomeVolume;
  }, [metronomeVolume]);

  useEffect(() => {
    if (feedbackSynth.current) feedbackSynth.current.volume.value = feedbackVolume;
  }, [feedbackVolume]);

  // Handle mute state by setting destination volume
  useEffect(() => {
    Tone.getDestination().mute = isMuted;
  }, [isMuted]);

  const toggleMute = useCallback((): void => {
    setIsMuted(prev => !prev);
  }, []);

  const toggleTransport = useCallback(async () => {
    if (Tone.getContext().state !== 'running') {
      await Tone.start();
    }

    if (Tone.getTransport().state === 'started') {
      Tone.getTransport().stop();
      setIsPlaying(false);
    } else {
      Tone.getTransport().start();
      setIsPlaying(true);
    }
  }, []);

  const playFeedback = useCallback((note: number, velocity: number) => {
    if (feedbackSynth.current) {
      const frequency = Tone.Frequency(note, "midi").toFrequency();
      feedbackSynth.current.triggerAttackRelease(frequency, "8n", undefined, velocity);
    }
  }, []);

  const scheduleMetronome = useCallback((bars: number, beatsPerBar: number) => {
    const transport = Tone.getTransport();
    transport.cancel();
    transport.timeSignature = beatsPerBar;
    
    // Schedule metronome clicks
    new Tone.Loop((time) => {
      metronomeSynth.current?.triggerAttackRelease("C2", "16n", time);
    }, "4n").start(0);

    transport.loop = true;
    transport.setLoopPoints(0, `${bars}:0:0`);
  }, []);

  return {
    isPlaying,
    toggleTransport,
    bpm,
    setBpm,
    playFeedback,
    scheduleMetronome,
    metronomeVolume,
    setMetronomeVolume,
    feedbackVolume,
    setFeedbackVolume,
    isMuted,
    toggleMute
  };
};
