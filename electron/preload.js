const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('database', {
  // Auth
  signUp:        (username, email, password) => ipcRenderer.invoke('auth-sign-up', username, email, password),
  signIn:        (email, password)           => ipcRenderer.invoke('auth-sign-in', email, password),
  signOut:       ()                          => ipcRenderer.invoke('auth-sign-out'),
  getCurrentUser:()                          => ipcRenderer.invoke('auth-get-user'),
  updateProfile: (id, updates)              => ipcRenderer.invoke('update-profile', id, updates),
  deleteAccount: (userId)                   => ipcRenderer.invoke('delete-account', userId),

  // Data
  saveSession:    (seconds, title, notes)   => ipcRenderer.invoke('save-session', seconds, title, notes),
  getStats:       ()                         => ipcRenderer.invoke('get-stats'),
  getAllSessions: ()                          => ipcRenderer.invoke('get-all-sessions'),
});
