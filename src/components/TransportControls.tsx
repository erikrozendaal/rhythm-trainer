import { memo } from 'react';
import { Play, Square } from 'lucide-react';
import type { Subdivision } from '../types';
import {
  BPM_MIN,
  BPM_MAX,
  BARS_MIN,
  BARS_MAX,
  BEATS_MIN,
  BEATS_MAX,
  SUBDIVISION_LABELS,
  COUNT_IN_BARS_MIN,
  COUNT_IN_BARS_MAX
} from '../utils/constants';

interface TransportControlsProps {
  isPlaying: boolean;
  onToggle: () => void;
  bpm: number;
  onBpmChange: (bpm: number) => void;
  bars: number;
  onBarsChange: (bars: number) => void;
  beatsPerBar: number;
  onBeatsChange: (beats: number) => void;
  subdivision: Subdivision;
  onSubdivisionChange: (subdivision: Subdivision) => void;
  countInBars: number;
  onCountInBarsChange: (bars: number) => void;
}

/**
 * Transport controls including play/stop, tempo, and time signature.
 */
const TransportControls: React.FC<TransportControlsProps> = ({
  isPlaying,
  onToggle,
  bpm,
  onBpmChange,
  bars,
  onBarsChange,
  beatsPerBar,
  onBeatsChange,
  subdivision,
  onSubdivisionChange,
  countInBars,
  onCountInBarsChange
}) => {
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-3xl border border-slate-700 shadow-2xl col-span-1 md:col-span-2 flex flex-col items-center gap-6">
      <div className="flex items-center gap-8 w-full">
        <button
          onClick={onToggle}
          className={`w-16 h-16 min-w-[64px] rounded-2xl flex items-center justify-center transition-all active:scale-90 ${
            isPlaying
              ? 'bg-rose-500 hover:bg-rose-600 shadow-[0_0_30px_rgba(244,63,94,0.4)]'
              : 'bg-emerald-500 hover:bg-emerald-600 shadow-[0_0_30px_rgba(16,185,129,0.4)]'
          }`}
        >
          {isPlaying ? (
            <Square className="fill-white w-6 h-6" />
          ) : (
            <Play className="fill-white w-6 h-6 ml-1" />
          )}
        </button>

        <div className="w-full space-y-4">
          <div className="flex justify-between items-center">
            <span className="font-black text-xs uppercase tracking-widest text-slate-400">
              Tempo
            </span>
            <span className="bg-slate-900/50 px-3 py-1 rounded-lg text-emerald-400 font-mono font-bold">
              {bpm} BPM
            </span>
          </div>
          <input
            type="range"
            min={BPM_MIN}
            max={BPM_MAX}
            value={bpm}
            onChange={(e) => onBpmChange(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 w-full pt-6 border-t border-slate-700/50">
        <div className="space-y-3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
            <span>Bars</span>
            <span className="text-blue-400">{bars}</span>
          </div>
          <input
            type="range"
            min={BARS_MIN}
            max={BARS_MAX}
            value={bars}
            onChange={(e) => onBarsChange(parseInt(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
        </div>
        <div className="space-y-3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
            <span>Beats / Bar</span>
            <span className="text-emerald-400">{beatsPerBar}</span>
          </div>
          <input
            type="range"
            min={BEATS_MIN}
            max={BEATS_MAX}
            value={beatsPerBar}
            onChange={(e) => onBeatsChange(parseInt(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>
        <div className="space-y-3">
          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-slate-500">
            <span>Count-in</span>
            <span className="text-amber-400">{countInBars}</span>
          </div>
          <input
            type="range"
            min={COUNT_IN_BARS_MIN}
            max={COUNT_IN_BARS_MAX}
            value={countInBars}
            onChange={(e) => onCountInBarsChange(parseInt(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>
        <div className="space-y-3">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            Subdivision
          </div>
          <select
            value={subdivision}
            onChange={(e) => onSubdivisionChange(e.target.value as Subdivision)}
            className="w-full h-7 bg-slate-700 text-slate-200 rounded-lg text-xs px-2 cursor-pointer border border-slate-600 focus:outline-none focus:border-emerald-500"
          >
            {Object.entries(SUBDIVISION_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default memo(TransportControls);
