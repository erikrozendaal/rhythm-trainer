import { memo } from 'react';
import type { ScoreMetrics } from '../types';

interface AccuracyDisplayProps {
  score: ScoreMetrics;
}

/**
 * Displays the current accuracy percentage and hit statistics.
 */
const AccuracyDisplay: React.FC<AccuracyDisplayProps> = ({ score }) => {
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-3xl border border-slate-700 shadow-2xl flex flex-col justify-center items-center group">
      <div className="text-slate-400 text-xs mb-1 uppercase tracking-widest font-black">
        Accuracy
      </div>
      <div className="text-6xl font-black text-emerald-400 font-mono transition-transform group-hover:scale-110 duration-500">
        {Math.round(score.accuracy * 100)}%
      </div>
      <div className="text-[10px] text-slate-500 mt-2 font-bold uppercase tracking-tighter">
        {score.hits} Hits / {score.total} Total Events
      </div>
    </div>
  );
};

export default memo(AccuracyDisplay);
