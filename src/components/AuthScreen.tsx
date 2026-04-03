import React, { useState } from 'react';
import { Mail, User, Lock, UserPlus, LogIn, Loader2 } from 'lucide-react';
import { cn } from '../lib/utils';
import tomatoUrl from '../assets/tomato.png';

interface AuthScreenProps {
  onSuccess: (user: any) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [username, setUsername] = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim())    { setError('Email is required.');    return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (mode === 'signup' && !username.trim()) { setError('Username is required.'); return; }
    setLoading(true);
    setError(null);

    try {
      let user;
      if (mode === 'signin') {
        user = await window.database.signIn(email.trim(), password);
      } else {
        user = await window.database.signUp(username.trim(), email.trim(), password);
      }
      onSuccess(user);
    } catch (err: any) {
      setError(err.message || 'An authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden text-[#241510] bg-[#fff9f2] flex flex-col items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,#ffffff_0%,transparent_40%),radial-gradient(circle_at_85%_100%,#fdeede_0%,transparent_40%)]" />

      <div className="z-10 w-full max-w-sm flex flex-col items-center">
        {/* Branding */}
        <div className="mb-8 flex flex-col items-center animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="w-32 h-32 mb-4 drop-shadow-[0_20px_40px_rgba(192,50,38,0.3)]">
            <img src={tomatoUrl} alt="Pomodoro" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-4xl font-black tracking-[-0.05em] uppercase text-[#241510] flex items-center gap-2">
            Pomodoro <span className="text-[#c03226]">Native</span>
          </h1>
          <div className="h-1.5 w-16 bg-[#c03226] rounded-full mt-4 opacity-20" />
        </div>

        {/* Auth Card */}
        <div className="glass-panel-heavy w-full p-8 rounded-[2.5rem] shadow-[0_32px_120px_rgba(36,21,16,0.08)] animate-in fade-in zoom-in-95 duration-700">
          <h2 className="text-2xl font-black text-[#241510] mb-5 leading-tight">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h2>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-[0.7rem] font-bold animate-in slide-in-from-top-2">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username — signup only */}
            {mode === 'signup' && (
              <div className="space-y-1 animate-in slide-in-from-top-2 duration-300">
                <label className="text-[0.6rem] uppercase font-black tracking-widest text-[#241510]/40 ml-4">Username</label>
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-[#241510]/20" size={18} />
                  <input
                    required
                    type="text"
                    placeholder="your_username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full h-12 bg-black/5 rounded-xl pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#e85a42]/20 text-[#241510] font-medium transition-all text-sm shadow-inner"
                  />
                </div>
              </div>
            )}

            {/* Email — both modes */}
            <div className="space-y-1">
              <label className="text-[0.6rem] uppercase font-black tracking-widest text-[#241510]/40 ml-4">Email</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-[#241510]/20" size={18} />
                <input
                  required
                  type="email"
                  placeholder="you@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 bg-black/5 rounded-xl pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#e85a42]/20 text-[#241510] font-medium transition-all text-sm shadow-inner"
                />
              </div>
            </div>

            {/* Password — both modes */}
            <div className="space-y-1">
              <label className="text-[0.6rem] uppercase font-black tracking-widest text-[#241510]/40 ml-4">Password</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[#241510]/20" size={18} />
                <input
                  required
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 bg-black/5 rounded-xl pl-12 pr-6 focus:outline-none focus:ring-2 focus:ring-[#e85a42]/20 text-[#241510] font-medium transition-all text-sm shadow-inner"
                />
              </div>
            </div>

            <button
              disabled={loading}
              className={cn(
                'w-full h-14 btn-premium-red rounded-[2rem] text-white font-black tracking-wide flex items-center justify-center gap-3 transition-transform active:scale-95 disabled:opacity-50 mt-4 shadow-xl shadow-[#c03226]/20'
              )}
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : mode === 'signin' ? <LogIn size={18} /> : <UserPlus size={18} />}
              {mode === 'signin' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#241510]/5 flex items-center justify-center gap-2">
            <p className="text-[#241510]/30 text-[0.6rem] font-bold uppercase tracking-widest">
              {mode === 'signin' ? 'No account?' : 'Have an account?'}
            </p>
            <button
              type="button"
              onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); }}
              className="text-[#c03226] hover:text-[#e85a42] font-black text-xs transition-colors"
            >
              {mode === 'signin' ? 'Sign Up' : 'Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
