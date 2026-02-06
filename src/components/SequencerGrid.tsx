import { memo } from 'react';
import { Dices, Trash2 } from 'lucide-react';
import type { Hand } from '../types';

interface SequencerGridProps {
  leftHand: boolean[];
  rightHand: boolean[];
  currentStep: number;
  bars: number;
  beatsPerBar: number;
  onToggle: (hand: Hand, step: number) => void;
  onRandomize: (hand: Hand) => void;
  onClear: (hand: Hand) => void;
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
  onToggle, 
  onRandomize, 
  onClear 
}) => {
  const renderTrack = (hand: Hand, pattern: boolean[]): React.ReactNode => {
    const isRight = hand === 'right';
    const label = isRight ? 'Right Hand' : 'Left Hand';
    const activeClass = isRight 
      ? 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]' 
      : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
    const labelColor = isRight ? 'text-blue-400' : 'text-emerald-400';
    
    return (
      <div className="flex items-center gap-4">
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
            <div key={`${hand}-bar-${barIdx}`} className="flex gap-1 p-1 bg-slate-900/20 rounded-xl border border-slate-700/50">
              {Array.from({ length: beatsPerBar }).map((_, beatOffset) => {
                const stepIdx = barIdx * beatsPerBar + beatOffset;
                const active = pattern[stepIdx];
                const isCurrent = currentStep === stepIdx;
                
                return (
                  <button
                    key={`${hand}-${stepIdx}`}
                    onClick={() => onToggle(hand, stepIdx)}
                    className={`w-7 h-10 rounded transition-all ${
                      active ? activeClass : 'bg-slate-700 hover:bg-slate-600'
                    } ${isCurrent ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-800 scale-105 z-10' : 'border border-transparent'}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 p-6 bg-slate-800 rounded-xl shadow-2xl border border-slate-700">
      {renderTrack('right', rightHand)}
      {renderTrack('left', leftHand)}
    </div>
  );
};

export default memo(SequencerGrid);
