import { memo, useRef } from 'react';
import { Dices, Trash2, Upload } from 'lucide-react';
import type { Hand, TrainingMode } from '../types';

interface SequencerGridProps {
  leftHand: boolean[];
  rightHand: boolean[];
  currentStep: number;
  bars: number;
  beatsPerBar: number;
  stepsPerBeat: number;
  onToggle: (hand: Hand, step: number) => void;
  onRandomize: (hand: Hand) => void;
  onClear: (hand: Hand) => void;
  onImportMidi: (file: File) => void;
  trainingMode: TrainingMode;
}

/**
 * Sequencer grid for programming rhythm patterns.
 * Displays one step button per beat, organized by bars.
 */
const SequencerGrid: React.FC<SequencerGridProps> = ({ 
  leftHand, 
  rightHand, 
  currentStep, 
  bars,
  beatsPerBar,
  stepsPerBeat,
  onToggle, 
  onRandomize, 
  onClear,
  onImportMidi,
  trainingMode
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportMidi(file);
    }
    // Reset input so the same file can be re-uploaded
    e.target.value = '';
  };
  const renderTrack = (hand: Hand, pattern: boolean[]): React.ReactNode => {
    const isRight = hand === 'right';
    const label = isRight ? 'Right Hand' : 'Left Hand';
    const activeClass = isRight 
      ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
      : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
    const labelColor = isRight ? 'text-blue-400' : 'text-emerald-400';
    
    // Check if this hand is disabled based on training mode
    const isDisabled = trainingMode !== 'both' && trainingMode !== hand;
    
    return (
      <div className={`flex items-center gap-4 ${isDisabled ? 'opacity-50 pointer-events-none' : ''}`}>
        <div className="w-24 shrink-0 flex flex-col items-end gap-1">
          <div className={`text-right font-bold ${labelColor} leading-tight text-sm`}>{label}</div>
          <div className="flex gap-1">
            <button 
              onClick={() => onRandomize(hand)}
              className="p-1 rounded bg-slate-700 hover:bg-slate-600 transition-colors text-slate-300"
              title="Randomize rhythm"
            >
              <Dices className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => onClear(hand)}
              className="p-1 rounded bg-slate-700 hover:bg-slate-600 transition-colors text-slate-300"
              title="Clear rhythm"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {Array.from({ length: bars }).map((_, barIdx) => (
            <div key={`${hand}-bar-${barIdx}`} className="flex gap-1.5 p-1.5 bg-slate-900/20 rounded-xl border border-slate-700/50">
              {Array.from({ length: beatsPerBar }).map((_, beatIdx) => {
                // Calculate the base step index for this beat
                const beatBaseStep = (barIdx * beatsPerBar + beatIdx) * stepsPerBeat;
                
                return (
                  <div 
                    key={`${hand}-bar-${barIdx}-beat-${beatIdx}`} 
                    className="flex gap-0.5 bg-slate-800/50 rounded-lg p-0.5"
                  >
                    {Array.from({ length: stepsPerBeat }).map((_, subdivIdx) => {
                      const stepIdx = beatBaseStep + subdivIdx;
                      const active = pattern[stepIdx];
                      const isCurrent = currentStep === stepIdx;
                      // Make first subdivision of each beat slightly wider for visual hierarchy
                      const isDownbeat = subdivIdx === 0;
                      const width = stepsPerBeat === 1 ? 'w-7' : (isDownbeat ? 'w-5' : 'w-4');
                      
                      return (
                        <button
                          key={`${hand}-${stepIdx}`}
                          onClick={() => onToggle(hand, stepIdx)}
                          className={`${width} h-10 rounded transition-all ${
                            active ? activeClass : 'bg-slate-700 hover:bg-slate-600'
                          } ${isCurrent ? 'ring-2 ring-white ring-offset-1 ring-offset-slate-800 scale-105 z-10' : 'border border-transparent'}`}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4 p-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
      {/* Header with Import MIDI button */}
      <div className="flex justify-between items-center">
        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Pattern</h3>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".mid,.midi"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 transition-colors text-slate-300 text-xs font-medium"
            title="Import rhythm from MIDI file"
          >
            <Upload className="w-3.5 h-3.5" />
            Import MIDI
          </button>
        </div>
      </div>
      
      {/* Tracks */}
      <div className="flex flex-col gap-6">
        {renderTrack('right', rightHand)}
        {renderTrack('left', leftHand)}
      </div>
    </div>
  );
};

export default memo(SequencerGrid);
