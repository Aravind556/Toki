import { useState } from 'react';

export interface Stats {
  todayFocusTime: number;
  sessionsCompleted: number;
  history: Record<string, { total: number; entries: { title: string; notes: string }[] }>;
  currentWeekTime: number;
  growthPercentage: number;
}

const DEFAULT_STATS: Stats = {
  todayFocusTime: 0,
  sessionsCompleted: 0,
  history: {},
  currentWeekTime: 0,
  growthPercentage: 0
};

export function usePomodoroStats() {
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS);

  // Load stats — no redundant getCurrentUser() call; supabase.js already handles auth
  const loadStats = async () => {
    try {
      const data = await window.database.getStats();
      if (data) setStats(data);
      else setStats(DEFAULT_STATS);
    } catch {
      setStats(DEFAULT_STATS);
    }
  };

  const addSessionTime = async (seconds: number, title: string, notes: string) => {
    // 🚀 Optimistic update — update UI immediately before the network call
    const today = new Date().toISOString().split('T')[0];
    setStats(prev => ({
      ...prev,
      todayFocusTime: prev.todayFocusTime + seconds,
      sessionsCompleted: prev.sessionsCompleted + 1,
      currentWeekTime: prev.currentWeekTime + seconds,
      history: {
        ...prev.history,
        [today]: {
          total: (prev.history[today]?.total || 0) + seconds,
          entries: [...(prev.history[today]?.entries || []), { title, notes }]
        }
      }
    }));

    // Save in background — don't block the UI
    try {
      await window.database.saveSession(seconds, title, notes);
      // Refresh from server to get authoritative data
      loadStats();
    } catch (err: any) {
      console.error('Save Session Error:', err);
      // Revert on failure
      loadStats();
      throw err;
    }
  };

  return { stats, addSessionTime, loadStats };
}
