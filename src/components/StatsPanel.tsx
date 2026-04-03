import React from 'react';
import { ChevronLeft, Calendar as CalendarIcon, TrendingUp, TrendingDown, BookOpen } from 'lucide-react';
import { cn } from '../lib/utils';
import { Stats } from '../hooks/usePomodoroStats';

interface StatsPanelProps {
  stats: Stats;
  onClose: () => void;
  onButtonPress: (e: React.MouseEvent<HTMLElement>) => void;
  onButtonRelease: (e: React.MouseEvent<HTMLElement>) => void;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ stats, onClose, onButtonPress, onButtonRelease }) => {
  const formatHoursMins = (totalSeconds: number) => {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    return { hours: h, mins: m };
  };

  // Process history for calendar and the journal
  const days = Object.keys(stats.history).sort((a, b) => b.localeCompare(a));
  
  const weekData = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(new Date().getDate() - (6 - i));
    const dayStr = d.toLocaleDateString('en-US', { weekday: 'short' })[0];
    const key = d.toISOString().split('T')[0];
    const data = stats.history[key];
    const height = Math.min(((data?.total || 0) / (2 * 3600)) * 100, 100);
    return { label: dayStr, height: height || 2, active: (data?.total || 0) > 0 };
  });

  const { hours: todayHours, mins: todayMins } = formatHoursMins(stats.todayFocusTime);
  const { hours: weekHours, mins: weekMins } = formatHoursMins(stats.currentWeekTime);

  return (
    <div className="p-10 w-full h-full flex flex-col">
      <button
        onClick={onClose}
        onMouseDown={onButtonPress}
        onMouseUp={onButtonRelease}
        onMouseLeave={onButtonRelease}
        className="self-start flex items-center gap-2 text-[#241510]/50 hover:text-[#241510] font-medium tracking-[0.02em] mb-12 transition-colors"
      >
        <ChevronLeft size={20} />
        Back to Application
      </button>

      <div className="stat-item flex justify-between items-end mb-10">
        <h2 className="text-3xl font-black tracking-tight text-[#241510] leading-none">Activity Journal</h2>
        <div className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm",
          stats.growthPercentage >= 0 ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
        )}>
          {stats.growthPercentage >= 0 ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
          {Math.abs(Math.round(stats.growthPercentage))}% week growth
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
        <div className="stat-item glass-panel p-6 rounded-[1.5rem] bg-white/70">
          <p className="uppercase text-[#241510]/40 text-[0.7rem] tracking-widest font-bold mb-2">Today's Focus</p>
          <div className="text-3xl font-black text-gradient-warm leading-none tracking-tight">
            {todayHours > 0 && <>{todayHours}<span className="text-lg text-[#241510]/30 font-bold ml-1 mr-2">h</span></>}
            {todayMins}<span className="text-lg text-[#241510]/30 font-bold ml-1">m</span>
          </div>
        </div>
        <div className="stat-item glass-panel p-6 rounded-[1.5rem] bg-white/70">
          <p className="uppercase text-[#241510]/40 text-[0.7rem] tracking-widest font-bold mb-2">Weekly Goal</p>
          <div className="text-3xl font-black text-[#241510] leading-none tracking-tight">
            {weekHours > 0 && <>{weekHours}<span className="text-lg text-[#241510]/30 font-bold ml-1 mr-1">h</span></>}
            {weekMins}<span className="text-lg text-[#241510]/30 font-bold ml-1">m</span>
          </div>
        </div>
      </div>

      {/* Week Visualization */}
      <div className="stat-item glass-panel p-6 rounded-[2rem] bg-white/70 mb-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-[#e85a42]/10 rounded-full">
            <CalendarIcon className="text-[#c03226]" size={16} />
          </div>
          <h3 className="font-bold text-lg tracking-tight text-[#241510]">This Week</h3>
        </div>
        <div className="flex justify-between items-end h-[100px] gap-3 px-2">
          {weekData.map((day, i) => (
            <div key={i} className="flex flex-col items-center gap-4 w-full h-full justify-end group cursor-default">
              <div className={cn("w-full flex justify-center items-end rounded-full overflow-hidden h-full transition-colors", day.active ? "bg-[#e85a42]/15 hover:bg-[#e85a42]/20" : "bg-[#241510]/5")}>
                <div className={cn("w-full rounded-full transition-all duration-1000 ease-out origin-bottom shadow-inner", day.active ? "bg-[linear-gradient(180deg,#e85a42_0%,#c03226_100%)] opacity-80 group-hover:opacity-100" : "bg-[#241510]/20")} style={{ height: `${day.height}%`, minHeight: day.active ? '12px' : '4px' }} />
              </div>
              <span className={cn("text-xs font-bold transition-colors", day.active ? "text-[#c03226] group-hover:text-[#c03226]" : "text-[#241510]/40 group-hover:text-[#241510]/60")}>{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Journal entries */}
      <div className="flex-1 overflow-y-auto space-y-6 pr-2">
         {days.length === 0 ? (
           <div className="h-40 flex flex-col items-center justify-center text-[#241510]/20 gap-4">
              <BookOpen size={48} />
              <p className="font-bold tracking-widest text-xs uppercase">No entries yet...</p>
           </div>
         ) : (
           days.map(day => (
             <div key={day} className="stat-item">
                <p className="text-[#241510]/40 text-[0.7rem] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                   {day === new Date().toISOString().split('T')[0] ? 'Today' : day}
                   <span className="w-1 h-1 bg-[#241510]/10 rounded-full" />
                   {formatHoursMins(stats.history[day].total).hours > 0 && `${formatHoursMins(stats.history[day].total).hours}h `}
                   {formatHoursMins(stats.history[day].total).mins}m focus
                </p>
                <div className="space-y-3">
                   {stats.history[day].entries.map((entry, idx) => (
                      <div key={idx} className="glass-panel p-5 bg-white/40 rounded-[1.25rem] border border-white/50">
                        <h4 className="font-bold text-[#241510] mb-1">{entry.title || 'Untitled Session'}</h4>
                        {entry.notes && <p className="text-sm text-[#241510]/60 leading-relaxed italic">{entry.notes}</p>}
                      </div>
                   ))}
                </div>
             </div>
           ))
         )}
      </div>
    </div>
  );
};

export default StatsPanel;
