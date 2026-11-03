import React, { useState } from 'react';
import { Collection, Snippet, User } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { 
  FolderPlus, 
  Trash2, 
  Play, 
  Search, 
  Layers,
  Archive,
  Folder
} from 'lucide-react';
import { MonochromeIcon } from '../common/MonochromeIcon';
import { LanguageIcon } from '../common/LanguageIcon';
import JSZip from 'jszip';

interface CollectionManagerProps {
  currentUser: User | null;
  snippets: Snippet[];
  onSelectSnippet: (snippet: Snippet) => void;
  onRunInDosbox: (snippet: Snippet) => void;
  onRequestAuth: () => void;
}

const COLLECTION_ICONS = ['folder', 'star', 'palette', 'zap', 'speaker', 'gamepad', 'dna', 'disk', 'rocket', 'wrench'];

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
  const [newColIcon, setNewColIcon] = useState('folder');
  const [searchQuery, setSearchQuery] = useState('');

  if (!currentUser) {
    return (
      <div className="p-8 text-center bg-white border border-[#ADBBDA] rounded-2xl max-w-lg mx-auto space-y-4 block-pedestal">
        <div className="w-14 h-14 rounded-2xl bg-[#EDE8F5] border border-[#ADBBDA] flex items-center justify-center mx-auto text-[#3D52A0] shadow-xs">
          <Folder className="w-7 h-7 text-[#3D52A0]" />
        </div>
        <h3 className="text-lg font-extrabold font-sans text-[#1E2548]">
          Personal Script Collections
        </h3>
        <p className="text-xs text-[#8697C4] font-medium leading-relaxed font-sans">
          Sign in or create an account with just a username and custom password (no email needed) to curate your own private collections, bookmark routines, and retrieve snippets instantly.
        </p>
        <button
          onClick={onRequestAuth}
          className="px-6 py-2.5 bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-xs font-bold rounded-full transition shadow-md shadow-[#3D52A0]/20"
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
    <div className="bg-white border border-[#ADBBDA]/70 rounded-2xl overflow-hidden shadow-sm block-pedestal">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between p-4 bg-[#EDE8F5]/60 border-b border-[#ADBBDA]/60 gap-3">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#3D52A0]" />
          <div>
            <h2 className="text-base font-extrabold font-sans text-[#1E2548]">
              Personal Collections & Quick Retrieval
            </h2>
            <p className="text-xs text-[#8697C4] font-medium">
              Curate your favorite Mode 13h routines and bare-metal templates.
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setIsCreating(!isCreating);
            pcSpeaker.keyClick();
          }}
          className="flex items-center gap-1.5 px-4 py-1.5 bg-[#3D52A0] hover:bg-[#324382] text-white rounded-full font-sans text-xs font-semibold transition shadow-xs"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          <span>New Collection</span>
        </button>
      </div>

      {/* Creation Drawer */}
      {isCreating && (
        <form onSubmit={handleCreateCollection} className="p-4 bg-[#EDE8F5]/40 border-b border-[#ADBBDA]/60 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-[11px] font-sans font-semibold text-[#1E2548]">Collection Name</label>
              <input
                type="text"
                value={newColName}
                onChange={e => setNewColName(e.target.value)}
                placeholder="e.g. VGA Mode 13h Gems"
                className="w-full px-3.5 py-1.5 bg-white border border-[#ADBBDA] rounded-xl text-xs font-sans text-[#1E2548] focus:outline-none focus:border-[#3D52A0]"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-sans font-bold text-[#1E2548]">Icon</label>
              <div className="flex items-center gap-1 overflow-x-auto p-1 bg-white border border-[#ADBBDA] rounded-xl">
                {COLLECTION_ICONS.map(ic => (
                  <button
                    type="button"
                    key={ic}
                    onClick={() => setNewColIcon(ic)}
                    className={`w-7 h-7 flex items-center justify-center rounded-lg transition ${
                      newColIcon === ic ? 'bg-[#EDE8F5] border border-[#3D52A0] text-[#3D52A0]' : 'hover:bg-[#EDE8F5]/50 text-[#8697C4]'
                    }`}
                    title={ic}
                  >
                    <MonochromeIcon name={ic} className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-sans font-semibold text-[#1E2548]">Short Description</label>
            <input
              type="text"
              value={newColDesc}
              onChange={e => setNewColDesc(e.target.value)}
              placeholder="Quick retrieval for high-speed demo routines."
              className="w-full px-3.5 py-1.5 bg-white border border-[#ADBBDA] rounded-xl text-xs font-sans text-[#1E2548] focus:outline-none focus:border-[#3D52A0]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="px-3 py-1 text-xs font-sans font-medium text-[#8697C4] hover:text-[#1E2548]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-xs font-bold rounded-full shadow-xs"
            >
              Create Folder
            </button>
          </div>
        </form>
      )}

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#ADBBDA]/40 min-h-[340px]">
        {/* Collections List (Left) */}
        <div className="p-3.5 space-y-1.5 bg-[#EDE8F5]/30 overflow-y-auto max-h-[380px]">
          <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-[#8697C4] px-2 block mb-1">
            Your Notebooks ({collections.length})
          </span>
          {collections.length === 0 ? (
            <div className="text-center py-8 text-[#8697C4] font-sans text-xs">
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
                  className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer transition ${
                    isSelected
                      ? 'bg-white text-[#1E2548] border border-[#ADBBDA] shadow-xs font-semibold'
                      : 'text-[#8697C4] hover:bg-white/60 hover:text-[#1E2548]'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-6 h-6 rounded-lg bg-[#EDE8F5] flex items-center justify-center text-[#3D52A0] shrink-0">
                      <MonochromeIcon name={col.icon} className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-sans font-bold truncate">{col.name}</div>
                      <div className="text-[10px] text-[#8697C4] truncate">
                        {col.snippetIds?.length || 0} snippet(s)
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => handleDeleteCollection(col.id, e)}
                      className="p-1 text-[#8697C4] hover:text-red-500 rounded transition"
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
        <div className="md:col-span-2 p-5 flex flex-col justify-between space-y-3 bg-white">
          {activeCollection ? (
            <>
              <div>
                {/* Collection Title & Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#ADBBDA]/40">
                  <div>
                    <h3 className="text-sm font-extrabold font-sans text-[#1E2548] flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-[#EDE8F5] flex items-center justify-center text-[#3D52A0] shrink-0">
                        <MonochromeIcon name={activeCollection.icon} className="w-3.5 h-3.5" />
                      </div>
                      <span>{activeCollection.name}</span>
                    </h3>
                    <p className="text-xs text-[#8697C4] font-medium">{activeCollection.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Search */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[#8697C4]" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Filter collection..."
                        className="pl-8 pr-3 py-1 bg-[#EDE8F5]/40 border border-[#ADBBDA]/60 rounded-full text-xs font-sans text-[#1E2548] placeholder:text-[#8697C4] focus:outline-none focus:border-[#3D52A0]"
                      />
                    </div>

                    {activeSnippets.length > 0 && (
                      <button
                        onClick={() => handleExportCollectionZip(activeCollection)}
                        className="flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] rounded-full text-xs font-sans font-medium border border-[#ADBBDA] transition shadow-xs"
                        title="Download entire collection as ZIP"
                      >
                        <Archive className="w-3.5 h-3.5 text-[#3D52A0]" />
                        <span className="hidden sm:inline">Export ZIP</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Snippets list */}
                <div className="mt-3 space-y-2 max-h-[300px] overflow-y-auto">
                  {filteredSnippets.length === 0 ? (
                    <div className="text-center py-10 text-[#8697C4] font-sans text-xs">
                      {activeSnippets.length === 0
                        ? 'This collection is empty. Click the Bookmark icon on any template or code card to add it here.'
                        : 'No snippets match your filter.'}
                    </div>
                  ) : (
                    filteredSnippets.map(snippet => (
                      <div
                        key={snippet.id}
                        onClick={() => onSelectSnippet(snippet)}
                        className="flex items-center justify-between p-3 rounded-xl bg-white border border-[#ADBBDA]/60 hover:border-[#3D52A0] cursor-pointer transition group shadow-xs"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-sans font-bold uppercase ${
                            snippet.language === 'c' 
                              ? 'bg-[#3D52A0]/10 text-[#3D52A0] border border-[#3D52A0]/25' 
                              : snippet.language === 'cpp'
                              ? 'bg-[#7091E6]/15 text-[#3D52A0] border border-[#7091E6]/35'
                              : 'bg-[#ADBBDA]/30 text-[#1E2548] border border-[#ADBBDA]'
                          }`}>
                            <LanguageIcon language={snippet.language} className="w-2.5 h-2.5 shrink-0" />
                            <span>{snippet.language === 'csharp' ? 'C#' : snippet.language.toUpperCase()}</span>
                          </span>
                          <span className="text-xs font-sans font-bold text-[#1E2548] group-hover:text-[#3D52A0] transition truncate">
                            {snippet.title}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onRunInDosbox(snippet);
                            }}
                            className="p-1 px-3 rounded-full bg-[#3D52A0] hover:bg-[#324382] text-white text-xs font-sans font-semibold flex items-center gap-1 shadow-xs"
                            title="Run in DOSBox"
                          >
                            <Play className="w-3 h-3 fill-current" /> RUN
                          </button>
                          <button
                            onClick={(e) => handleRemoveSnippet(activeCollection.id, snippet.id, e)}
                            className="p-1 text-[#8697C4] hover:text-red-500 rounded transition"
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

              <div className="pt-2 border-t border-[#ADBBDA]/40 text-[11px] font-sans text-[#8697C4]">
                Quick retrieval enabled: All collections are cached for offline retrieval.
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-[#8697C4] font-sans text-xs">
              Select or create a collection.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
