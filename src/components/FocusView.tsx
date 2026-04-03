import React from 'react';
import { Play, Pause, Square } from 'lucide-react';

interface FocusViewProps {
  title: string;
  timeLeft: number;
  formatTime: (seconds: number) => string;
  isActive: boolean;
  onPauseToggle: () => void;
  onStop: () => void;
  onButtonPress: (e: React.MouseEvent<HTMLElement>) => void;
  onButtonRelease: (e: React.MouseEvent<HTMLElement>) => void;
}

const FocusView: React.FC<FocusViewProps> = ({
  title, timeLeft, formatTime, isActive, onPauseToggle, onStop, onButtonPress, onButtonRelease
}) => {
  return (
    <div className="z-10 flex flex-col items-center w-full pointer-events-auto text-center">
      <p className="text-[#241510]/50 font-bold uppercase tracking-widest text-xs mb-4">{title || 'Focusing...'}</p>
      <h1 className="text-[clamp(4rem,7vw,7.5rem)] font-black tracking-[-0.04em] leading-none text-[#241510] mb-10 pb-1" style={{ fontVariantNumeric: 'tabular-nums' } as any}>
        {formatTime(timeLeft)}
      </h1>
      <div className="glass-panel p-2 rounded-full flex gap-3 shadow-[0_8px_32px_rgba(36,21,16,0.06)]">
        <button
          onMouseDown={onButtonPress}
          onMouseUp={onButtonRelease}
          onMouseLeave={onButtonRelease}
          onClick={onPauseToggle}
          className="w-16 h-16 flex items-center justify-center bg-white rounded-full text-[#241510] hover:bg-[#d4f5e3] transition-colors shadow-sm"
        >
          {isActive ? <Pause fill="currentColor" size={24} /> : <Play className="ml-1" fill="currentColor" size={24} />}
        </button>
        <button
          onMouseDown={onButtonPress}
          onMouseUp={onButtonRelease}
          onMouseLeave={onButtonRelease}
          onClick={onStop}
          className="w-16 h-16 flex items-center justify-center hover:bg-red-50 text-[#c03226] rounded-full transition-colors"
        >
          <Square fill="currentColor" size={22} />
        </button>
      </div>
    </div>
  );
};

export default FocusView;
