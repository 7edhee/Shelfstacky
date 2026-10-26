import React, { useState } from 'react';
import { Collection, Snippet, User } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { 
  FolderPlus, 
  Folder, 
  Trash2, 
  Play, 
  FileCode, 
  Plus, 
  Check, 
  Search, 
  Bookmark,
  Layers,
  Archive
} from 'lucide-react';
import JSZip from 'jszip';

interface CollectionManagerProps {
  currentUser: User | null;
  snippets: Snippet[];
  onSelectSnippet: (snippet: Snippet) => void;
  onRunInDosbox: (snippet: Snippet) => void;
  onRequestAuth: () => void;
}

const COLLECTION_ICONS = ['📁', '⭐', '🎨', '⚡', '🔊', '🎮', '🧬', '💾', '🚀', '🛠️'];

export const CollectionManager: React.FC<CollectionManagerProps> = ({
  currentUser,
  snippets,
  onSelectSnippet,
  onRunInDosbox,
  onRequestAuth
}) => {
  const [collections, setCollections] = useState<Collection[]>(() => {
    return StorageService.getCollections(currentUser?.id);
  });
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(() => {
    const list = StorageService.getCollections(currentUser?.id);
    return list[0]?.id || null;
  });

  const [isCreating, setIsCreating] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColDesc, setNewColDesc] = useState('');
  const [newColIcon, setNewColIcon] = useState('📁');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) {
    return (
      <div className="p-8 text-center bg-zinc-900 border border-zinc-800 rounded-xl max-w-lg mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-2xl">
          📂
        </div>
        <h3 className="text-lg font-bold font-mono text-zinc-100">
          Personal Script Collections
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Sign in or create an account with just a username and custom password (no email needed) to curate your own private collections, bookmark routines, and retrieve snippets instantly.
        </p>
        <button
          onClick={onRequestAuth}
          className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-bold rounded-lg transition shadow-lg shadow-emerald-950/40"
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newColName.trim()) return;

    const newCol: Collection = {
      id: 'col_' + Date.now(),
      userId: currentUser.id,
      name: newColName.trim(),
      description: newColDesc.trim() || 'Personal DOS routine collection.',
      icon: newColIcon,
      snippetIds: [],
      createdAt: new Date().toISOString()
    };

    StorageService.saveCollection(newCol);
    pcSpeaker.fanfare();
    const updated = StorageService.getCollections(currentUser.id);
    setCollections(updated);
    setActiveCollectionId(newCol.id);
    setNewColName('');
    setNewColDesc('');
    setIsCreating(false);
  };

  const handleDeleteCollection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this collection? Stored snippets will remain in the public library.')) {
      StorageService.deleteCollection(id);
      pcSpeaker.beep(400, 80, 0.15);
      const updated = StorageService.getCollections(currentUser.id);
      setCollections(updated);
      if (activeCollectionId === id) {
        setActiveCollectionId(updated[0]?.id || null);
      }
    }
  };

  const handleRemoveSnippet = (collectionId: string, snippetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    StorageService.toggleSnippetInCollection(collectionId, snippetId);
    pcSpeaker.beep(500, 40, 0.1);
    const updated = StorageService.getCollections(currentUser.id);
    setCollections(updated);
  };

  // Export entire collection as multi-file zip
  const handleExportCollectionZip = async (collection: Collection) => {
    const zip = new JSZip();
    const collectionSnippets = snippets.filter(s => collection.snippetIds.includes(s.id));

    collectionSnippets.forEach(snip => {
      const folder = zip.folder(snip.title.replace(/[^a-zA-Z0-9]/g, '_'));
      snip.files.forEach(f => {
        folder?.file(f.name, f.content);
      });
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${collection.name.replace(/\s+/g, '_')}_collection.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    pcSpeaker.fanfare();
  };

  const activeCollection = collections.find(c => c.id === activeCollectionId) || collections[0];
  const activeSnippets = snippets.filter(s => activeCollection?.snippetIds?.includes(s.id));
  const filteredSnippets = activeSnippets.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between p-4 bg-zinc-950 border-b border-zinc-800 gap-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-bold font-mono text-zinc-100">
            Personal Collections & Quick Retrieval
          </h2>
        </div>

        <button
          onClick={() => {
            setIsCreating(!isCreating);
            pcSpeaker.keyClick();
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded-lg font-mono text-xs transition"
        >
          <FolderPlus className="w-3.5 h-3.5 text-emerald-400" />
          New Collection
        </button>
      </div>

      {/* Creation Drawer */}
      {isCreating && (
        <form onSubmit={handleCreateCollection} className="p-4 bg-zinc-850 border-b border-zinc-800 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-mono text-zinc-400">Collection Name</label>
              <input
                type="text"
                value={newColName}
                onChange={e => setNewColName(e.target.value)}
                placeholder="e.g. VGA Mode 13h Gems"
                className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-mono text-zinc-400">Icon</label>
              <div className="flex items-center gap-1 overflow-x-auto p-1 bg-zinc-950 border border-zinc-700 rounded">
                {COLLECTION_ICONS.map(ic => (
                  <button
                    type="button"
                    key={ic}
                    onClick={() => setNewColIcon(ic)}
                    className={`w-7 h-7 flex items-center justify-center rounded text-sm ${
                      newColIcon === ic ? 'bg-emerald-500/30 border border-emerald-500' : 'hover:bg-zinc-800'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-mono text-zinc-400">Short Description</label>
            <input
              type="text"
              value={newColDesc}
              onChange={e => setNewColDesc(e.target.value)}
              placeholder="Quick retrieval for high-speed demo routines."
              className="w-full px-3 py-1.5 bg-zinc-950 border border-zinc-700 rounded text-xs font-mono text-zinc-100 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-3 py-1 text-xs font-mono text-zinc-400 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-bold rounded"
            >
              Create Folder
            </button>
          </div>
        </form>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-zinc-800 min-h-[340px]">
        {/* Collections List (Left) */}
        <div className="p-3 space-y-1.5 bg-zinc-950/60 overflow-y-auto max-h-[380px]">
          <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 px-2 block mb-1">
            Your Notebooks ({collections.length})
          </span>
          {collections.length === 0 ? (
            <div className="text-center py-8 text-zinc-500 font-mono text-xs">
              No collections yet. Click "New Collection" above!
            </div>
          ) : (
            collections.map(col => {
              const isSelected = col.id === activeCollection?.id;
              return (
                <div
                  key={col.id}
                  onClick={() => {
                    setActiveCollectionId(col.id);
                    pcSpeaker.keyClick();
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer transition ${
                    isSelected
                      ? 'bg-zinc-800 text-zinc-100 border border-zinc-700 font-semibold'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-base">{col.icon}</span>
                    <div className="truncate">
                      <div className="text-xs font-mono truncate">{col.name}</div>
                      <div className="text-[10px] text-zinc-500 truncate">
                        {col.snippetIds?.length || 0} snippet(s)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDeleteCollection(col.id, e)}
                      className="p-1 text-zinc-600 hover:text-red-400 rounded transition"
                      title="Delete folder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Collection Snippets (Right 2 cols) */}
        <div className="md:col-span-2 p-4 flex flex-col justify-between space-y-3 bg-zinc-900">
          {activeCollection ? (
            <>
              <div>
                {/* Collection Title & Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                  <div>
                    <h3 className="text-sm font-bold font-mono text-zinc-100 flex items-center gap-2">
                      <span>{activeCollection.icon}</span> {activeCollection.name}
                    </h3>
                    <p className="text-xs text-zinc-400">{activeCollection.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Search */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-zinc-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Filter collection..."
                        className="pl-8 pr-3 py-1 bg-zinc-950 border border-zinc-800 rounded text-xs font-mono text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-700"
                      />
                    </div>

                    {activeSnippets.length > 0 && (
                      <button
                        onClick={() => handleExportCollectionZip(activeCollection)}
                        className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs font-mono border border-zinc-700 transition"
                        title="Download entire collection as ZIP"
                      >
                        <Archive className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="hidden sm:inline">Export ZIP</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Snippets list */}
                <div className="mt-3 space-y-2 max-h-[300px] overflow-y-auto">
                  {filteredSnippets.length === 0 ? (
                    <div className="text-center py-10 text-zinc-500 font-mono text-xs">
                      {activeSnippets.length === 0
                        ? 'This collection is empty. Click the Bookmark icon on any template or code card to add it here.'
                        : 'No snippets match your filter.'}
                    </div>
                  ) : (
                    filteredSnippets.map(snippet => (
                      <div
                        key={snippet.id}
                        onClick={() => onSelectSnippet(snippet)}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-950 border border-zinc-850 hover:border-zinc-700 cursor-pointer transition group"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                            snippet.language === 'c' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                          }`}>
                            {snippet.language}
                          </span>
                          <span className="text-xs font-mono font-semibold text-zinc-200 group-hover:text-emerald-400 transition truncate">
                            {snippet.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRunInDosbox(snippet);
                            }}
                            className="p-1 px-2 rounded bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-mono font-bold flex items-center gap-1 shadow"
                            title="Run in DOSBox"
                          >
                            <Play className="w-3 h-3 fill-current" /> RUN
                          </button>
                          <button
                            onClick={(e) => handleRemoveSnippet(activeCollection.id, snippet.id, e)}
                            className="p-1 text-zinc-600 hover:text-red-400 rounded transition"
                            title="Remove from collection"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-800 text-[11px] font-mono text-zinc-500">
                Quick retrieval enabled: All collections are cached for offline retrieval.
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-zinc-500 font-mono text-xs">
              Select or create a collection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
