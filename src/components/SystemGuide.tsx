import { memo } from 'react';

/**
 * Static help panel explaining the keyboard split and usage.
 */
const SystemGuide: React.FC = () => {
  return (
    <div className="bg-slate-800/40 backdrop-blur-sm p-8 rounded-3xl border border-slate-700/50 text-slate-400">
      <h3 className="font-black text-xs uppercase tracking-widest mb-6 text-slate-200">
        System Guide
      </h3>
      
      <ul className="space-y-4 text-sm">
        <li className="flex gap-4">
          <div className="bg-blue-500/20 text-blue-400 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 font-black text-[10px] border border-blue-500/20">
            RH
          </div>
          <p className="leading-relaxed">
            Split point: <span className="text-white font-mono">Middle C (C3/60)</span>.
            Use the blue grid to program rhythms for your right hand.
          </p>
        </li>
        
        <li className="flex gap-4">
          <div className="bg-emerald-500/20 text-emerald-400 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 font-black text-[10px] border border-emerald-500/20">
            LH
          </div>
          <p className="leading-relaxed">
            Use the emerald grid for notes below{' '}
            <span className="text-white font-mono">Middle C</span>.
          </p>
        </li>
        
        <li className="flex gap-4">
          <div className="bg-slate-700/50 text-slate-300 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 font-black text-[10px] border border-slate-600">
            F/J
          </div>
          <p className="leading-relaxed">
            <span className="text-white font-mono">F</span> = left hand,{' '}
            <span className="text-white font-mono">J</span> = right hand.
            Use keyboard keys when no MIDI controller is available.
          </p>
        </li>
        
        <li className="flex gap-4">
          <div className="bg-slate-700/50 text-slate-300 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 font-black text-[10px] border border-slate-600">
            !
          </div>
          <p className="leading-relaxed italic">
            Enable MIDI in your browser and connect a controller.
            Latency depends on your hardware and OS audio buffer.
          </p>
        </li>
      </ul>
    </div>
  );
};

export default memo(SystemGuide);
