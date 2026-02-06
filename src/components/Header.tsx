import { memo } from 'react';
import { Share2, Info } from 'lucide-react';

interface HeaderProps {
  onInfoClick: () => void;
  onShareClick: () => void;
}

/**
 * Application header with title, tagline, and action buttons.
 */
const Header: React.FC<HeaderProps> = ({ onInfoClick, onShareClick }) => {
  return (
    <header className="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
      <div>
        <h1 className="text-4xl font-black bg-gradient-to-r from-blue-400 via-emerald-400 to-blue-400 bg-[length:200%_auto] animate-gradient bg-clip-text text-transparent mb-2">
          RHYTHM TRAINER
        </h1>
        <p className="text-slate-400 font-medium">
          Master independence and timing with real-time MIDI feedback.
        </p>
      </div>
      
      <div className="flex gap-4">
        <button
          onClick={onInfoClick}
          className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all border border-slate-700 shadow-lg active:scale-95"
        >
          <Info className="w-5 h-5 text-slate-300" />
        </button>
        
        <button
          onClick={onShareClick}
          className="flex items-center gap-2 bg-slate-800 px-5 py-2.5 rounded-xl hover:bg-slate-700 transition-all border border-slate-700 shadow-lg active:scale-95 font-bold text-sm"
        >
          <Share2 className="w-4 h-4 text-emerald-400" /> Share
        </button>
      </div>
    </header>
  );
};

export default memo(Header);
