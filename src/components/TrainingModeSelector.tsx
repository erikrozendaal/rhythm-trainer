import { memo } from 'react';
import { Hand } from 'lucide-react';
import type { TrainingMode } from '../types';

interface TrainingModeSelectorProps {
  mode: TrainingMode;
  onModeChange: (mode: TrainingMode) => void;
}

const modes: { value: TrainingMode; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'both', label: 'Both' },
  { value: 'right', label: 'Right' },
];

/**
 * Three-button toggle for selecting training mode (left/both/right hands).
 */
const TrainingModeSelector: React.FC<TrainingModeSelectorProps> = ({
  mode,
  onModeChange
}) => {
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-3xl border border-slate-700 shadow-2xl">
      <div className="flex items-center gap-2 text-slate-400 mb-4">
        <Hand className="w-4 h-4" />
        <span className="text-xs font-black uppercase tracking-widest">
          Training Mode
        </span>
      </div>
      
      <div className="flex rounded-xl overflow-hidden border border-slate-700">
        {modes.map(({ value, label }) => {
          const isActive = mode === value;
          const isLeft = value === 'left';
          const isRight = value === 'right';
          
          return (
            <button
              key={value}
              onClick={() => onModeChange(value)}
              className={`flex-1 py-3 px-4 text-xs font-bold uppercase tracking-wider transition-all ${
                isActive
                  ? isLeft
                    ? 'bg-emerald-500 text-white'
                    : isRight
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-600 text-white'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      
      <div className="mt-3 text-[10px] text-slate-500 text-center font-medium">
        {mode === 'left' && 'Practice left hand only'}
        {mode === 'right' && 'Practice right hand only'}
        {mode === 'both' && 'Practice both hands together'}
      </div>
    </div>
  );
};

export default memo(TrainingModeSelector);
