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
import { 
  Terminal, 
  Sparkles, 
  Filter, 
  CheckCircle2,
  Code2,
  Sliders,
  ChevronRight,
  Keyboard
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

  // Onboarding Stepper (executes when user enters the web)
  const [showWelcomeStepper, setShowWelcomeStepper] = useState<boolean>(() => {
    return !sessionStorage.getItem('dosbox_stepper_completed');
  });
  const [stepperName, setStepperName] = useState<string>('');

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

      // 2. Cmd+S / Ctrl+S: Save / Fork snippet to workspace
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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans selection:bg-emerald-500/20 selection:text-emerald-300">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-3.5 py-2 bg-zinc-900 border border-zinc-700/80 text-zinc-100 rounded-lg shadow-xl font-mono text-xs animate-in slide-in-from-bottom-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5">
        {/* TAB 1: LIBRARY & TEMPLATES */}
        {activeTab === 'library' && (
          <div className="space-y-6">
            {/* Minimal Clean Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-3 border-b border-zinc-850">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold font-mono text-zinc-100 tracking-tight">
                  DOSBox Code Templates & Examples
                </h1>
                <p className="text-xs text-zinc-400 mt-1 max-w-2xl font-mono">
                  Verified C, C++, and retro C# routines for MS-DOS & DOSBox. Mode 13h VGA buffers, 3D math, sound drivers, and instant file downloads.
                </p>
              </div>

              {/* Minimal Keyboard Hint */}
              <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono text-zinc-500">
                <button
                  onClick={() => setIsShortcutsOpen(true)}
                  className="flex items-center gap-1.5 px-2 py-1 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded text-zinc-400 hover:text-zinc-200 transition"
                >
                  <Keyboard className="w-3 h-3" />
                  <span>Shortcuts: Press <kbd className="px-1 bg-zinc-800 rounded text-zinc-300">?</kbd></span>
                </button>
              </div>
            </div>

            {/* Split View: Selected Snippet Inspector & Embedded DOS Screen */}
            {selectedSnippet && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 text-zinc-300 font-semibold">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    <span>Active Template Inspector</span>
                  </div>
                  <button
                    onClick={() => handleRunInDosbox(selectedSnippet)}
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300"
                  >
                    <span>Full Screen Runner</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left 7 cols: Code Editor / Multi-file Viewer */}
                  <div className="lg:col-span-7">
                    <CodeEditor
                      snippet={selectedSnippet}
                      onRunInDosbox={handleRunInDosbox}
                      onForkSnippet={handleForkSnippet}
                      onBookmarkSnippet={(snip) => setBookmarkSnippet(snip)}
                    />
                  </div>

                  {/* Right 5 cols: Live Embedded CRT Screen */}
                  <div className="lg:col-span-5 flex flex-col space-y-3">
                    <DosboxScreen
                      activeSnippet={runningSnippet || selectedSnippet}
                      onSelectSnippet={setSelectedSnippet}
                    />

                    <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded-xl text-xs font-mono text-zinc-400 space-y-1">
                      <div className="text-zinc-300 font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Direct Hardware Map:</span>
                      </div>
                      <p className="text-[11px] text-zinc-500">
                        VGA: <code className="text-zinc-300">0xA000:0000</code> • Text: <code className="text-zinc-300">0xB800:0000</code> • PIT: <code className="text-zinc-300">Port 0x43</code>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Clean Filter Bar */}
            <div className="space-y-3 pt-3 border-t border-zinc-850">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Language Filters */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
                  <span className="text-xs font-mono text-zinc-500 mr-1 flex items-center gap-1">
                    <Filter className="w-3 h-3" /> Lang:
                  </span>
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'c', label: 'C' },
                    { id: 'cpp', label: 'C++' },
                    { id: 'csharp', label: 'C#' }
                  ].map(lang => (
                    <button
                      key={lang.id}
                      onClick={() => {
                        setSelectedLanguage(lang.id);
                        pcSpeaker.keyClick();
                      }}
                      className={`px-2.5 py-1 rounded text-xs font-mono transition ${
                        selectedLanguage === lang.id
                          ? 'bg-zinc-800 text-zinc-100 font-semibold border border-zinc-700'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>

                {/* Sort selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-zinc-500">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as any)}
                    className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs font-mono text-zinc-300 focus:outline-none focus:border-zinc-700"
                  >
                    <option value="popular">Most Starred</option>
                    <option value="recent">Recently Added</option>
                    <option value="forks">Most Forked</option>
                  </select>
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'All Categories' },
                  { id: 'graphics', label: 'VGA Mode 13h' },
                  { id: 'demoscene', label: 'Demoscene' },
                  { id: 'games', label: 'Games' },
                  { id: 'audio', label: 'PC Speaker' },
                  { id: 'textmode', label: 'Text Mode' },
                  { id: 'math', label: 'Math' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      pcSpeaker.keyClick();
                    }}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono whitespace-nowrap transition ${
                      selectedCategory === cat.id
                        ? 'bg-zinc-800 text-emerald-400 border border-zinc-750 font-medium'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Snippets Grid */}
            <div>
              <div className="flex items-center justify-between mb-3 text-xs font-mono">
                <span className="text-zinc-400 font-semibold uppercase tracking-wider">
                  Snippets ({filteredSnippets.length})
                </span>
                <span className="text-zinc-500">
                  Click to inspect, run, or fork
                </span>
              </div>

              {filteredSnippets.length === 0 ? (
                <div className="text-center py-12 bg-zinc-900/40 border border-zinc-850 rounded-xl space-y-2 font-mono">
                  <div className="text-sm font-semibold text-zinc-300">
                    No matching snippets found
                  </div>
                  <p className="text-xs text-zinc-500">
                    Try adjusting your search query or reset your filters.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedLanguage('all');
                      setSelectedCategory('all');
                      setSearchQuery('');
                    }}
                    className="px-3 py-1 bg-zinc-800 text-zinc-300 rounded text-xs hover:bg-zinc-750 transition mt-2"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-850">
              <div>
                <h1 className="text-xl font-bold font-mono text-zinc-100 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-400" />
                  DOS Terminal & Runner
                </h1>
                <p className="text-xs text-zinc-400 font-mono">
                  Execute Mode 13h routines, demoscene simulations, or type MS-DOS commands at the prompt.
                </p>
              </div>

              {/* Template selector dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-400">Program:</span>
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
                  className="px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs font-mono text-zinc-200 focus:outline-none focus:border-zinc-700"
                >
                  {snippets.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.title} ({s.language.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DosboxScreen
              activeSnippet={runningSnippet}
              onSelectSnippet={setSelectedSnippet}
            />

            {/* Quick Demo Presets */}
            <div className="p-4 bg-zinc-900/60 border border-zinc-850 rounded-xl space-y-2.5">
              <h3 className="text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-zinc-400" />
                Quick Execution Presets
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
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
                    className="p-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-lg text-left transition"
                  >
                    <div className="font-semibold text-zinc-200 truncate">
                      {item.name}
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">
                      Visualizer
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
            <div className="pb-3 border-b border-zinc-850">
              <h1 className="text-xl font-bold font-mono text-zinc-100">
                Personal Script Collections
              </h1>
              <p className="text-xs text-zinc-400 font-mono">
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
            <div className="pb-3 border-b border-zinc-850">
              <h1 className="text-xl font-bold font-mono text-zinc-100 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-400" />
                dosbox.conf Generator
              </h1>
              <p className="text-xs text-zinc-400 font-mono">
                Configure CPU cycles, memory, sound card, and autoexec startup scripts.
              </p>
            </div>

            <DosboxConfGenerator />
          </div>
        )}

        {/* TAB 5: CLOUDFLARE EDGE & SUPABASE */}
        {activeTab === 'cloudflare' && (
          <div className="space-y-4">
            <div className="pb-3 border-b border-zinc-850">
              <h1 className="text-xl font-bold font-mono text-zinc-100">
                Cloudflare Edge & Supabase Integration
              </h1>
              <p className="text-xs text-zinc-400 font-mono">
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

      {/* Onboarding Stepper Modal - Executes when user enters the web */}
      {showWelcomeStepper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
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
                const res = StorageService.register(stepperName.trim(), 'retro123', stepperName.trim(), '💾');
                if (res.success && res.user) {
                  setCurrentUser(res.user);
                }
              }
              setShowWelcomeStepper(false);
              showToast('Workspace setup complete! Welcome aboard.');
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
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-xl mb-1">
                  💾
                </div>
                <h3 className="text-lg font-bold font-mono text-zinc-100">Welcome aboard</h3>
                <p className="text-xs text-zinc-400 font-mono leading-relaxed">
                  Set up your workspace in a few quick steps. Access Mode 13h VGA templates, personal script collections, and retro x86 execution.
                </p>
              </div>
            </Step>
            <Step title="Plan">
              <div className="space-y-2 py-2">
                <h3 className="text-lg font-bold font-mono text-zinc-100">Choose a plan</h3>
                <p className="text-xs text-zinc-400 font-mono">You can change this at any time.</p>
                <div className="p-3 bg-zinc-950 border border-emerald-500/30 rounded-xl flex items-center justify-between text-xs font-mono mt-2">
                  <div>
                    <div className="font-bold text-zinc-200">Community Developer</div>
                    <div className="text-[11px] text-zinc-500">Full templates, offline runner & zero-email accounts</div>
                  </div>
                  <span className="font-bold text-emerald-400">FREE</span>
                </div>
              </div>
            </Step>
            <Step title="Profile">
              <div className="space-y-2 py-2">
                <h3 className="text-lg font-bold font-mono text-zinc-100">What should we call you?</h3>
                <input
                  placeholder="Your name"
                  value={stepperName}
                  onChange={e => setStepperName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500 placeholder:text-zinc-600"
                  autoFocus
                />
                <p className="text-[11px] font-mono text-zinc-500">
                  Optional. No email required. Used for your local and community author tag.
                </p>
              </div>
            </Step>
            <Step title="Review">
              <div className="space-y-2 py-2">
                <h3 className="text-lg font-bold font-mono text-zinc-100">Looking good</h3>
                <p className="text-xs text-zinc-400 font-mono">Complete setup to open your workspace.</p>
                <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl space-y-1 font-mono text-xs mt-2">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Handle:</span>
                    <span className="text-zinc-200 font-bold">@{stepperName || 'guest_coder'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Plan:</span>
                    <span className="text-emerald-400 font-bold">Community Developer</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Status:</span>
                    <span className="text-emerald-400 font-bold">Ready</span>
                  </div>
                </div>
              </div>
            </Step>
          </Stepper>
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
      />
    </div>
  );
}
