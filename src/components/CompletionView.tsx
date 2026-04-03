import React from 'react';
import { CheckCircle, Loader2, X } from 'lucide-react';

interface CompletionViewProps {
  sessionTitle: string;
  notes: string;
  onNotesChange: (notes: string) => void;
  onSave: () => void;
  onClose: () => void;
  saving: boolean;
}

const CompletionView: React.FC<CompletionViewProps> = ({ 
  sessionTitle, notes, onNotesChange, onSave, onClose, saving 
}) => {
  return (
    <div className="z-50 absolute top-0 inset-0 flex flex-col items-center justify-center pointer-events-auto">
      <div className="glass-panel-heavy p-10 rounded-[3rem] w-[90%] max-w-md shadow-[0_20px_80px_rgba(0,0,0,0.15)] flex flex-col items-center animate-in zoom-in-95 duration-500">
        <CheckCircle size={64} className="text-[#e85a42] mb-6" />
        <h2 className="text-3xl font-black text-[#241510] mb-2">Great Work!</h2>
        <p className="text-[#241510]/50 font-medium mb-8">Reflected on: {sessionTitle || 'Untitled Session'}</p>
        <textarea 
          autoFocus 
          placeholder="What did you complete?" 
          value={notes} 
          onChange={(e) => onNotesChange(e.target.value)} 
          className="w-full h-32 bg-black/5 rounded-2xl p-4 text-[#241510] focus:outline-none focus:ring-2 focus:ring-[#e85a42]/20 resize-none mb-8 placeholder:text-[#241510]/30" 
        />
        <div className="flex gap-4 w-full">
          <button 
            onClick={onSave} 
            className="flex-1 btn-premium-red py-4 rounded-2xl text-white font-bold tracking-wide flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-[#c03226]/20"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save Entry'}
          </button>
          <button 
            onClick={onClose} 
            className="p-4 bg-black/5 rounded-2xl text-[#241510]/40 hover:bg-black/10 transition-colors"
          >
            <X size={24}/>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CompletionView;
