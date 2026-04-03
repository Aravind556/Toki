import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Supabase from './supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 600,
    height: 800,
    minHeight: 700,
    minWidth: 400,
    title: 'Pomodoro',
    icon: path.join(__dirname, '../build-assets/icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#fff9f2',
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// ─── Auth ──────────────────────────────────────────────────────────────────
ipcMain.handle('auth-sign-up',    async (_, username, email, password) => Supabase.signUp(username, email, password));
ipcMain.handle('auth-sign-in',    async (_, email, password)           => Supabase.signIn(email, password));
ipcMain.handle('auth-sign-out',   async ()                             => Supabase.signOut());
ipcMain.handle('auth-get-user',   async ()                             => Supabase.getCurrentUser());
ipcMain.handle('update-profile',  async (_, id, updates)              => Supabase.updateProfile(id, updates));
ipcMain.handle('delete-account',  async (_, userId)                   => Supabase.deleteAccount(userId));

// ─── Data ──────────────────────────────────────────────────────────────────
ipcMain.handle('save-session',    async (_, seconds, title, notes)    => Supabase.saveSession(seconds, title, notes));
ipcMain.handle('get-stats',       async ()                             => Supabase.getStats());
ipcMain.handle('get-all-sessions',async ()                             => Supabase.getAllSessions());

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
