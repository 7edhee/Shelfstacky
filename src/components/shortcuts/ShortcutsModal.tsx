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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md animate-in fade-in duration-100">
      <div className="relative w-full max-w-md bg-white border border-[#ADBBDA] rounded-3xl shadow-2xl overflow-hidden block-pedestal">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ADBBDA]/60 bg-[#EDE8F5]/60">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[#3D52A0]" />
            <h2 className="text-sm font-extrabold font-sans text-[#1E2548]">
              ShelfStacky Shortcuts
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8697C4] hover:text-[#1E2548] hover:bg-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto text-xs font-sans">
          {shortcutGroups.map(group => (
            <div key={group.title} className="space-y-2">
              <h3 className="text-[11px] font-sans font-bold text-[#8697C4] uppercase tracking-wider">
                {group.title}
              </h3>
              <div className="space-y-2 bg-[#EDE8F5]/30 rounded-2xl p-3 border border-[#ADBBDA]/50">
                {group.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1 text-[#1E2548]">
                    <span className="text-xs font-medium">{item.description}</span>
                    <div className="flex items-center gap-1 shrink-0 ml-3">
                      {item.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="px-2 py-0.5 bg-white border border-[#ADBBDA] rounded-md text-[11px] font-mono font-bold text-[#3D52A0] shadow-xs"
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
        <div className="px-6 py-3 border-t border-[#ADBBDA]/40 bg-[#EDE8F5]/40 flex items-center justify-between text-[11px] text-[#8697C4] font-sans">
          <span>Press <kbd className="px-1.5 py-0.5 bg-white border border-[#ADBBDA] rounded text-[#3D52A0] font-mono">Esc</kbd> anytime</span>
          <button
            onClick={onClose}
            className="px-4 py-1 bg-[#3D52A0] hover:bg-[#324382] text-white rounded-full text-xs font-sans font-bold transition shadow-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
