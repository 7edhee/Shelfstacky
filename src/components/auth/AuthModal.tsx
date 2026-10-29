import React, { useState } from 'react';
import { User } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { X, UserPlus, LogIn, AlertCircle, ShieldCheck, KeyRound } from 'lucide-react';
import { MonochromeIcon } from '../common/MonochromeIcon';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: User) => void;
  initialMode?: 'login' | 'register';
}

const AVATARS = ['disk', 'gamepad', 'castle', 'flame', 'speaker', 'plasma', 'sparkles', 'zap', 'bot', 'cpu', 'monitor', 'wand'];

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
  const [selectedAvatar, setSelectedAvatar] = useState('disk');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-white border border-[#ADBBDA] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 block-pedestal">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ADBBDA]/60 bg-[#EDE8F5]/60">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-[#3D52A0]" />
            <h2 className="text-base font-extrabold font-sans text-[#1E2548]">
              {mode === 'register' ? 'Create Account (No Email Required)' : 'Sign In to ShelfStacky'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8697C4] hover:text-[#1E2548] hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1.5 mx-6 mt-5 bg-[#EDE8F5] rounded-full border border-[#ADBBDA]/60 text-xs font-sans">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`py-2 rounded-full font-bold transition flex items-center justify-center gap-1.5 ${
              mode === 'register'
                ? 'bg-[#3D52A0] text-white shadow-xs'
                : 'text-[#8697C4] hover:text-[#1E2548]'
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
            className={`py-2 rounded-full font-bold transition flex items-center justify-center gap-1.5 ${
              mode === 'login'
                ? 'bg-[#3D52A0] text-white shadow-xs'
                : 'text-[#8697C4] hover:text-[#1E2548]'
            }`}
          >
            <LogIn className="w-3.5 h-3.5" />
            Sign In
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-2.5 p-3 bg-[#EDE8F5] border border-[#ADBBDA] rounded-2xl text-[11px] font-sans text-[#3D52A0] font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#3D52A0]" />
            <span>Zero email collection. Pure username + password authentication for retro privacy.</span>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-xs font-sans text-red-600 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Username */}
          <div className="space-y-1.5">
            <label className="text-xs font-sans font-semibold text-[#1E2548]">
              Username <span className="text-[#3D52A0]">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-[#8697C4] font-sans text-xs">@</span>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="commander_keen"
                className="w-full pl-8 pr-3.5 py-2.5 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
                required
                autoFocus
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-sans font-semibold text-[#1E2548]">
              Custom Password <span className="text-[#3D52A0]">*</span>
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              required
            />
          </div>

          {mode === 'register' && (
            <>
              {/* Optional Display Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-sans font-semibold text-[#1E2548]">Display Name (Optional)</label>
                <input
                  type="text"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Billy Blaze"
                  className="w-full px-3.5 py-2.5 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
                />
              </div>

              {/* Avatar Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-sans font-bold text-[#1E2548]">Retro Monochrome Avatar</label>
                <div className="flex flex-wrap gap-2 p-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-2xl">
                  {AVATARS.map(avatar => (
                    <button
                      key={avatar}
                      type="button"
                      onClick={() => {
                        setSelectedAvatar(avatar);
                        pcSpeaker.beep(700, 20, 0.1);
                      }}
                      className={`w-9 h-9 flex items-center justify-center rounded-xl transition ${
                        selectedAvatar === avatar
                          ? 'bg-white border-2 border-[#3D52A0] text-[#3D52A0] scale-110 shadow-xs'
                          : 'hover:bg-white/60 text-[#8697C4] hover:text-[#3D52A0]'
                      }`}
                      title={avatar}
                    >
                      <MonochromeIcon name={avatar} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full mt-2 py-3 bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-sm font-bold rounded-full transition shadow-md shadow-[#3D52A0]/25 active:scale-[0.98]"
          >
            {mode === 'register' ? 'CREATE RETRO ACCOUNT' : 'SIGN IN'}
          </button>
        </form>
      </div>
    </div>
  );
};
