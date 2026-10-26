import React, { useState } from 'react';
import { User } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { X, UserPlus, LogIn, AlertCircle, CheckCircle, ShieldCheck, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  initialMode?: 'login' | 'register';
}

const AVATARS = ['💾', '🕹️', '🏰', '🔥', '🔊', '🌀', '✨', '⚡', '🤖', '👾', '💻', '🧙'];

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'register'
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('💾');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      const result = StorageService.register(username, password, displayName, selectedAvatar);
      if (result.success && result.user) {
        pcSpeaker.fanfare();
        onAuthSuccess(result.user);
        onClose();
      } else {
        setError(result.error || 'Registration failed.');
        pcSpeaker.errorBeep();
      }
    } else {
      const result = StorageService.login(username, password);
      if (result.success && result.user) {
        pcSpeaker.beep(950, 60, 0.15);
        onAuthSuccess(result.user);
        onClose();
      } else {
        setError(result.error || 'Login failed.');
        pcSpeaker.errorBeep();
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-750 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base font-bold font-mono text-zinc-100">
              {mode === 'register' ? 'Create Account (No Email Required)' : 'Sign In to DOSBox Studio'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1.5 m-4 bg-zinc-950 rounded-lg border border-zinc-800 text-xs font-mono">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 rounded-md font-bold transition flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'bg-emerald-600 text-zinc-950 shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Create Account
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`py-2 rounded-md font-bold transition flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-emerald-600 text-zinc-950 shadow'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
          <div className="flex items-center gap-2 p-2.5 bg-emerald-950/40 border border-emerald-800/40 rounded-lg text-[11px] font-mono text-emerald-300">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>Zero email collection. Pure username + password authentication for retro privacy.</span>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2 text-xs font-mono text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-zinc-300">
              Username <span className="text-emerald-400">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-zinc-500 font-mono text-xs">@</span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="commander_keen"
                className="w-full pl-8 pr-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
                required
                autoFocus
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-zinc-300">
              Custom Password <span className="text-emerald-400">*</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
              required
            />
          </div>

          {mode === 'register' && (
            <>
              {/* Optional Display Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-zinc-300">Display Name (Optional)</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Billy Blaze"
                  className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Avatar Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-zinc-300">Retro Avatar</label>
                <div className="flex flex-wrap gap-2 p-2 bg-zinc-950 border border-zinc-800 rounded-lg">
                  {AVATARS.map(avatar => (
                    <button
                      key={avatar}
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(avatar);
                        pcSpeaker.beep(700, 20, 0.1);
                      }}
                      className={`w-9 h-9 flex items-center justify-center text-lg rounded-md transition ${
                        selectedAvatar === avatar
                          ? 'bg-emerald-600/30 border border-emerald-500 scale-110 shadow'
                          : 'hover:bg-zinc-800'
                      }`}
                    >
                      {avatar}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-sm font-bold rounded-lg transition shadow-lg shadow-emerald-950/40 active:scale-[0.98]"
          >
            {mode === 'register' ? 'CREATE RETRO ACCOUNT' : 'SIGN IN'}
          </button>
        </form>
      </div>
    </div>
  );
};
