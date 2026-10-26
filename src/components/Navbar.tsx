import React from 'react';
import { User } from '../types';
import { pcSpeaker } from '../services/audio';
import { 
  Terminal, 
  Upload, 
  Folder, 
  Sliders, 
  Cloud, 
  LogOut, 
  Search,
  BookOpen,
  Keyboard
} from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  activeTab: 'library' | 'runner' | 'collections' | 'config' | 'cloudflare';
  setActiveTab: (tab: 'library' | 'runner' | 'collections' | 'config' | 'cloudflare') => void;
  onOpenUpload: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onLogout: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  onOpenShortcuts: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activeTab,
  setActiveTab,
  onOpenUpload,
  onOpenAuth,
  onLogout,
  searchQuery,
  setSearchQuery,
  searchInputRef,
  onOpenShortcuts
}) => {
  const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);

  return (
    <header className="sticky top-0 z-40 w-full bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-3">
          {/* Brand Logo - Minimal & Clean */}
          <div 
            onClick={() => {
              setActiveTab('library');
              pcSpeaker.keyClick();
            }}
            className="flex items-center gap-2.5 cursor-pointer group shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:border-emerald-500/40 transition">
              <span className="text-base">💾</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-bold text-sm tracking-wide text-zinc-100">
                  DOSBOX<span className="text-emerald-400">STUDIO</span>
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-850 text-zinc-400 border border-zinc-800 hidden sm:inline">
                  C / C++ / C#
                </span>
              </div>
            </div>
          </div>

          {/* Clean Search Input with Shortcut Badge */}
          <div className="hidden md:flex items-center flex-1 max-w-sm mx-4">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-zinc-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search templates, Mode 13h, 3D, C#..."
                className="w-full pl-8 pr-12 py-1.5 bg-zinc-900/90 border border-zinc-800 rounded-lg text-xs font-mono text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-emerald-500/40 transition"
              />
              <button
                type="button"
                onClick={() => searchInputRef.current?.focus()}
                className="absolute right-2 top-2 px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-400 border border-zinc-700/60 hover:text-zinc-200"
                title="Press '/' to focus search"
              >
                /
              </button>
            </div>
          </div>

          {/* Minimal Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 font-mono text-xs">
            {[
              { id: 'library', label: 'Templates', icon: BookOpen, shortcut: '1' },
              { id: 'runner', label: 'DOS Runner', icon: Terminal, shortcut: '2' },
              { id: 'collections', label: 'Collections', icon: Folder, shortcut: '3' },
              { id: 'config', label: 'dosbox.conf', icon: Sliders, shortcut: '4' },
              { id: 'cloudflare', label: 'Edge & Cloud', icon: Cloud, shortcut: '5' }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    pcSpeaker.keyClick();
                  }}
                  className={`px-3 py-1.5 rounded-md transition flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-zinc-850 text-zinc-100 font-semibold border border-zinc-750 shadow-xs'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                  title={`Switch to ${tab.label} (Press ${tab.shortcut})`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Keyboard Shortcuts Button */}
            <button
              onClick={onOpenShortcuts}
              className="p-1.5 rounded-lg border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition"
              title="Keyboard Shortcuts (?)"
            >
              <Keyboard className="w-4 h-4" />
            </button>

            {/* Upload Code Button */}
            <button
              onClick={() => {
                pcSpeaker.keyClick();
                onOpenUpload();
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-semibold rounded-lg transition"
              title={`Upload code (${isMac ? '⌘' : 'Ctrl'}+U)`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload</span>
            </button>

            {/* User Account / Auth */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 pl-2 border-l border-zinc-800">
                <button
                  onClick={() => setActiveTab('collections')}
                  className="flex items-center gap-1.5 px-2 py-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg cursor-pointer transition text-xs font-mono"
                  title="My Collections"
                >
                  <span className="text-sm">{currentUser.avatar}</span>
                  <span className="text-zinc-300 font-medium hidden sm:inline">
                    @{currentUser.username}
                  </span>
                </button>

                <button
                  onClick={onLogout}
                  className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-zinc-900 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 pl-2 border-l border-zinc-800">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-2.5 py-1 text-xs font-mono text-zinc-400 hover:text-zinc-200 rounded-md transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-2.5 py-1 text-xs font-mono bg-zinc-850 hover:bg-zinc-800 text-zinc-200 border border-zinc-750 rounded-md transition"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-zinc-850 text-xs font-mono text-zinc-400 overflow-x-auto">
          {[
            { id: 'library', label: 'Templates' },
            { id: 'runner', label: 'DOS Runner' },
            { id: 'collections', label: 'Collections' },
            { id: 'config', label: 'dosbox.conf' },
            { id: 'cloudflare', label: 'Cloud' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-2 py-1 rounded ${activeTab === t.id ? 'text-emerald-400 font-bold bg-zinc-900' : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
