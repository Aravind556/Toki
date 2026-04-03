import React, { useState, useEffect } from 'react';
import { User as UserIcon, Book, Settings, LogOut, Save, Loader2, Calendar, Trash2, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/utils';

interface AccountPageProps {
  user: any;
  onClose: () => void;
  onLogout: () => void;
  onUpdate: (user: any) => void;
}

const AccountPage: React.FC<AccountPageProps> = ({ user, onClose, onLogout, onUpdate }) => {
  const [tab, setTab] = useState<'journal' | 'profile'>('journal');
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [history, setHistory] = useState<any>({});
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    window.database.getAllSessions().then(data => {
      setHistory(data);
      setLoadingHistory(false);
    });
  }, []);

  const handleUpdateProfile = async () => {
    setIsUpdating(true);
    try {
      await window.database.updateProfile(user.id, { full_name: fullName });
      onUpdate({ ...user, full_name: fullName });
    } catch (err) {
      console.error(err);
      alert('Failed to update profile.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      return;
    }

    setIsDeleting(true);
    try {
      await window.database.deleteAccount(user.id);
      onLogout(); // Log out after deletion
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to delete account. Ensure SUPABASE_SERVICE_KEY is set in your .env');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatMins = (seconds: number) => Math.floor(seconds / 60);
  const historyDays = Object.keys(history).sort((a, b) => b.localeCompare(a));

  return (
    <div className="absolute inset-0 z-[60] bg-[#fff9f2] flex flex-col md:flex-row overflow-hidden animate-in fade-in duration-500">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-80 bg-white/40 border-r border-[#241510]/5 flex flex-col p-10 backdrop-blur-md">
        <div className="flex items-center gap-4 mb-16">
          <div className="w-14 h-14 bg-gradient-to-br from-[#e85a42] to-[#c03226] rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-[#e85a42]/20 uppercase">
            {fullName?.[0] || user?.email?.[0]}
          </div>
          <div className="overflow-hidden">
             <h2 className="font-black text-xl text-[#241510] truncate">{fullName || 'Focus User'}</h2>
             <p className="text-xs font-bold text-[#241510]/30 truncate uppercase tracking-widest">{user?.email}</p>
          </div>
        </div>

        <nav className="space-y-3 flex-1">
          <button 
            onClick={() => setTab('journal')}
            className={cn("w-full flex items-center gap-4 p-5 rounded-2xl font-bold transition-all", tab === 'journal' ? "bg-white text-[#241510] shadow-sm" : "hover:bg-white/50 text-[#241510]/40")}
          >
            <Book size={20} /> Focus Journal
          </button>
          <button 
            onClick={() => setTab('profile')}
            className={cn("w-full flex items-center gap-4 p-5 rounded-2xl font-bold transition-all", tab === 'profile' ? "bg-white text-[#241510] shadow-sm" : "hover:bg-white/50 text-[#241510]/40")}
          >
            <Settings size={20} /> Identity
          </button>
        </nav>

        <div className="pt-10 mt-10 border-t border-[#241510]/5 flex flex-col gap-4">
          <button onClick={onLogout} className="w-full flex items-center gap-4 p-5 rounded-2xl font-bold text-[#c03226] hover:bg-red-50 transition-all">
            <LogOut size={20} /> Logout
          </button>
          <button onClick={onClose} className="w-full p-5 rounded-2xl font-black uppercase tracking-widest text-[#241510]/20 hover:text-[#241510]/40 transition-colors text-xs">
            Return to App
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-12 md:p-24 bg-[radial-gradient(circle_at_15%_0%,#ffffff_0%,transparent_40%)]">
        {tab === 'journal' ? (
          <div className="max-w-3xl animate-in fade-in slide-in-from-right-4 duration-500">
            <h1 className="text-[3.5rem] font-black text-[#241510] leading-none tracking-tight mb-4 tracking-tighter">Your Progress</h1>
            <p className="text-lg font-medium text-[#241510]/40 mb-16 uppercase tracking-[0.2em] text-sm">Productivity Architecture</p>

            {loadingHistory ? (
              <div className="flex flex-col items-center justify-center h-64 text-[#241510]/20 gap-4">
                <Loader2 className="animate-spin" size={48} />
                <p className="font-bold tracking-widest uppercase text-xs">Fetching Journal...</p>
              </div>
            ) : historyDays.length === 0 ? (
               <div className="h-64 flex flex-col items-center justify-center text-[#241510]/10 gap-6">
                <Calendar size={100} />
                <p className="font-black text-3xl uppercase tracking-tighter">Journal is Empty</p>
              </div>
            ) : (
              <div className="space-y-12">
                {historyDays.map(day => (
                  <div key={day} className="relative pl-10 border-l-2 border-[#241510]/5">
                    <div className="absolute top-1 -left-[7px] w-[14px] h-[14px] rounded-full bg-[#e85a42] border-[3px] border-white shadow-sm" />
                    <div className="flex justify-between items-end mb-6">
                       <h3 className="text-2xl font-black text-[#241510]">{new Date(day).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</h3>
                       <p className="font-bold text-[#241510]/40 uppercase tracking-widest text-[0.7rem]">{formatMins(history[day].total)}m total focusing</p>
                    </div>
                    <div className="grid grid-cols-1 gap-4">
                       {history[day].entries.map((entry: any, i: number) => (
                          <div key={i} className="glass-panel p-6 bg-white rounded-3xl border border-white/60 hover:shadow-xl hover:shadow-[#241510]/5 transition-all group">
                             <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-xl text-[#241510]">{entry.title}</h4>
                                <span className="text-[10px] font-black text-[#241510]/20 uppercase tracking-widest">{new Date(entry.completed_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                             </div>
                             {entry.notes && <p className="text-[#241510]/50 font-medium leading-relaxed italic">{entry.notes}</p>}
                          </div>
                       ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-xl animate-in fade-in slide-in-from-right-4 duration-500">
            <h1 className="text-[3.5rem] font-black text-[#241510] leading-none tracking-tight mb-4 tracking-tighter">Your Identity</h1>
            <p className="text-lg font-medium text-[#241510]/40 mb-16 uppercase tracking-[0.2em] text-sm">Personalize Experience</p>

            <div className="space-y-10">
              <div className="space-y-4">
                 <label className="text-[0.7rem] uppercase font-black tracking-[0.2em] text-[#241510]/40 ml-4">Full Name / Username</label>
                 <div className="relative">
                    <UserIcon className="absolute left-6 top-1/2 -translate-y-1/2 text-[#241510]/20" size={20} />
                    <input 
                      type="text" 
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-16 bg-white rounded-2xl pl-16 pr-8 focus:outline-none focus:ring-4 focus:ring-[#e85a42]/10 text-[#241510] font-bold text-lg shadow-sm"
                      placeholder="What should we call you?"
                    />
                 </div>
              </div>

              <div className="space-y-2">
                 <label className="text-[0.7rem] uppercase font-black tracking-[0.15em] text-[#241510]/30 ml-4">Email Address</label>
                 <div className="h-16 bg-[#241510]/5 rounded-2xl flex items-center px-8 text-[#241510]/40 font-bold italic text-sm">
                   {user?.email}
                 </div>
                 <p className="text-[0.6rem] text-[#241510]/20 font-bold uppercase tracking-wider ml-4">Managed by Cloud Auth</p>
              </div>

              <button 
                onClick={handleUpdateProfile}
                disabled={isUpdating || fullName === user.full_name}
                className="btn-premium-red w-full h-16 rounded-2xl text-white font-black flex items-center justify-center gap-3 disabled:opacity-30 disabled:grayscale transition-all shadow-lg shadow-[#e85a42]/20"
              >
                {isUpdating ? <Loader2 size={24} className="animate-spin" /> : <Save size={24} />}
                Save Changes
              </button>

              <div className="pt-20 mt-20 border-t border-[#241510]/5">
                <h3 className="text-xl font-black text-[#241510] mb-2">Danger Zone</h3>
                <p className="text-sm font-medium text-[#241510]/40 mb-8 border-l-4 border-red-500/20 pl-4">Deleting your account is permanent. All focus sessions, journals, and profile data will be incinerated immediately.</p>
                
                {!showDeleteConfirm ? (
                  <button 
                    onClick={() => setShowDeleteConfirm(true)}
                    className="w-full h-16 rounded-2xl bg-white border-2 border-red-100 text-[#c03226] font-black flex items-center justify-center gap-3 hover:bg-red-50 transition-all"
                  >
                    <Trash2 size={24} />
                    Delete My Account
                  </button>
                ) : (
                  <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-red-50 p-6 rounded-3xl border border-red-100 flex items-start gap-4 shadow-sm">
                      <AlertTriangle className="text-[#c03226] shrink-0 mt-1" size={24} />
                      <div>
                        <p className="font-bold text-[#c03226] text-lg mb-1">Confirm Final Deletion</p>
                        <p className="text-sm font-medium text-red-900/60 leading-tight">This action cannot be undone. Are you absolutely certain?</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                       <button 
                        onClick={handleDeleteAccount}
                        disabled={isDeleting}
                        className="flex-1 h-14 bg-[#c03226] rounded-2xl text-white font-black flex items-center justify-center gap-3 shadow-lg shadow-[#c03226]/20 transition-all active:scale-95"
                      >
                        {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
                        Yes, Permanently Delete
                      </button>
                      <button 
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 h-14 bg-white rounded-2xl text-[#241510]/40 font-black flex items-center justify-center border border-[#241510]/5 hover:bg-[#241510]/5 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AccountPage;
