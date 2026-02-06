import { useState, useEffect, useCallback, useMemo } from 'react';
import * as Tone from 'tone';

// Hooks
import { useMidi } from './hooks/useMidi';
import { useAudio } from './hooks/useAudio';
import { useRhythmState } from './hooks/useRhythmState';
import { useScore } from './hooks/useScore';
import { useUrlSync } from './hooks/useUrlSync';

// Components
import Header from './components/Header';
import AccuracyDisplay from './components/AccuracyDisplay';
import TransportControls from './components/TransportControls';
import MidiSelector from './components/MidiSelector';
import AudioMixer from './components/AudioMixer';
import SystemGuide from './components/SystemGuide';
import InfoModal from './components/InfoModal';
import SequencerGrid from './components/SequencerGrid';
import Visualizer from './components/Visualizer';

// Utilities
import { calculateAccuracy } from './utils/rhythmUtils';
import { MAX_USER_HITS_SHOWN, HIT_WINDOW_MS } from './utils/constants';

// Types
import type { MidiEvent, UserHit, RhythmState } from './types';

function App() {
  // --- URL Sync ---
  const { getInitialState, shareUrl } = useUrlSync();
  const initialState = useMemo(() => getInitialState(), [getInitialState]);

  // --- Rhythm State ---
  const {
    leftHand,
    rightHand,
    bars,
    beatsPerBar,
    totalSteps,
    setBars,
    setBeatsPerBar,
    toggleStep,
    randomizeRhythm,
    clearRhythm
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
  const { score, recordHit, recordMiss } = useScore();

  // --- UI State ---
  const [currentStep, setCurrentStep] = useState(0);
  const [userHits, setUserHits] = useState<UserHit[]>([]);
  const [showInfo, setShowInfo] = useState(false);

  // --- Derived ---
  // stepDuration = duration of one beat in seconds (60 seconds / bpm)
  const stepDuration = useMemo(() => 60 / bpm, [bpm]);
  const loopDuration = useMemo(() => totalSteps * stepDuration, [totalSteps, stepDuration]);

  // --- Load initial BPM from URL ---
  useEffect(() => {
    if (initialState?.bpm) {
      setBpm(initialState.bpm);
    }
  }, [initialState, setBpm]);

  // --- MIDI Note Handler ---
  const handleNoteOn = useCallback((event: MidiEvent): void => {
    playFeedback(event.note, event.velocity);

    if (Tone.getTransport().state !== 'started') return;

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
      
      setUserHits(prev => [...prev.slice(-(MAX_USER_HITS_SHOWN - 1)), hit]);
      recordHit(accuracy);
    } else {
      setUserHits(prev => [...prev.slice(-(MAX_USER_HITS_SHOWN - 1)), hit]);
      recordMiss();
    }
  }, [rightHand, leftHand, playFeedback, loopDuration, stepDuration, totalSteps, recordHit, recordMiss]);

  const { inputs, selectedInput, setSelectedInput } = useMidi(handleNoteOn);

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

  // --- Handlers ---
  const handleShare = useCallback((): void => {
    const state: RhythmState = {
      leftHand,
      rightHand,
      bpm,
      bars,
      beatsPerBar
    };
    shareUrl(state);
    alert('URL copied to clipboard!');
  }, [leftHand, rightHand, bpm, bars, beatsPerBar, shareUrl]);

  const handleShowInfo = useCallback((): void => {
    setShowInfo(true);
  }, []);

  const handleCloseInfo = useCallback((): void => {
    setShowInfo(false);
  }, []);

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
            onToggle={toggleTransport}
            bpm={bpm}
            onBpmChange={setBpm}
            bars={bars}
            onBarsChange={setBars}
            beatsPerBar={beatsPerBar}
            onBeatsChange={setBeatsPerBar}
          />

          <MidiSelector
            inputs={inputs}
            selectedInput={selectedInput}
            onSelect={setSelectedInput}
          />
        </div>

        {/* Visualizer */}
        <Visualizer
          leftHand={leftHand}
          rightHand={rightHand}
          totalSteps={totalSteps}
          bpm={bpm}
          userHits={userHits}
        />

        {/* Sequencer */}
        <SequencerGrid
          bars={bars}
          beatsPerBar={beatsPerBar}
          leftHand={leftHand}
          rightHand={rightHand}
          currentStep={currentStep}
          onToggle={toggleStep}
          onRandomize={randomizeRhythm}
          onClear={clearRhythm}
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
