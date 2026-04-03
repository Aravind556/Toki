import React, { useRef, useState, useEffect } from 'react';
import { BarChart2, User as UserIcon, Play, Loader2 } from 'lucide-react';
import { cn } from './lib/utils';

// Components & Hooks
import StatsPanel from './components/StatsPanel';
import TimeArcDial from './components/TimeArcDial';
import AuthScreen from './components/AuthScreen';
import AccountPage from './components/AccountPage';
import FocusView from './components/FocusView';
import CompletionView from './components/CompletionView';
import { usePomodoroStats } from './hooks/usePomodoroStats';
import { useTomatoAnimations } from './hooks/useTomatoAnimations';

// Assets
import completionSoundUrl from './assets/freesound_community-level-win-6416.mp3';
import tomatoUrl from './assets/tomato.png';

const TOTAL_FOCUS_TIME = 25 * 60;
type AppState = 'home' | 'focus' | 'stats' | 'completion' | 'account';

export default function App() {
  const [appState, setAppState] = useState<AppState>('home');
  const appStateRef = useRef<AppState>(appState);
  useEffect(() => { appStateRef.current = appState; }, [appState]);

  const [timeLeft, setTimeLeft] = useState(TOTAL_FOCUS_TIME);
  const [duration, setDuration] = useState(TOTAL_FOCUS_TIME);
  const [isActive, setIsActive] = useState(false);
  const [sessionElapsed, setSessionElapsed] = useState(0);
  const [isChoosingTime, setIsChoosingTime] = useState(false);

  // Auth & Session State
  const [user, setUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [sessionTitle, setSessionTitle] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const { stats, addSessionTime, loadStats } = usePomodoroStats();

  // Animation Refs
  const bgRef = useRef<HTMLDivElement>(null);
  const tomatoRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const dialRef = useRef<HTMLDivElement>(null);

  // Container Refs for synchronized animations
  const uiHomeRef = useRef<HTMLDivElement>(null);
  const uiFocusRef = useRef<HTMLDivElement>(null);
  const uiCompletionRef = useRef<HTMLDivElement>(null);

  const animations = useTomatoAnimations(
    tomatoRef, shadowRef, bgRef,
    uiHomeRef, uiFocusRef, uiCompletionRef,
    appStateRef
  );

  // --- AUTH CHECK ---
  useEffect(() => {
    window.database.getCurrentUser().then(u => {
      if (u) { setUser(u); loadStats(); }
      setAuthChecking(false);
    });
  }, []);

  useEffect(() => {
    if (user && appState === 'home') animations.animateEntrance();
  }, [user]);

  // --- TIMER LOGIC ---
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
        setSessionElapsed((elapsed) => elapsed + 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      handleOpenCompletion();
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isActive, timeLeft]);

  const handleStartFocus = () => {
    setAppState('focus');
    setIsActive(true);
    setIsChoosingTime(false);
    animations.transitionToFocus();
  };

  const handleStopFocus = () => {
    setIsActive(false);
    setIsChoosingTime(false);
    setSessionElapsed(0);
    setTimeLeft(duration);

    if (appState === 'completion') {
      animations.transitionToHomeFromCompletion(() => {
        setAppState('home');
      });
    } else {
      animations.transitionToHomeFromFocus(() => {
        setAppState('home');
      });
    }
  };

  const handleOpenCompletion = () => {
    setAppState('completion');
    animations.transitionToCompletion();
    const sound = new Audio(completionSoundUrl);
    sound.volume = 0.7;
    sound.play().catch(() => { }); // catch in case browser blocks autoplay
  };

  const handleSaveCompletion = async () => {
    const elapsed = sessionElapsed;
    const notes = completionNotes;
    const title = sessionTitle || 'Untitled Session';

    setSaving(true);
    try {
      await addSessionTime(elapsed, title, notes);
    } catch (err) {
      console.error('Save failed:', err);
    } finally {
      setSaving(false);
      setCompletionNotes('');
      setSessionTitle('');
      handleStopFocus(); // Navigate home only after save is done
    }
  };

  const handleLogout = async () => {
    await window.database.signOut();
    setUser(null);
    setAppState('home');
  };

  const toggleDial = () => {
    if (isChoosingTime) {
      animations.toggleDialAnimations(false, dialRef);
      setTimeout(() => setIsChoosingTime(false), 700);
    } else {
      setIsChoosingTime(true);
      setTimeout(() => animations.toggleDialAnimations(true, dialRef), 10);
    }
  };

  const handleDialChange = (newMins: number) => {
    const newSeconds = newMins * 60;
    setDuration(newSeconds);
    setTimeLeft(newSeconds);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const onButtonPress = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    target.style.transform = 'scale(0.94)';
  };

  const onButtonRelease = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.currentTarget;
    target.style.transform = 'scale(1)';
  };

  if (authChecking) return (
    <div className="w-full h-[100dvh] flex items-center justify-center bg-[#fff9f2]">
      <Loader2 className="animate-spin text-[#c03226]" size={48} />
    </div>
  );

  if (!user) return <AuthScreen onSuccess={(u) => { setUser(u); loadStats(); }} />;

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden text-[#241510] bg-[#fff9f2] select-none"
      onClick={(e) => {
        if (isChoosingTime && e.target === e.currentTarget) toggleDial();
      }}
    >
      {/* Dynamic Background */}
      <div ref={bgRef} className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,#ffffff_0%,transparent_40%),radial-gradient(circle_at_85%_100%,#fdeede_0%,transparent_40%),#fff9f2]" />

      {/* Main UI Container */}
      <div 
        className={cn(
          "absolute inset-0 flex flex-col justify-between items-center py-12 transition-[filter,opacity,transform] duration-700 ease-in-out",
          (appState === 'stats' || appState === 'account' || appState === 'completion') && "blur-xl saturate-[0.8] brightness-90 scale-[0.97] pointer-events-none"
        )}
        onClick={(e) => { if (isChoosingTime && e.target === e.currentTarget) toggleDial(); }}
      >
        <nav className="w-full px-12 flex justify-between items-center z-40">
          <div className="font-bold tracking-[0.2em] uppercase text-xs text-[#241510]/30">Pomodoro Native</div>
          <button onClick={() => setAppState('account')} className="p-3 bg-white/40 hover:bg-white/70 rounded-full backdrop-blur-md border-2 border-[#e85a42]/30 shadow-lg shadow-[#e85a42]/10 transition-colors">
            <UserIcon size={20} className="text-[#c03226]" />
          </button>
        </nav>

        {/* Central Tomato Stage */}
        <div className="relative flex-1 flex flex-col items-center justify-center w-full max-w-2xl mt-[-10vh]">
          <div className="z-20 relative w-[15rem] h-[13rem] sm:w-[24rem] sm:h-[18rem] flex items-center justify-center pointer-events-none -mt-80">
            <img ref={tomatoRef} src={tomatoUrl} alt="Pomodoro" className="w-full h-full object-contain filter drop-shadow-[0_40px_80px_rgba(192,50,38,0.4)]" />
            <div ref={shadowRef} className="absolute bottom-[2%] w-[70%] h-12 bg-black/20 blur-[60px] rounded-[100%] opacity-0" />
          </div>

          {/* LAYER: Home UI */}
          <div ref={uiHomeRef} className="z-10 flex flex-col items-center w-full absolute top-[45%]">
            <div style={{
                filter: isChoosingTime ? 'blur(8px)' : 'none',
                opacity: isChoosingTime ? 0.15 : 1,
                pointerEvents: isChoosingTime ? 'none' : 'auto',
                transition: 'filter 0.7s ease, opacity 0.7s ease',
              }}>
              <div className="mb-8 w-64 opacity-60 hover:opacity-100 transition-opacity flex flex-col items-center">
                <input type="text" placeholder="What are you working on?" value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} className="w-full bg-transparent border-b-2 border-[#241510]/10 py-2 text-center text-lg font-medium focus:outline-none focus:border-[#c03226] transition-colors placeholder:text-[#241510]/30" />
              </div>
              <p className="uppercase text-[#241510]/50 text-[0.8rem] tracking-[0.16em] font-semibold mb-3 text-center">Focus Time</p>
            </div>

            {/* Timer + 10s Override */}
            <div className="flex items-start gap-4 mb-10">
              <h1 onClick={toggleDial} className="text-[clamp(5rem,10vw,10rem)] font-black tracking-[-0.04em] leading-[0.85] text-gradient-warm pb-2 cursor-pointer hover:scale-[1.02] transition-transform">{formatTime(timeLeft)}</h1>
              {/* {!isActive && !isChoosingTime && (
                <button 
                  onClick={() => { setDuration(10); setTimeLeft(10); }}
                  className="mt-4 px-2 py-1 bg-white/20 hover:bg-white/40 border border-black/5 rounded text-[10px] font-bold uppercase tracking-widest text-[#241510]/40 hover:text-[#c03226] transition-all"
                >
                  10s
                </button>
              )} */}
            </div>

            {isChoosingTime && <TimeArcDial ref={dialRef} currentMins={duration / 60} onChange={handleDialChange} />}

            <div className="flex items-center gap-5" style={{
                filter: isChoosingTime ? 'blur(8px)' : 'none',
                opacity: isChoosingTime ? 0.15 : 1,
                pointerEvents: isChoosingTime ? 'none' : 'auto',
                transition: 'filter 0.7s ease, opacity 0.7s ease',
              }}>
              <button onClick={handleStartFocus} onMouseDown={onButtonPress} onMouseUp={onButtonRelease} onMouseLeave={onButtonRelease} className="btn-premium-red px-10 py-5 text-white font-semibold tracking-[0.04em] rounded-[2rem] flex items-center gap-3 active:scale-95 transition-transform"><Play fill="currentColor" size={20} />Start Focus</button>
              <button onClick={() => setAppState('stats')} onMouseDown={onButtonPress} onMouseUp={onButtonRelease} onMouseLeave={onButtonRelease} className="btn-premium-ghost p-5 text-[#241510]/80 rounded-[2rem] hover:bg-white/90 transition-all shadow-md"><BarChart2 size={24} /></button>
            </div>
          </div>

          {/* LAYER: Focus UI */}
          <div 
            ref={uiFocusRef} 
            className={cn(
              "w-full absolute top-[52%] flex-col items-center opacity-0 transition-all duration-500",
              appState !== 'focus' && "hidden invisible pointer-events-none"
            )}
          >
            <FocusView title={sessionTitle} timeLeft={timeLeft} formatTime={formatTime} isActive={isActive} onPauseToggle={() => setIsActive(!isActive)} onStop={handleStopFocus} onButtonPress={onButtonPress} onButtonRelease={onButtonRelease} />
          </div>
        </div>
      </div>

      {/* LAYER: Completion Overlay */}
      {appState === 'completion' && (
        <div ref={uiCompletionRef} className="fixed inset-0 z-[210] flex items-center justify-center animate-in fade-in zoom-in-95 duration-500">
          <div className="w-full max-w-lg mx-auto p-6">
            <CompletionView sessionTitle={sessionTitle} notes={completionNotes} onNotesChange={setCompletionNotes} onSave={handleSaveCompletion} onClose={handleStopFocus} saving={saving} />
          </div>
        </div>
      )}

      {/* LAYER: Stats Overlay */}
      <div className={cn(
        "glass-panel-heavy fixed right-0 top-0 bottom-0 w-full md:w-[600px] z-[200] overflow-y-auto transition-all duration-1000 delay-150 ease-in-out shadow-2xl border-l border-white/20",
        appState === 'stats' ? "translate-x-0 opacity-100 pointer-events-auto" : "translate-x-full opacity-0 pointer-events-none"
      )}>
        <StatsPanel stats={stats} onClose={() => setAppState(isActive ? 'focus' : 'home')} onButtonPress={onButtonPress} onButtonRelease={onButtonRelease} />
      </div>

      {/* LAYER: Account Overlay */}
      {appState === 'account' && (
        <div className="fixed inset-0 z-[200] animate-in fade-in zoom-in-95 duration-400">
          <AccountPage user={user} onClose={() => setAppState(isActive ? 'focus' : 'home')} onLogout={handleLogout} onUpdate={(u) => setUser(u)} />
        </div>
      )}

      {/* LAYER: Cloud Sync Toast */}
      {saving && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[300] flex items-center gap-3 bg-[#241510] text-white text-xs font-bold px-5 py-3 rounded-full shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
          <Loader2 size={14} className="animate-spin" />
          Cloud Sync in Progress...
        </div>
      )}
    </div>
  );
}
