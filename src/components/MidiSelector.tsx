import { memo } from 'react';
import { Piano } from 'lucide-react';
import type { Input } from 'webmidi';

interface MidiSelectorProps {
  inputs: Input[];
  selectedInput: Input | null;
  onSelect: (input: Input | null) => void;
}

/**
 * MIDI device selector dropdown with connection status indicator.
 */
const MidiSelector: React.FC<MidiSelectorProps> = ({
  inputs,
  selectedInput,
  onSelect
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const input = inputs.find(i => i.id === e.target.value) || null;
    onSelect(input);
  };

  return (
    <div className="bg-slate-800/80 backdrop-blur-sm p-6 rounded-3xl border border-slate-700 shadow-2xl space-y-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Piano className="w-4 h-4" />
        <span className="text-xs font-black uppercase tracking-widest">
          MIDI Input
        </span>
      </div>
      
      <select
        className="w-full bg-slate-900/50 border border-slate-700 rounded-xl p-3 text-xs outline-none focus:border-emerald-500/50 transition-colors appearance-none cursor-pointer"
        value={selectedInput?.id || ''}
        onChange={handleChange}
      >
        {inputs.length === 0 && (
          <option value="">No devices found</option>
        )}
        {inputs.map(input => (
          <option key={input.id} value={input.id}>
            {input.name}
          </option>
        ))}
      </select>
      
      <div
        className={`text-[10px] font-bold uppercase text-center ${
          selectedInput ? 'text-emerald-500' : 'text-rose-500'
        }`}
      >
        {selectedInput ? 'Connected' : 'Disconnected'}
      </div>
    </div>
  );
};

export default memo(MidiSelector);
