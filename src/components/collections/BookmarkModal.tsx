import React, { useState } from 'react';
import { Snippet, User, Collection } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { X, Bookmark, Check, Plus, Folder } from 'lucide-react';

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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-750 rounded-xl p-5 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-xl">
            🔖
          </div>
          <h3 className="text-base font-bold font-mono text-zinc-100">
            Sign In to Save
          </h3>
          <p className="text-xs text-zinc-400">
            Create an account with just a username and custom password (no email needed) to store custom collections.
          </p>
          <div className="flex gap-2 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-2 bg-zinc-800 text-zinc-300 font-mono text-xs rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onClose();
                onRequestAuth();
              }}
              className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-bold rounded-lg"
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-750 rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold font-mono text-zinc-100">
              Save to Collection
            </h3>
          </div>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-800 text-xs font-mono text-zinc-300 truncate">
            Saving: <strong className="text-emerald-400">{snippet.title}</strong>
          </div>

          <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
            {collections.length === 0 ? (
              <div className="text-center py-4 text-xs font-mono text-zinc-500">
                No collections yet. Create your first one below!
              </div>
            ) : (
              collections.map(col => {
                const hasSnippet = col.snippetIds?.includes(snippet.id);
                return (
                  <div
                    key={col.id}
                    onClick={() => handleToggle(col.id)}
                    className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                      hasSnippet
                        ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <span>{col.icon}</span>
                      <span className="text-xs font-mono font-medium truncate">{col.name}</span>
                    </div>
                    <div className="w-5 h-5 rounded flex items-center justify-center border border-zinc-700">
                      {hasSnippet && <Check className="w-3.5 h-3.5 text-emerald-400" />}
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
                className="flex-1 px-3 py-1.5 bg-zinc-950 border border-zinc-750 rounded text-xs font-mono text-zinc-200 focus:outline-none focus:border-emerald-500"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-emerald-600 text-zinc-950 font-mono text-xs font-bold rounded"
              >
                Create
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsCreatingNew(true)}
              className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300"
            >
              <Plus className="w-3.5 h-3.5" /> Create new collection
            </button>
          )}

          <div className="flex justify-end pt-2 border-t border-zinc-800">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono text-xs rounded-lg transition"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
