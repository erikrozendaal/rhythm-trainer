import { memo } from 'react';
import { Settings, Volume2, VolumeX } from 'lucide-react';
import { VOLUME_MIN, VOLUME_MAX } from '../utils/constants';

interface AudioMixerProps {
  metronomeVolume: number;
  onMetronomeChange: (volume: number) => void;
  feedbackVolume: number;
  onFeedbackChange: (volume: number) => void;
  isMuted: boolean;
  onMuteToggle: () => void;
}

/**
 * Audio mixer controls for metronome and hit feedback volumes.
 */
const AudioMixer: React.FC<AudioMixerProps> = ({
  metronomeVolume,
  onMetronomeChange,
  feedbackVolume,
  onFeedbackChange,
  isMuted,
  onMuteToggle
}) => {
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm p-8 rounded-3xl border border-slate-700 shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-black text-xs uppercase tracking-widest flex items-center gap-2 text-slate-400">
          <Settings className="w-4 h-4 text-blue-400" /> Audio Mixer
        </h3>
        
        <button
          onClick={onMuteToggle}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold uppercase tracking-wider ${
            isMuted
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'
              : 'bg-slate-700 text-slate-300 border border-slate-600 hover:bg-slate-600'
          }`}
          title={isMuted ? 'Unmute audio' : 'Mute audio'}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4" />
              Muted
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" />
              Sound On
            </>
          )}
        </button>
      </div>
      
      <div className={`space-y-8 ${isMuted ? 'opacity-50' : ''}`}>
        <div>
          <div className="flex justify-between text-[10px] mb-3 font-black uppercase tracking-widest text-slate-500">
            <span>Metronome</span>
            <span className="text-blue-400 font-mono">{metronomeVolume} dB</span>
          </div>
          <input
            type="range"
            min={VOLUME_MIN}
            max={VOLUME_MAX}
            value={metronomeVolume}
            onChange={(e) => onMetronomeChange(parseInt(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            disabled={isMuted}
          />
        </div>
        
        <div>
          <div className="flex justify-between text-[10px] mb-3 font-black uppercase tracking-widest text-slate-500">
            <span>Hit Feedback</span>
            <span className="text-emerald-400 font-mono">{feedbackVolume} dB</span>
          </div>
          <input
            type="range"
            min={VOLUME_MIN}
            max={VOLUME_MAX}
            value={feedbackVolume}
            onChange={(e) => onFeedbackChange(parseInt(e.target.value))}
            className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            disabled={isMuted}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(AudioMixer);
