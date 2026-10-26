import React from 'react';
import { X, Keyboard } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';

  const shortcutGroups = [
    {
      title: 'Global Navigation',
      items: [
        { keys: ['/'], description: 'Focus search bar from anywhere' },
        { keys: [modKey, 'K'], description: 'Focus search / quick jump' },
        { keys: ['1', '–', '5'], description: 'Switch tabs (1: Library, 2: Runner, 3: Collections, 4: Config, 5: Cloud)' },
        { keys: ['Esc'], description: 'Close active modal / blur search' }
      ]
    },
    {
      title: 'Code & Execution',
      items: [
        { keys: [modKey, 'Enter'], description: 'Execute selected code in DOSBox runner' },
        { keys: [modKey, 'S'], description: 'Fork / save snippet to personal workspace' },
        { keys: [modKey, 'B'], description: 'Bookmark snippet to collection' },
        { keys: [modKey, 'U'], description: 'Open Upload / Share dialog' }
      ]
    },
    {
      title: 'Help',
      items: [
        { keys: ['?'], description: 'Toggle keyboard shortcuts guide' }
      ]
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-100">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-950/80">
          <div className="flex items-center gap-2">
            <Keyboard className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-zinc-100">
              Keyboard Shortcuts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto font-mono text-xs scrollbar-thin">
          {shortcutGroups.map(group => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                {group.title}
              </h3>
              <div className="space-y-1.5 bg-zinc-950/60 rounded-lg p-2.5 border border-zinc-800/60">
                {group.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 text-zinc-300">
                    <span className="text-xs">{item.description}</span>
                    <div className="flex items-center gap-1 shrink-0 ml-3">
                      {item.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="px-1.5 py-0.5 bg-zinc-850 border border-zinc-700/80 rounded text-[11px] font-mono text-zinc-200 shadow-xs"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-zinc-800 bg-zinc-950/80 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
          <span>Press <kbd className="px-1 py-0.5 bg-zinc-800 rounded text-zinc-300">Esc</kbd> anytime to close</span>
          <button
            onClick={onClose}
            className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
