import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Data stored in OS-specific user data directory for persistence
const dbPath = path.join(app.getPath('userData'), 'pomodoro_data.db');
const db = new Database(dbPath);

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    duration_seconds INTEGER NOT NULL,
    completed_at DATETIME DEFAULT (datetime('now', 'localtime')),
    mode TEXT DEFAULT 'focus',
    title TEXT,
    notes TEXT
  );
`);

/**
 * DATABASE OPERATIONS & ANALYTICS
 */

export const saveSession = (seconds, title, notes) => {
  const stmt = db.prepare('INSERT INTO sessions (duration_seconds, title, notes) VALUES (?, ?, ?)');
  return stmt.run(seconds, title, notes);
};

export const getStats = () => {
  // 1. Today's Total Focus Time
  const todaySeconds = db.prepare(`
    SELECT SUM(duration_seconds) as total
    FROM sessions 
    WHERE DATE(completed_at) = DATE('now', 'localtime')
  `).get().total || 0;

  // 2. Total Sessions Completed Today
  const totalSessions = db.prepare(`
    SELECT COUNT(*) as count
    FROM sessions 
    WHERE DATE(completed_at) = DATE('now', 'localtime')
  `).get().count || 0;

  // 3. Weekly Productivity (Last 7 Days for Calendar & Log)
  const history = {};
  const past7DaysRows = db.prepare(`
    SELECT DATE(completed_at) as day, SUM(duration_seconds) as total, 
           GROUP_CONCAT(COALESCE(title, 'Untitled') || '::' || COALESCE(notes, ''), '|||') as entries
    FROM sessions 
    WHERE completed_at >= DATE('now', '-7 days', 'localtime')
    GROUP BY day
  `).all();
  
  past7DaysRows.forEach(row => {
    history[row.day] = {
      total: row.total,
      entries: row.entries ? row.entries.split('|||').map(e => {
        const [title, notes] = e.split('::');
        return { title, notes };
      }) : []
    };
  });

  // 4. Weekly Total & Growth
  const currentWeekTime = db.prepare(`
    SELECT SUM(duration_seconds) as total
    FROM sessions 
    WHERE STRFTIME('%W', completed_at) = STRFTIME('%W', 'now', 'localtime')
  `).get().total || 0;

  const lastWeekTime = db.prepare(`
    SELECT SUM(duration_seconds) as total
    FROM sessions 
    WHERE STRFTIME('%W', completed_at) = (STRFTIME('%W', 'now', 'localtime', '-7 days'))
  `).get().total || 1; // 1 to avoid division by zero

  const growthPercentage = ((currentWeekTime - lastWeekTime) / lastWeekTime) * 100;

  return {
    todayFocusTime: todaySeconds,
    sessionsCompleted: totalSessions, // For current day
    history,
    currentWeekTime,
    growthPercentage
  };
};
