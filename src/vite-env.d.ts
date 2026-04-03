/// <reference types="vite/client" />

interface User {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
}

interface SessionEntry {
  title: string;
  notes: string;
  id?: string;
  completed_at?: string;
}

interface HistoryDay {
  total: number;
  entries: SessionEntry[];
}

interface DatabaseAPI {
  // Auth
  signUp: (username: string, email: string, password: string) => Promise<User>;
  signIn: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  getCurrentUser: () => Promise<User | null>;
  updateProfile: (id: string, updates: Partial<User>) => Promise<any>;
  deleteAccount: (userId: string) => Promise<void>;
  
  // Data
  saveSession: (seconds: number, title: string, notes: string) => Promise<any>;
  getStats: () => Promise<{
    todayFocusTime: number;
    sessionsCompleted: number;
    history: Record<string, HistoryDay>;
    currentWeekTime: number;
    growthPercentage: number;
  } | null>;
  getAllSessions: () => Promise<Record<string, HistoryDay>>;
}

interface Window {
  database: DatabaseAPI;
}


