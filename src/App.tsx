import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import * as Tone from 'tone';

// Hooks
import { useMidi } from './hooks/useMidi';
import { useKeyboard } from './hooks/useKeyboard';
import { useAudio } from './hooks/useAudio';
import { useRhythmState } from './hooks/useRhythmState';
import { useScore } from './hooks/useScore';
import { useUrlSync } from './hooks/useUrlSync';

// Components
import Header from './components/Header';
import AccuracyDisplay from './components/AccuracyDisplay';
import TransportControls from './components/TransportControls';
import MidiSelector from './components/MidiSelector';
import TrainingModeSelector from './components/TrainingModeSelector';
import AudioMixer from './components/AudioMixer';
import SystemGuide from './components/SystemGuide';
import InfoModal from './components/InfoModal';
import SequencerGrid from './components/SequencerGrid';
import Visualizer from './components/Visualizer';

// Utilities
import { calculateAccuracy } from './utils/rhythmUtils';
import { parseMidiFile } from './utils/midiFileUtils';
import { MAX_USER_HITS_SHOWN, HIT_WINDOW_MS, DEFAULT_TRAINING_MODE, DEFAULT_COUNT_IN_BARS } from './utils/constants';

// Types
import type { MidiEvent, UserHit, RhythmState, TrainingMode } from './types';

