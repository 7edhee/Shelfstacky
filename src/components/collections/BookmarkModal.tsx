import React, { useState } from 'react';
import { Snippet, User, Collection } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { X, Bookmark, Check, Plus } from 'lucide-react';
import { MonochromeIcon } from '../common/MonochromeIcon';

interface BookmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  snippet: Snippet | null;
  currentUser: User | null;
  onRequestAuth: () => void;
}

export const BookmarkModal: React.FC<BookmarkModalProps> = ({
  isOpen,
  onClose,
  snippet,
  currentUser,
  onRequestAuth
}) => {
  const [collections, setCollections] = useState<Collection[]>(() => {
    return StorageService.getCollections(currentUser?.id);
  });
  const [newColName, setNewColName] = useState('');
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  if (!isOpen || !snippet) return null;

  if (!currentUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md">
        <div className="relative w-full max-w-sm bg-white border border-[#ADBBDA] rounded-3xl p-6 text-center space-y-4 block-pedestal shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-[#EDE8F5] border border-[#ADBBDA] flex items-center justify-center mx-auto text-[#3D52A0] shadow-xs">
            <Bookmark className="w-6 h-6 text-[#3D52A0]" />
          </div>
          <h3 className="text-base font-extrabold font-sans text-[#1E2548]">
            Sign In to Save
          </h3>
          <p className="text-xs text-[#8697C4] font-medium leading-relaxed">
            Create an account with just a username and custom password (no email needed) to store custom collections.
          </p>
          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-white hover:bg-[#EDE8F5] text-[#8697C4] font-sans text-xs font-semibold rounded-full border border-[#ADBBDA] transition"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onClose();
                onRequestAuth();
              }}
              className="flex-1 py-2 bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-xs font-bold rounded-full transition shadow-xs"
            >
              Sign In / Up
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleToggle = (colId: string) => {
    const isAdded = StorageService.toggleSnippetInCollection(colId, snippet.id);
    if (isAdded) {
      pcSpeaker.beep(850, 40, 0.1);
    } else {
      pcSpeaker.beep(550, 40, 0.1);
    }
    setCollections(StorageService.getCollections(currentUser.id));
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    const newCol: Collection = {
      id: 'col_' + Date.now(),
      userId: currentUser.id,
      name: newColName.trim(),
      description: 'Quick collection.',
      icon: '📁',
      snippetIds: [snippet.id],
      createdAt: new Date().toISOString()
    };

    StorageService.saveCollection(newCol);
    pcSpeaker.fanfare();
    setCollections(StorageService.getCollections(currentUser.id));
    setNewColName('');
    setIsCreatingNew(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-white border border-[#ADBBDA] rounded-3xl shadow-2xl overflow-hidden block-pedestal">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ADBBDA]/60 bg-[#EDE8F5]/60">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#3D52A0]" />
            <h3 className="text-sm font-extrabold font-sans text-[#1E2548]">
              Save to Collection
            </h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-[#8697C4] hover:text-[#1E2548] hover:bg-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3 bg-[#EDE8F5]/60 rounded-xl border border-[#ADBBDA]/60 text-xs font-sans text-[#1E2548] truncate">
            Saving: <strong className="text-[#3D52A0] font-bold">{snippet.title}</strong>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto">
            {collections.length === 0 ? (
              <div className="text-center py-4 text-xs font-sans text-[#8697C4]">
                No collections yet. Create your first one below!
              </div>
            ) : (
              collections.map(col => {
                const hasSnippet = col.snippetIds?.includes(snippet.id);
                return (
                  <div
                    key={col.id}
                    onClick={() => handleToggle(col.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                      hasSnippet
                        ? 'bg-[#EDE8F5] border-[#3D52A0] text-[#3D52A0] font-bold shadow-xs'
                        : 'bg-white border-[#ADBBDA]/60 text-[#1E2548] hover:border-[#3D52A0]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <div className="w-5 h-5 rounded-md bg-[#EDE8F5] flex items-center justify-center text-[#3D52A0] shrink-0">
                        <MonochromeIcon name={col.icon} className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-sans font-bold truncate">{col.name}</span>
                    </div>
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                      hasSnippet ? 'bg-[#3D52A0] border-[#3D52A0] text-white' : 'border-[#ADBBDA]'
                    }`}>
                      {hasSnippet && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {isCreatingNew ? (
            <form onSubmit={handleCreate} className="flex gap-2">
              <input
                type="text"
                value={newColName}
                onChange={e => setNewColName(e.target.value)}
                placeholder="New collection name..."
                className="flex-1 px-3.5 py-1.5 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-xs font-sans text-[#1E2548] focus:outline-none focus:border-[#3D52A0]"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[#3D52A0] text-white font-sans text-xs font-bold rounded-full shadow-xs hover:bg-[#324382]"
              >
                Create
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsCreatingNew(true)}
              className="flex items-center gap-1.5 text-xs font-sans font-bold text-[#3D52A0] hover:text-[#1E2548]"
            >
              <Plus className="w-3.5 h-3.5" /> Create new collection
            </button>
          )}

          <div className="flex justify-end pt-3 border-t border-[#ADBBDA]/40">
            <button
              onClick={onClose}
              className="px-5 py-1.5 bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-xs font-bold rounded-full transition shadow-xs"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
