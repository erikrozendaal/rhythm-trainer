import { memo } from 'react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Modal overlay displaying app information and tips.
 */
const InfoModal: React.FC<InfoModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const handleBackdropClick = (): void => {
    onClose();
  };

  const handleContentClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 z-50 animate-in fade-in duration-300"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-slate-900 border border-slate-700 p-10 rounded-[2.5rem] max-w-xl shadow-2xl relative overflow-hidden"
        onClick={handleContentClick}
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-emerald-500 to-blue-500" />
        
        <h2 className="text-3xl font-black mb-6">Rhythm Trainer Pro</h2>
        
        <p className="text-slate-400 mb-8 leading-relaxed text-lg">
          Master the art of hand independence. Focus on timing accuracy rather
          than pitch to build the neural pathways required for complex
          polyrhythms and syncopation.
        </p>
        
        <div className="space-y-4 mb-10">
          <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700">
            <h4 className="font-black text-emerald-400 mb-2 text-xs uppercase tracking-widest">
              Visual Analysis
            </h4>
            <p className="text-sm text-slate-500 leading-relaxed">
              The scrolling visualization displays your hits relative to the
              target window. Focus on centering your markers on the playhead
              for maximum precision.
            </p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-5 rounded-2xl transition-all shadow-xl active:scale-95 text-sm uppercase tracking-widest"
        >
          Begin Session
        </button>
      </div>
    </div>
  );
};

export default memo(InfoModal);