function App() {
  // --- URL Sync ---
  const { getInitialState, shareUrl, updateUrl } = useUrlSync();
  const initialState = useMemo(() => getInitialState(), [getInitialState]);

  // --- Rhythm State ---
  const {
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
    importPattern
  } = useRhythmState({ initialState: initialState ?? undefined });

  // --- Audio ---
  const {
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
  } = useAudio();

  // --- Scoring ---
  const { score, recordHit, recordMiss, resetScore } = useScore();

  // --- UI State ---
  const [currentStep, setCurrentStep] = useState(0);
  const [userHits, setUserHits] = useState<UserHit[]>([]);
  const [showInfo, setShowInfo] = useState(false);
  const [trainingMode, setTrainingMode] = useState<TrainingMode>(DEFAULT_TRAINING_MODE);
  const [countInBars, setCountInBars] = useState(DEFAULT_COUNT_IN_BARS);
  const [countInRemaining, setCountInRemaining] = useState<number | null>(null);

  // --- Missed Note Tracking ---
  // Track which steps have been hit in the current loop (keyed by "hand:step")
  const hitStepsRef = useRef<Set<string>>(new Set());
  const prevStepRef = useRef<number>(0);
  const countInStartTimeRef = useRef<number>(0);

  // --- Derived ---
  // stepDuration = duration of one step in seconds (accounting for subdivisions)
  // secondsPerBeat = 60 / bpm, stepDuration = secondsPerBeat / stepsPerBeat
  const stepDuration = useMemo(() => 60 / bpm / stepsPerBeat, [bpm, stepsPerBeat]);
  const loopDuration = useMemo(() => totalSteps * stepDuration, [totalSteps, stepDuration]);

  // --- Load initial BPM from URL ---
  useEffect(() => {
    if (initialState?.bpm) {
      setBpm(initialState.bpm);
    }
  }, [initialState, setBpm]);

  // --- Sync URL when configuration changes ---
  useEffect(() => {
    updateUrl({
      leftHand,
      rightHand,
      bpm,
      bars,
      beatsPerBar,
      subdivision
    });
  }, [leftHand, rightHand, bpm, bars, beatsPerBar, subdivision, updateUrl]);

  // --- Wrapped transport toggle with reset ---
  const handleToggleTransport = useCallback(async () => {
    // If starting playback, reset everything first
    if (!isPlaying) {
      resetScore();
      hitStepsRef.current.clear();
      setUserHits([]);
      prevStepRef.current = 0;
      
      // Start count-in if configured
      if (countInBars > 0) {
        setCountInRemaining(countInBars);
        // We'll set countInStartTimeRef after transport actually starts
      } else {
        setCountInRemaining(null);
      }
    } else {
      // Clear count-in when stopping
      setCountInRemaining(null);
    }
    
    await toggleTransport();
    
    // Set count-in start time after transport has started
    if (!isPlaying && countInBars > 0) {
      countInStartTimeRef.current = Tone.getTransport().seconds;
    }
  }, [isPlaying, countInBars, resetScore, toggleTransport]);

  // --- Track count-in progress ---
  useEffect(() => {
    if (!isPlaying || countInRemaining === null || countInRemaining <= 0) return;

    const checkCountIn = setInterval(() => {
      const elapsed = Tone.getTransport().seconds - countInStartTimeRef.current;
      const barDuration = beatsPerBar * (60 / bpm);
      const barsElapsed = Math.floor(elapsed / barDuration);
      const remaining = countInBars - barsElapsed;
      
      if (remaining <= 0) {
        setCountInRemaining(null);
        // Reset transport position tracking for the actual pattern
        prevStepRef.current = 0;
        hitStepsRef.current.clear();
      } else if (remaining !== countInRemaining) {
        setCountInRemaining(remaining);
      }
    }, 50); // Check frequently for smooth updates

    return () => clearInterval(checkCountIn);
  }, [isPlaying, countInRemaining, countInBars, beatsPerBar, bpm]);

  // --- MIDI Note Handler ---
  const handleNoteOn = useCallback((event: MidiEvent): void => {
    // Always play feedback sound regardless of training mode or count-in
    playFeedback(event.note, event.velocity);

    if (Tone.getTransport().state !== 'started') return;

    // Skip scoring during count-in
    if (countInRemaining !== null) return;

    // Skip scoring if hand doesn't match training mode
    if (trainingMode !== 'both' && event.hand !== trainingMode) {
      return;
    }

    const { closestStep, offsetMs } = calculateAccuracy(
      Tone.getTransport().seconds,
      loopDuration,
      stepDuration,
      totalSteps
    );
    
    const absOffset = Math.abs(offsetMs);
    const pattern = event.hand === 'right' ? rightHand : leftHand;

    const hit: UserHit = {
      timestamp: performance.now(),
      hand: event.hand,
      note: event.note,
      offset: offsetMs,
      accuracy: 0
    };

    if (pattern[closestStep] && absOffset < HIT_WINDOW_MS) {
      const accuracy = Math.max(0, 1 - absOffset / HIT_WINDOW_MS);
      hit.accuracy = accuracy;
      
      // Mark this step as hit for this hand
      hitStepsRef.current.add(`${event.hand}:${closestStep}`);
      
      setUserHits(prev => [...prev.slice(-(MAX_USER_HITS_SHOWN - 1)), hit]);
      recordHit(accuracy);
    } else {
      setUserHits(prev => [...prev.slice(-(MAX_USER_HITS_SHOWN - 1)), hit]);
      recordMiss();
    }
  }, [rightHand, leftHand, playFeedback, loopDuration, stepDuration, totalSteps, recordHit, recordMiss, trainingMode, countInRemaining]);

  const { inputs, selectedInput, setSelectedInput } = useMidi(handleNoteOn);

  // --- Keyboard Input ---
  useKeyboard(handleNoteOn);

  // --- Transport Sync ---
  useEffect(() => {
    scheduleMetronome(bars, beatsPerBar);

    const id = Tone.getTransport().scheduleRepeat(() => {
      const step = Math.floor((Tone.getTransport().seconds / stepDuration) % totalSteps);
      setCurrentStep(step);
    }, '16n');

    return () => {
      Tone.getTransport().clear(id);
      Tone.getTransport().cancel();
    };
  }, [scheduleMetronome, bars, beatsPerBar, totalSteps, stepDuration]);

  // --- Missed Note Detection ---
  // When current step changes, check if the previous step had active notes that weren't hit
  useEffect(() => {
    const prevStep = prevStepRef.current;
    
    // Only process if step actually changed and transport is playing
    if (prevStep === currentStep || !isPlaying) {
      prevStepRef.current = currentStep;
      return;
    }

    // Skip during count-in
    if (countInRemaining !== null) {
      prevStepRef.current = currentStep;
      return;
    }

    // Detect loop wrap-around (reset hit tracking for new loop)
    if (currentStep < prevStep) {
      hitStepsRef.current.clear();
    }

    // Check if previous step had active notes that weren't hit
    // Only check hands that are active in training mode
    const checkHands: Array<'left' | 'right'> = 
      trainingMode === 'both' ? ['left', 'right'] : [trainingMode];

    for (const hand of checkHands) {
      const pattern = hand === 'right' ? rightHand : leftHand;
      const wasActive = pattern[prevStep];
      const wasHit = hitStepsRef.current.has(`${hand}:${prevStep}`);
      
      if (wasActive && !wasHit) {
        // This note was missed - user didn't play it in time
        recordMiss();
      }
    }

    prevStepRef.current = currentStep;
  }, [currentStep, isPlaying, trainingMode, leftHand, rightHand, recordMiss, countInRemaining]);

  // --- Handlers ---
  const handleShare = useCallback((): void => {
    const state: RhythmState = {
      leftHand,
      rightHand,
      bpm,
      bars,
      beatsPerBar,
      subdivision
    };
    shareUrl(state);
    alert('URL copied to clipboard!');
  }, [leftHand, rightHand, bpm, bars, beatsPerBar, subdivision, shareUrl]);

  const handleShowInfo = useCallback((): void => {
    setShowInfo(true);
  }, []);

  const handleCloseInfo = useCallback((): void => {
    setShowInfo(false);
  }, []);

  const handleImportMidi = useCallback(async (file: File): Promise<void> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = parseMidiFile(arrayBuffer);
      
      // Update BPM
      setBpm(result.bpm);
      
      // Import the pattern (this also sets bars, beatsPerBar, subdivision)
      importPattern({
        leftHand: result.leftHand,
        rightHand: result.rightHand,
        bars: result.bars,
        beatsPerBar: result.beatsPerBar,
        subdivision: result.subdivision
      });
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Failed to import MIDI file.');
    }
  }, [setBpm, importPattern]);

  // --- Render ---
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8 font-sans selection:bg-emerald-500/30">
      <Header onInfoClick={handleShowInfo} onShareClick={handleShare} />

      <main className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <AccuracyDisplay score={score} />

          <TransportControls
            isPlaying={isPlaying}
            onToggle={handleToggleTransport}
            bpm={bpm}
            onBpmChange={setBpm}
            bars={bars}
            onBarsChange={setBars}
            beatsPerBar={beatsPerBar}
            onBeatsChange={setBeatsPerBar}
            subdivision={subdivision}
            onSubdivisionChange={setSubdivision}
            countInBars={countInBars}
            onCountInBarsChange={setCountInBars}
          />

          <MidiSelector
            inputs={inputs}
            selectedInput={selectedInput}
            onSelect={setSelectedInput}
          />
        </div>

        {/* Training Mode */}
        <TrainingModeSelector
          mode={trainingMode}
          onModeChange={setTrainingMode}
        />

        {/* Visualizer */}
        <Visualizer
          leftHand={leftHand}
          rightHand={rightHand}
          totalSteps={totalSteps}
          stepsPerBeat={stepsPerBeat}
          bpm={bpm}
          userHits={userHits}
          trainingMode={trainingMode}
          countInRemaining={countInRemaining}
        />

        {/* Sequencer */}
        <SequencerGrid
          bars={bars}
          beatsPerBar={beatsPerBar}
          stepsPerBeat={stepsPerBeat}
          leftHand={leftHand}
          rightHand={rightHand}
          currentStep={currentStep}
          onToggle={toggleStep}
          onRandomize={randomizeRhythm}
          onClear={clearRhythm}
          onImportMidi={handleImportMidi}
          trainingMode={trainingMode}
        />

        {/* Mixer & Help */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
          <AudioMixer
            metronomeVolume={metronomeVolume}
            onMetronomeChange={setMetronomeVolume}
            feedbackVolume={feedbackVolume}
            onFeedbackChange={setFeedbackVolume}
            isMuted={isMuted}
            onMuteToggle={toggleMute}
          />

          <SystemGuide />
        </div>
      </main>

      <InfoModal isOpen={showInfo} onClose={handleCloseInfo} />
    </div>
  );
}

export default App;
