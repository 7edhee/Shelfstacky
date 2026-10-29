import React from 'react';
import { User } from '../types';
import { pcSpeaker } from '../services/audio';
import { MonochromeIcon } from './common/MonochromeIcon';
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
  return (
    <header className="sticky top-0 z-40 w-full bg-[#EDE8F5]/90 backdrop-blur-md border-b border-[#ADBBDA]/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Brand Logo - Styled like Shopify Editions badge in reference image */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => {
                setActiveTab('library');
                pcSpeaker.keyClick();
              }}
              className="flex items-center gap-2 group text-left cursor-pointer"
            >
              <div className="w-7 h-7 rounded-full border border-[#3D52A0]/40 flex items-center justify-center font-bold text-xs text-[#3D52A0] group-hover:bg-[#3D52A0] group-hover:text-white transition">
                x86
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-extrabold text-sm tracking-tight text-[#1E2548]">
                  ShelfStacky
                </span>
                <span className="text-[11px] text-[#8697C4] font-bold hidden sm:inline">
                  Winter '26
                </span>
              </div>
            </button>

            {/* Quick Action link */}
            <button
              onClick={() => {
                setActiveTab('runner');
                pcSpeaker.keyClick();
              }}
              className="hidden lg:inline text-xs font-medium text-[#3D52A0] underline underline-offset-4 hover:text-[#1E2548] ml-2 transition"
            >
              Launch Runner
            </button>
          </div>

          {/* Search Box - Clean white with periwinkle focus ring */}
          <div className="hidden md:flex items-center flex-1 max-w-xs mx-3">
            <div className="relative w-full">
              <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#8697C4]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="w-full pl-8 pr-10 py-1.5 bg-white/90 border border-[#ADBBDA]/70 rounded-full text-xs text-[#1E2548] placeholder:text-[#8697C4] focus:outline-none focus:border-[#7091E6] focus:ring-2 focus:ring-[#7091E6]/20 transition shadow-xs"
              />
              <button
                type="button"
                onClick={() => searchInputRef.current?.focus()}
                className="absolute right-2.5 top-2 px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]/60 hover:bg-[#ADBBDA]/40 transition"
                title="Press '/' to focus search"
              >
                /
              </button>
            </div>
          </div>

          {/* Clean Navigation Links - Exactly matching reference top menu style */}
          <nav className="hidden lg:flex items-center gap-1.5 text-xs font-medium text-[#3D52A0]">
            {[
              { id: 'library', label: 'Templates', icon: BookOpen },
              { id: 'runner', label: 'Runner', icon: Terminal },
              { id: 'collections', label: 'Collections', icon: Folder },
              { id: 'config', label: 'dosbox.conf', icon: Sliders },
              { id: 'cloudflare', label: 'Cloud & Edge', icon: Cloud }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    pcSpeaker.keyClick();
                  }}
                  className={`px-3 py-1.5 rounded-full transition ${
                    isActive
                      ? 'bg-[#3D52A0] text-white font-semibold shadow-xs'
                      : 'hover:bg-white/80 text-[#1E2548]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Keyboard Shortcuts Button */}
            <button
              onClick={onOpenShortcuts}
              className="p-1.5 rounded-full border border-[#ADBBDA]/80 bg-white/80 text-[#3D52A0] hover:bg-white transition"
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
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#3D52A0] hover:bg-[#324382] text-white text-xs font-semibold rounded-full transition shadow-sm active:scale-95"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload Code</span>
            </button>

            {/* User Account / Auth */}
            {currentUser ? (
              <div className="flex items-center gap-1.5 pl-2 border-l border-[#ADBBDA]/60">
                <button
                  onClick={() => setActiveTab('collections')}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-white/90 hover:bg-white border border-[#ADBBDA] rounded-full cursor-pointer transition text-xs text-[#1E2548]"
                  title="My Profile & Collections"
                >
                  <MonochromeIcon name={currentUser.avatar} className="w-3.5 h-3.5 text-[#3D52A0]" />
                  <span className="font-bold hidden sm:inline">
                    @{currentUser.username}
                  </span>
                </button>

                <button
                  onClick={onLogout}
                  className="p-1.5 text-[#8697C4] hover:text-red-500 rounded-full transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 pl-2 border-l border-[#ADBBDA]/60">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-2.5 py-1 text-xs font-medium text-[#3D52A0] hover:text-[#1E2548] transition"
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="px-3 py-1 text-xs font-medium bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] rounded-full transition shadow-xs"
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="flex lg:hidden items-center justify-around py-2 border-t border-[#ADBBDA]/50 text-xs font-medium text-[#3D52A0] overflow-x-auto">
          {[
            { id: 'library', label: 'Templates' },
            { id: 'runner', label: 'Runner' },
            { id: 'collections', label: 'Collections' },
            { id: 'config', label: 'dosbox.conf' },
            { id: 'cloudflare', label: 'Cloud' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-1 rounded-full ${
                activeTab === t.id ? 'bg-[#3D52A0] text-white font-semibold' : 'hover:bg-white/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
};
