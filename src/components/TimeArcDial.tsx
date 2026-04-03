import React, { useRef, useEffect } from 'react';
import { cn } from '../lib/utils';
import tomatoUrl from '../assets/tomato.png';


interface TimeArcDialProps {
  currentMins: number;
  onChange: (mins: number) => void;
}

const TimeArcDial = React.memo(React.forwardRef<HTMLDivElement, TimeArcDialProps>(({ currentMins, onChange }, ref) => {
  const arcRef = useRef<SVGSVGElement>(null);
  const isDragging = useRef(false);

  const handleInteraction = (e: any) => {
    if (!arcRef.current) return;
    const rect = arcRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.8;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = clientX - centerX;
    const dy = clientY - centerY;
    let degrees = Math.atan2(dy, dx) * (180 / Math.PI);
    let normalized = (degrees + 180) / 180;
    normalized = Math.max(0, Math.min(1, normalized));
    const mins = Math.round(normalized * (60 - 5) + 5);
    onChange(mins);
  };

  useEffect(() => {
    const globalMove = (e: any) => { if (isDragging.current) handleInteraction(e); };
    const globalUp = () => { isDragging.current = false; document.body.style.cursor = 'default'; };
    window.addEventListener('mousemove', globalMove);
    window.addEventListener('mouseup', globalUp);
    window.addEventListener('touchmove', globalMove);
    window.addEventListener('touchend', globalUp);
    return () => {
      window.removeEventListener('mousemove', globalMove);
      window.removeEventListener('mouseup', globalUp);
      window.removeEventListener('touchmove', globalMove);
      window.removeEventListener('touchend', globalUp);
    };
  }, []);

  const normalizedVal = (currentMins - 5) / (60 - 5);
  const angleRad = (-180 + (normalizedVal * 180)) * (Math.PI / 180);
  const handleX = 300 + 250 * Math.cos(angleRad);
  const handleY = 280 + 250 * Math.sin(angleRad);

  return (
    <div ref={ref} className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none select-none">
      <svg
        ref={arcRef}
        width="600"
        height="350"
        viewBox="0 0 600 350"
        className="overflow-visible pointer-events-auto cursor-pointer translate-y-[-2rem] select-none"
        style={{ userSelect: 'none' }}
        onMouseDown={(e) => { isDragging.current = true; handleInteraction(e); document.body.style.cursor = 'grabbing'; }}
        onClick={handleInteraction}
        onTouchStart={(e) => { isDragging.current = true; handleInteraction(e); }}
      >
        <path d="M 50 280 A 250 250 0 0 1 550 280" fill="none" stroke="rgba(36,21,16,0.08)" strokeWidth="6" strokeLinecap="round" />
        <path d="M 50 280 A 250 250 0 0 1 550 280" fill="none" stroke="rgba(192,50,38,0.2)" strokeWidth="16" strokeLinecap="round" style={{ strokeDasharray: '785', strokeDashoffset: 785 - (785 * normalizedVal), }} />
        <g transform={`translate(${handleX - 18}, ${handleY - 18})`}>
          <image href={tomatoUrl} width="36" height="36" className="drop-shadow-sm filter brightness-110" />
        </g>
        {Array.from({ length: 12 }).map((_, i) => {
          const val = (i + 1) * 5;
          const norm = (val - 5) / (60 - 5);
          const ang = -180 + (norm * 180);
          const rad = ang * (Math.PI / 180);
          const currentAngDegrees = -180 + (normalizedVal * 180);
          const diff = Math.abs(ang - currentAngDegrees);
          const influence = Math.exp(-(diff * diff) / (2 * 15 * 15));
          const dynamicRadius = 310 + (influence * 40);
          const tx = 300 + dynamicRadius * Math.cos(rad);
          const ty = 280 + dynamicRadius * Math.sin(rad);
          const isActive = Math.round(currentMins) === val;
          const scale = 1 + (influence * 0.4);
          return (
            <text
              key={val}
              x={tx}
              y={ty}
              textAnchor="middle"
              alignmentBaseline="middle"
              className={cn("text-[1.1rem] font-extrabold fill-tomato-primary transition-all duration-75 tabular-nums select-none", isActive ? "opacity-100" : "opacity-50")}
              style={{ transform: `scale(${scale})`, transformOrigin: 'center', transformBox: 'fill-box' }}
            >
              {val}
            </text>
          );
        })}
      </svg>
    </div>
  );
}));

TimeArcDial.displayName = 'TimeArcDial';
export default TimeArcDial;
