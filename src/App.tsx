import React, { useState, useEffect, useRef } from 'react';
import { Snippet, User } from './types';
import { StorageService } from './services/storage';
import { pcSpeaker } from './services/audio';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DosboxScreen } from './components/dosbox/DosboxScreen';
import { CodeEditor } from './components/snippets/CodeEditor';
import { SnippetCard } from './components/snippets/SnippetCard';
import { UploadModal } from './components/snippets/UploadModal';
import { AuthModal } from './components/auth/AuthModal';
import { CollectionManager } from './components/collections/CollectionManager';
import { BookmarkModal } from './components/collections/BookmarkModal';
import { DosboxConfGenerator } from './components/config/DosboxConfGenerator';
import { CloudflareEdgePanel } from './components/cloudflare/CloudflareEdgePanel';
import { LegalModal } from './components/legal/LegalModal';
import { ShortcutsModal } from './components/shortcuts/ShortcutsModal';
import Stepper, { Step } from './Stepper';
import TearTicket from './TearTicket';
import { MonochromeIcon } from './components/common/MonochromeIcon';
import { LanguageIcon } from './components/common/LanguageIcon';
import { 
  Terminal, 
  Sparkles, 
  Filter, 
  CheckCircle2, 
  Code2, 
  Sliders, 
  ChevronRight, 
  Keyboard, 
  HardDrive, 
  Play, 
  Ticket, 
  Download 
} from 'lucide-react';

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState<'library' | 'runner' | 'collections' | 'config' | 'cloudflare'>('library');
  const [currentUser, setCurrentUser] = useState<User | null>(() => StorageService.getCurrentUser());
  const [snippets, setSnippets] = useState<Snippet[]>(() => StorageService.getAllSnippets());

  // Active Selected Snippet for Details & Runner
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(() => {
    const all = StorageService.getAllSnippets();
    return all[0] || null;
  });
  const [runningSnippet, setRunningSnippet] = useState<Snippet | null>(() => {
    const all = StorageService.getAllSnippets();
    return all[1] || all[0] || null;
  });

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'recent' | 'forks'>('popular');

  // Input ref for global shortcut focus
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('register');
  const [bookmarkSnippet, setBookmarkSnippet] = useState<Snippet | null>(null);
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalDefaultTab, setLegalDefaultTab] = useState<'privacy' | 'terms'>('privacy');
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);

  // Onboarding Stepper (accessible via Setup Wizard button)
  const [showWelcomeStepper, setShowWelcomeStepper] = useState<boolean>(false);
  const [stepperName, setStepperName] = useState<string>('');

  // Ticket modal state (rendered after executing stepper code)
  const [showTicketModal, setShowTicketModal] = useState<boolean>(false);
  const [ticket, setTicket] = useState<{ id: string; used: boolean }>({
    id: 'ticket-284619',
    used: false
  });

  const markAsUsed = (ticketId: string) => {
    console.log(`Ticket ${ticketId} marked as used!`);
    setTicket(prev => ({ ...prev, used: true }));
    pcSpeaker.fanfare();
    showToast('Admission ticket torn & marked as used! Workspace fully unlocked.');
  };

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Auth Handlers
  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    showToast(`Signed in as @${user.username}`);
  };

  const handleLogout = () => {
    StorageService.logout();
    setCurrentUser(null);
    pcSpeaker.beep(400, 40, 0.1);
    showToast('Signed out');
  };

  // Run in DOSBox Screen
  const handleRunInDosbox = (snippet: Snippet) => {
    setRunningSnippet(snippet);
    setSelectedSnippet(snippet);
    setActiveTab('runner');
    pcSpeaker.bootChime();
    showToast(`Loaded ${snippet.title} into runner`);
  };

  // Fork Snippet
  const handleForkSnippet = (snippet: Snippet) => {
    if (!currentUser) {
      setAuthInitialMode('register');
      setIsAuthOpen(true);
      return;
    }

    const forked = StorageService.forkSnippet(snippet.id, currentUser);
    if (forked) {
      setSnippets(StorageService.getAllSnippets());
      setSelectedSnippet(forked);
      pcSpeaker.fanfare();
      showToast(`Forked to your personal workspace!`);
    }
  };

  // Upload Code Complete
  const handleSnippetUploaded = (newSnippet: Snippet) => {
    setSnippets(StorageService.getAllSnippets());
    setSelectedSnippet(newSnippet);
    showToast(`"${newSnippet.title}" published`);
  };

  // -------------------------------------------------------------
  // GLOBAL KEYBOARD SHORTCUTS ENGINE
  // -------------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      const isInput = activeElement && (
        activeElement.tagName === 'INPUT' || 
        activeElement.tagName === 'TEXTAREA' || 
        activeElement.tagName === 'SELECT'
      );

      const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
      const isCmdOrCtrl = isMac ? e.metaKey : e.ctrlKey;

      // 1. Cmd+Enter / Ctrl+Enter: Run in DOSBox
      if (isCmdOrCtrl && e.key === 'Enter') {
        e.preventDefault();
        if (selectedSnippet) {
          handleRunInDosbox(selectedSnippet);
        }
        return;
      }

      // 2. Cmd+S / Ctrl+S: Fork snippet
      if (isCmdOrCtrl && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        if (selectedSnippet) {
          handleForkSnippet(selectedSnippet);
        }
        return;
      }

      // 3. Cmd+B / Ctrl+B: Bookmark to collection
      if (isCmdOrCtrl && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        if (selectedSnippet) {
          setBookmarkSnippet(selectedSnippet);
        }
        return;
      }

      // 4. Cmd+U / Ctrl+U: Open upload code modal
      if (isCmdOrCtrl && (e.key === 'u' || e.key === 'U')) {
        e.preventDefault();
        setIsUploadOpen(true);
        return;
      }

      // 5. Cmd+K or '/' to focus search bar
      if ((isCmdOrCtrl && (e.key === 'k' || e.key === 'K')) || (!isInput && e.key === '/')) {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      // 6. '?' to toggle keyboard shortcuts modal
      if (!isInput && e.key === '?') {
        e.preventDefault();
        setIsShortcutsOpen(prev => !prev);
        return;
      }

      // 7. Escape: close modals or blur search
      if (e.key === 'Escape') {
        if (isShortcutsOpen) setIsShortcutsOpen(false);
        else if (showTicketModal) setShowTicketModal(false);
        else if (showWelcomeStepper) setShowWelcomeStepper(false);
        else if (isUploadOpen) setIsUploadOpen(false);
        else if (isAuthOpen) setIsAuthOpen(false);
        else if (bookmarkSnippet) setBookmarkSnippet(null);
        else if (legalModalOpen) setLegalModalOpen(false);
        else if (isInput) (activeElement as HTMLElement).blur();
        return;
      }

      // 8. 1-5 keys when outside text inputs: quick tab switch
      if (!isInput && !isCmdOrCtrl && !e.altKey) {
        if (e.key === '1') { setActiveTab('library'); pcSpeaker.keyClick(); }
        else if (e.key === '2') { setActiveTab('runner'); pcSpeaker.keyClick(); }
        else if (e.key === '3') { setActiveTab('collections'); pcSpeaker.keyClick(); }
        else if (e.key === '4') { setActiveTab('config'); pcSpeaker.keyClick(); }
        else if (e.key === '5') { setActiveTab('cloudflare'); pcSpeaker.keyClick(); }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedSnippet, isShortcutsOpen, isUploadOpen, isAuthOpen, bookmarkSnippet, legalModalOpen, currentUser]);

  // Filter and sort snippets
  const filteredSnippets = snippets.filter(s => {
    const matchesSearch = 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      s.compilerTarget.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLang = selectedLanguage === 'all' || s.language === selectedLanguage;
    const matchesCat = selectedCategory === 'all' || s.category === selectedCategory;

    return matchesSearch && matchesLang && matchesCat;
  }).sort((a, b) => {
    if (sortBy === 'popular') return (b.starsCount || 0) - (a.starsCount || 0);
    if (sortBy === 'forks') return (b.forksCount || 0) - (a.forksCount || 0);
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="min-h-screen bg-[#EDE8F5] text-[#1E2548] flex flex-col font-sans selection:bg-[#3D52A0] selection:text-white">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 bg-white border border-[#ADBBDA] text-[#1E2548] rounded-full shadow-lg font-mono text-xs animate-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-[#3D52A0] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenAuth={(mode) => {
          setAuthInitialMode(mode || 'register');
          setIsAuthOpen(true);
        }}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchInputRef={searchInputRef}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-12">
        {/* TAB 1: LIBRARY & OVERVIEW */}
        {activeTab === 'library' && (
          <div className="space-y-8">
            {/* Clean Hero Header */}
            <div className="bg-white border border-[#ADBBDA]/70 rounded-3xl p-6 sm:p-8 block-pedestal shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDE8F5] border border-[#ADBBDA] text-xs font-mono font-bold text-[#3D52A0]">
                    <Sparkles className="w-3.5 h-3.5 text-[#3D52A0]" />
                    <span>FOUNDATIONAL DOS STACKS (52 ARCHIVES)</span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2548] tracking-tight font-sans">
                    ShelfStacky Foundations Edition
                  </h1>
                  <p className="text-xs sm:text-sm text-[#8697C4] leading-relaxed font-sans font-medium">
                    The curated repository of Mode 13h VGA buffers, 3D wireframe math engines, demoscene shaders, and bare-metal PC speaker routines. Ready to inspect, test, download, and fork.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    onClick={() => {
                      if (selectedSnippet) handleRunInDosbox(selectedSnippet);
                      else setActiveTab('runner');
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-[#3D52A0] hover:bg-[#324382] text-white text-xs font-bold font-sans rounded-full shadow-sm transition active:scale-95 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Launch DOSBox Runner</span>
                  </button>

                  <button
                    onClick={() => setShowWelcomeStepper(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] text-xs font-bold font-sans rounded-full shadow-xs transition active:scale-95 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Setup Workspace</span>
                  </button>

                  <button
                    onClick={() => setShowTicketModal(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] text-xs font-bold font-sans rounded-full shadow-xs transition active:scale-95 cursor-pointer"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>Admission Pass</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3D Cubic Block Pedestals Showcase */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-sans">
                <span className="text-[#1E2548] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#3D52A0]" />
                  FOUNDATIONAL ARCHITECTURES
                </span>
                <span className="text-[#8697C4]">Direct x86 Hardware Ports</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { title: 'Mode 13h VGA', tag: '0xA000:0000', icon: 'palette', desc: 'Direct video RAM buffer', id: 'tpl-mode13h-starter' },
                  { title: '3D Wireframe', tag: 'Matrix Math', icon: 'box', desc: 'Realtime Euler cube', id: 'tpl-3d-cube-c' },
                  { title: 'Raycaster', tag: 'Wolfenstein', icon: 'castle', desc: 'DDA textured walls', id: 'tpl-wolfenstein-raycaster' },
                  { title: 'PIT Speaker', tag: 'Port 0x43', icon: 'speaker', desc: 'Intel 8253 square wave', id: 'tpl-pc-speaker-audio' },
                  { title: 'Retro C#', tag: 'Cosmos Micro', icon: 'zap', desc: 'Bare-metal text memory', id: 'tpl-csharp-retro-kernel' }
                ].map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      const snip = snippets.find(s => s.id === item.id);
                      if (snip) {
                        setSelectedSnippet(snip);
                        pcSpeaker.keyClick();
                      }
                    }}
                    className={`p-4 rounded-2xl cursor-pointer transition-all duration-200 block-pedestal ${
                      selectedSnippet?.id === item.id ? 'ring-2 ring-[#7091E6] border-[#3D52A0]' : 'bg-white border-[#ADBBDA]/70'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-lg bg-[#EDE8F5] border border-[#ADBBDA] flex items-center justify-center text-[#3D52A0]">
                        <MonochromeIcon name={item.icon} className="w-4 h-4 text-[#3D52A0]" />
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]/60 font-bold">
                        {item.tag}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-[#1E2548]">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[#8697C4] mt-0.5 truncate font-medium">
                      {item.desc}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Spotlight Selected Template Card */}
            {selectedSnippet && (
              <div className="p-6 rounded-2xl bg-white border border-[#ADBBDA] block-pedestal shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="space-y-2 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]">
                      SPOTLIGHT TEMPLATE
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                      selectedSnippet.language === 'c'
                        ? 'bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]'
                        : selectedSnippet.language === 'cpp'
                        ? 'bg-[#E0E7FF] text-[#4338CA] border border-[#C7D2FE]'
                        : 'bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]'
                    }`}>
                      <LanguageIcon language={selectedSnippet.language} className="w-3 h-3" />
                      <span>{selectedSnippet.language === 'csharp' ? 'C#' : selectedSnippet.language.toUpperCase()}</span>
                    </span>
                    <span className="text-xs font-mono text-[#8697C4]">
                      {selectedSnippet.compilerTarget}
                    </span>
                    <span className="text-xs font-mono text-[#8697C4]">
                      by @{selectedSnippet.author.username}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border shadow-xs ${
                      selectedSnippet.language === 'c'
                        ? 'bg-[#EDE8F5] text-[#3D52A0] border-[#ADBBDA]'
                        : selectedSnippet.language === 'cpp'
                        ? 'bg-[#E0E7FF] text-[#4338CA] border-[#C7D2FE]'
                        : 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]'
                    }`}>
                      <LanguageIcon language={selectedSnippet.language} className="w-5 h-5" />
                    </div>
                    <h2 className="text-xl font-extrabold font-sans text-[#1E2548] tracking-tight">
                      {selectedSnippet.title}
                    </h2>
                  </div>
                  <p className="text-xs text-[#8697C4] font-medium line-clamp-2 leading-relaxed">
                    {selectedSnippet.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    onClick={() => {
                      pcSpeaker.beep(750, 50, 0.12);
                      StorageService.incrementDownloadCount(selectedSnippet.id);
                      const sourceFile = selectedSnippet.files.find(f => {
                        const lower = f.name.toLowerCase();
                        return lower.endsWith('.c') || lower.endsWith('.cpp') || lower.endsWith('.cs');
                      }) || selectedSnippet.files[0];
                      const blob = new Blob([sourceFile.content], { type: 'text/plain;charset=utf-8' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = sourceFile.name;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                      showToast(`Downloaded ${sourceFile.name}`);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-[#EDE8F5] text-[#1E2548] border border-[#3D52A0]/40 rounded-full text-xs font-sans font-bold transition shadow-xs cursor-pointer active:scale-95"
                    title={`Download source file`}
                  >
                    <Download className="w-3.5 h-3.5 text-[#3D52A0]" />
                    <span>Download {selectedSnippet.language === 'cpp' ? '.CPP' : selectedSnippet.language === 'csharp' ? '.CS' : '.C'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setRunningSnippet(selectedSnippet);
                      setActiveTab('runner');
                      pcSpeaker.keyClick();
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] rounded-full text-xs font-sans font-bold transition shadow-xs cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5 text-[#3D52A0]" />
                    <span>Inspect Code</span>
                  </button>

                  <button
                    onClick={() => handleRunInDosbox(selectedSnippet)}
                    className="flex items-center gap-1.5 px-5 py-2 bg-[#3D52A0] hover:bg-[#324382] text-white rounded-full text-xs font-sans font-bold transition shadow-xs active:scale-95 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Launch in DOSBox</span>
                  </button>
                </div>
              </div>
            )}

            {/* Filter Bar */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Language Filters */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                  <span className="text-xs font-sans font-bold text-[#8697C4] mr-1 flex items-center gap-1">
                    <Filter className="w-3 h-3 text-[#3D52A0]" /> Lang:
                  </span>
                  {[
                    { id: 'all', label: 'All Stacks' },
                    { id: 'c', label: 'C (Turbo C)' },
                    { id: 'cpp', label: 'C++ (DJGPP)' },
                    { id: 'csharp', label: 'C# (Cosmos)' }
                  ].map(lang => (
                    <button
                      key={lang.id}
                      onClick={() => {
                        setSelectedLanguage(lang.id);
                        pcSpeaker.keyClick();
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-sans transition cursor-pointer ${
                        selectedLanguage === lang.id
                          ? 'bg-[#3D52A0] text-white font-bold shadow-xs'
                          : 'bg-white hover:bg-[#EDE8F5] text-[#8697C4] border border-[#ADBBDA]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                {/* Sort selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-sans text-[#8697C4]">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as any)}
                    className="px-3 py-1 bg-white border border-[#ADBBDA] rounded-full text-xs text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0] shadow-xs cursor-pointer"
                  >
                    <option value="popular">Most Starred</option>
                    <option value="recent">Recently Added</option>
                    <option value="forks">Most Forked</option>
                  </select>
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'All Categories' },
                  { id: 'graphics', label: 'VGA Mode 13h' },
                  { id: 'demoscene', label: 'Demoscene' },
                  { id: 'games', label: 'Games' },
                  { id: 'audio', label: 'PC Speaker' },
                  { id: 'textmode', label: 'Text Mode' },
                  { id: 'math', label: 'Math & Automata' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      pcSpeaker.keyClick();
                    }}
                    className={`px-3 py-0.5 rounded-full text-[11px] font-sans whitespace-nowrap transition cursor-pointer ${
                      selectedCategory === cat.id
                        ? 'bg-[#7091E6] text-white font-bold shadow-xs'
                        : 'bg-white hover:bg-[#EDE8F5] text-[#8697C4] border border-[#ADBBDA]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Snippets Grid */}
            <div>
              <div className="flex items-center justify-between mb-3 text-xs font-sans">
                <span className="text-[#1E2548] font-bold uppercase tracking-wider">
                  FOUNDATIONAL TEMPLATES ({filteredSnippets.length})
                </span>
                <span className="text-[#8697C4]">
                  Ready to copy, download, and fork
                </span>
              </div>

              {filteredSnippets.length === 0 ? (
                <div className="text-center py-16 bg-white border border-[#ADBBDA] rounded-2xl space-y-3 font-sans shadow-xs">
                  <div className="text-sm font-semibold text-[#1E2548]">
                    No matching snippets found
                  </div>
                  <p className="text-xs text-[#8697C4]">
                    Try adjusting your search query or reset your filters.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedLanguage('all');
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="px-4 py-1.5 bg-[#3D52A0] text-white rounded-full text-xs font-bold hover:bg-[#324382] transition mt-2 cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredSnippets.map(snip => (
                    <SnippetCard
                      key={snip.id}
                      snippet={snip}
                      isSelected={selectedSnippet?.id === snip.id}
                      onSelect={(s) => {
                        setSelectedSnippet(s);
                        pcSpeaker.keyClick();
                      }}
                      onRunInDosbox={handleRunInDosbox}
                      onFork={handleForkSnippet}
                      onBookmark={(s) => setBookmarkSnippet(s)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DEDICATED FULL DOSBOX RUNNER */}
        {activeTab === 'runner' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#ADBBDA]/60">
              <div>
                <h1 className="text-xl font-extrabold font-sans text-[#1E2548] flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-[#3D52A0]" />
                  DOS Terminal & Hardware Runner
                </h1>
                <p className="text-xs text-[#8697C4] font-medium font-sans">
                  Execute Mode 13h routines, demoscene simulations, or type MS-DOS commands at the prompt.
                </p>
              </div>

              {/* Template selector dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-sans text-[#8697C4]">Program:</span>
                <select
                  value={runningSnippet?.id || ''}
                  onChange={e => {
                    const found = snippets.find(s => s.id === e.target.value);
                    if (found) {
                      setRunningSnippet(found);
                      setSelectedSnippet(found);
                      pcSpeaker.bootChime();
                    }
                  }}
                  className="px-3.5 py-1.5 bg-white border border-[#ADBBDA] rounded-full text-xs font-sans text-[#1E2548] font-medium focus:outline-none focus:border-[#3D52A0] shadow-xs cursor-pointer"
                >
                  {snippets.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.language.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Dual Studio Workspace: Code Editor (Left) & DOS Monitor (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7">
                <CodeEditor
                  snippet={runningSnippet || selectedSnippet || snippets[0]}
                  onRunInDosbox={handleRunInDosbox}
                  onForkSnippet={handleForkSnippet}
                  onBookmarkSnippet={(snip) => setBookmarkSnippet(snip)}
                />
              </div>

              <div className="lg:col-span-5 flex flex-col space-y-3">
                <DosboxScreen
                  activeSnippet={runningSnippet || selectedSnippet}
                  onSelectSnippet={setSelectedSnippet}
                />

                <div className="p-3.5 bg-white border border-[#ADBBDA] rounded-2xl text-xs font-mono text-[#8697C4] space-y-1 block-pedestal shadow-xs">
                  <div className="text-[#3D52A0] font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#3D52A0]" />
                    <span>Direct Hardware Memory:</span>
                  </div>
                  <p className="text-[11px] text-[#8697C4]">
                    VGA: <code className="text-[#1E2548] font-bold">0xA000:0000</code> • Text: <code className="text-[#1E2548] font-bold">0xB800:0000</code> • PIT: <code className="text-[#1E2548] font-bold">Port 0x43</code>
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Demo Presets */}
            <div className="p-5 bg-white border border-[#ADBBDA] rounded-2xl space-y-3 block-pedestal shadow-xs">
              <h3 className="text-xs font-sans font-bold text-[#1E2548] uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#3D52A0]" />
                Foundational Hardware Presets
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-sans">
                {[
                  { name: '3D Wireframe Cube', type: 'cube', id: 'tpl-3d-cube-c' },
                  { name: 'Demoscene Fire', type: 'fire', id: 'tpl-fire-demoscene' },
                  { name: 'Sine Plasma', type: 'plasma', id: 'tpl-plasma-demoscene' },
                  { name: '3D Raycaster', type: 'raycaster', id: 'tpl-wolfenstein-raycaster' },
                  { name: 'PC Speaker Synth', type: 'speaker', id: 'tpl-pc-speaker-audio' },
                  { name: 'Starfield Warp', type: 'starfield', id: 'tpl-starfield-warp' },
                  { name: 'Game of Life', type: 'life', id: 'tpl-conway-game-of-life' },
                  { name: 'Mode 13h Gradient', type: 'mode13h', id: 'tpl-mode13h-starter' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      const snip = snippets.find(s => s.id === item.id);
                      if (snip) handleRunInDosbox(snip);
                    }}
                    className="p-3 bg-[#EDE8F5]/50 hover:bg-[#EDE8F5] border border-[#ADBBDA] hover:border-[#7091E6] rounded-xl text-left transition shadow-xs group cursor-pointer"
                  >
                    <div className="font-bold text-[#1E2548] group-hover:text-[#3D52A0] truncate transition">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-[#8697C4] mt-0.5 font-medium">
                      Hardware Routine
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PERSONAL COLLECTIONS */}
        {activeTab === 'collections' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#ADBBDA]/60">
              <h1 className="text-xl font-extrabold font-sans text-[#1E2548]">
                Personal Script Collections
              </h1>
              <p className="text-xs text-[#8697C4] font-medium font-sans">
                Store, bookmark, and retrieve your custom DOS snippets and forked routines.
              </p>
            </div>

            <CollectionManager
              currentUser={currentUser}
              snippets={snippets}
              onSelectSnippet={(s) => {
                setSelectedSnippet(s);
                setActiveTab('library');
              }}
              onRunInDosbox={handleRunInDosbox}
              onRequestAuth={() => {
                setAuthInitialMode('register');
                setIsAuthOpen(true);
              }}
            />
          </div>
        )}

        {/* TAB 4: DOSBOX.CONF GENERATOR */}
        {activeTab === 'config' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#ADBBDA]/60">
              <h1 className="text-xl font-extrabold font-sans text-[#1E2548] flex items-center gap-2">
                <Sliders className="w-5 h-5 text-[#3D52A0]" />
                dosbox.conf Generator
              </h1>
              <p className="text-xs text-[#8697C4] font-medium font-sans">
                Configure CPU cycles, memory, sound card, and autoexec startup scripts.
              </p>
            </div>

            <DosboxConfGenerator />
          </div>
        )}

        {/* TAB 5: CLOUDFLARE EDGE & SUPABASE */}
        {activeTab === 'cloudflare' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-[#ADBBDA]/60">
              <h1 className="text-xl font-extrabold font-sans text-[#1E2548]">
                Cloudflare Edge & Supabase Integration
              </h1>
              <p className="text-xs text-[#8697C4] font-medium font-sans">
                Edge cache rules, latency benchmarks, and remote database sync.
              </p>
            </div>

            <CloudflareEdgePanel />
          </div>
        )}
      </main>

      {/* Modals */}
      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        currentUser={currentUser}
        onSnippetUploaded={handleSnippetUploaded}
        onRequestAuth={() => {
          setIsUploadOpen(false);
          setAuthInitialMode('register');
          setIsAuthOpen(true);
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        initialMode={authInitialMode}
      />

      <BookmarkModal
        isOpen={!!bookmarkSnippet}
        onClose={() => setBookmarkSnippet(null)}
        snippet={bookmarkSnippet}
        currentUser={currentUser}
        onRequestAuth={() => {
          setBookmarkSnippet(null);
          setAuthInitialMode('register');
          setIsAuthOpen(true);
        }}
      />

      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        defaultTab={legalDefaultTab}
      />

      {/* Onboarding Stepper Modal - Accessible via Setup Wizard button */}
      {showWelcomeStepper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md animate-in fade-in duration-200">
          <Stepper
            initialStep={1}
            onStepChange={step => {
              console.log(step);
              pcSpeaker.keyClick();
            }}
            onFinalStepCompleted={() => {
              console.log('All steps completed!');
              pcSpeaker.fanfare();
              sessionStorage.setItem('dosbox_stepper_completed', 'true');
              if (stepperName.trim() && !currentUser) {
                const res = StorageService.register(stepperName.trim(), 'retro123', stepperName.trim(), 'disk');
                if (res.success && res.user) {
                  setCurrentUser(res.user);
                }
              }
              setShowWelcomeStepper(false);
              setShowTicketModal(true);
              showToast('Workspace setup completed! Here is your admission ticket. Tear to enter.');
            }}
            backButtonText="Back"
            nextButtonText="Continue"
            completeButtonText="Complete"
            indicator="numbers"
            orientation="horizontal"
            transition="slide"
            width={440}
            radius={24}
            frame
            linear={false}
            disableStepIndicators={false}
            showFooter
          >
            <Step title="Welcome">
              <div className="space-y-2 py-2">
                <div className="w-10 h-10 rounded-2xl bg-[#EDE8F5] border border-[#ADBBDA] flex items-center justify-center text-[#3D52A0] mb-1 shadow-xs">
                  <HardDrive className="w-5 h-5 text-[#3D52A0]" />
                </div>
                <h3 className="text-lg font-extrabold font-sans text-[#1E2548]">Welcome to ShelfStacky</h3>
                <p className="text-xs text-[#8697C4] font-medium leading-relaxed font-sans">
                  Set up your retro workspace in a few quick steps. Access Mode 13h VGA templates, personal script collections, and retro x86 execution.
                </p>
              </div>
            </Step>
            <Step title="Plan">
              <div className="space-y-2 py-2">
                <h3 className="text-lg font-extrabold font-sans text-[#1E2548]">Choose a plan</h3>
                <p className="text-xs text-[#8697C4] font-medium font-sans">You can change this at any time.</p>
                <div className="p-3.5 bg-[#EDE8F5]/40 border border-[#ADBBDA] rounded-2xl flex items-center justify-between text-xs font-sans mt-2 shadow-xs">
                  <div>
                    <div className="font-extrabold text-[#1E2548]">Community Developer</div>
                    <div className="text-[11px] text-[#8697C4] font-medium">Full templates, offline runner & zero-email accounts</div>
                  </div>
                  <span className="font-bold text-[#3D52A0] px-2.5 py-0.5 rounded-full bg-white border border-[#ADBBDA] font-mono">FREE</span>
                </div>
              </div>
            </Step>
            <Step title="Profile">
              <div className="space-y-2 py-2">
                <h3 className="text-lg font-extrabold font-sans text-[#1E2548]">Setup handle</h3>
                <p className="text-xs text-[#8697C4] font-medium font-sans">Enter a handle to personalize your workspace.</p>
                <input
                  type="text"
                  placeholder="e.g., retro_coder"
                  value={stepperName}
                  onChange={(e) => setStepperName(e.target.value)}
                  className="w-full px-3.5 py-2 mt-2 bg-white border border-[#ADBBDA] rounded-xl text-xs font-sans focus:outline-none focus:border-[#3D52A0] text-[#1E2548]"
                />
              </div>
            </Step>
            <Step title="Done">
              <div className="space-y-2 py-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-1 shadow-xs">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="text-lg font-extrabold font-sans text-[#1E2548]">You're all set!</h3>
                <p className="text-xs text-[#8697C4] font-medium leading-relaxed font-sans">
                  Click complete to finish onboarding and claim your admission pass ticket.
                </p>
              </div>
            </Step>
          </Stepper>
        </div>
      )}

      {/* TearTicket Admission Modal (Compact & Centered) */}
      {showTicketModal && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-[#1E2548]/50 backdrop-blur-md animate-in fade-in duration-200">
          <div className="flex items-center justify-between w-full max-w-[360px] mb-3 px-1">
            <span className="text-xs font-sans font-bold text-white flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-[#ADBBDA]" />
              <span>Admission Pass</span>
            </span>
            <button
              onClick={() => setShowTicketModal(false)}
              className="text-xs text-[#ADBBDA] hover:text-white px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 transition cursor-pointer"
            >
              Close
            </button>
          </div>

          <TearTicket
            image="/spectrum.jpg"
            imageAlt="ShelfStacky Pass"
            stub={
              <div className="flex flex-col items-center justify-center h-full text-center p-2 text-white">
                <div className="text-[10px] font-mono tracking-widest uppercase opacity-75">PASS</div>
                <div className="text-sm font-extrabold font-sans">SHELF</div>
                <div className="text-[10px] font-mono text-[#ADBBDA] mt-1 font-bold">#284619</div>
              </div>
            }
            orientation="horizontal"
            scrim
            imageRadius={6}
            onTear={() => markAsUsed(ticket.id)}
            width={330}
            height={170}
            stubSize={110}
            radius={14}
            holes={8}
            holeSize={4}
            notch={2.5}
            roughness={0}
            tearAngle={25}
            stretch={22}
            resistance={0.45}
            rotate={2}
            tilt
            tiltMax={6}
            tiltReach={200}
            parallax={4}
            perspective={1000}
            background="#27272a"
            color="#f5f5f5"
            border
            borderWidth={1}
            recenter
          >
            <span className="text-xl font-black">Spectrum</span>
          </TearTicket>

          <p className="mt-5 text-xs font-sans font-medium text-white/90 text-center flex items-center gap-2">
            <span>Drag or pull the right stub to tear the ticket</span>
            {ticket.used && <span className="text-[#ADBBDA] font-bold">• Used</span>}
          </p>
        </div>
      )}

      {/* Footer */}
      <Footer
        onOpenPrivacy={() => {
          setLegalDefaultTab('privacy');
          setLegalModalOpen(true);
        }}
        onOpenTerms={() => {
          setLegalDefaultTab('terms');
          setLegalModalOpen(true);
        }}
        onOpenWelcome={() => setShowWelcomeStepper(true)}
        onOpenTicket={() => setShowTicketModal(true)}
      />
    </div>
  );
}
