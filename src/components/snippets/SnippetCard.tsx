import React, { useState } from 'react';
import { Snippet } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { 
  Play, 
  GitFork, 
  Download, 
  Copy, 
  Check, 
  Star, 
  Bookmark 
} from 'lucide-react';

interface SnippetCardProps {
  snippet: Snippet;
  isSelected?: boolean;
  onSelect: (snippet: Snippet) => void;
  onRunInDosbox: (snippet: Snippet) => void;
  onFork: (snippet: Snippet) => void;
  onBookmark: (snippet: Snippet) => void;
}

export const SnippetCard: React.FC<SnippetCardProps> = ({
  snippet,
  isSelected,
  onSelect,
  onRunInDosbox,
  onFork,
  onBookmark
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [stars, setStars] = useState<number>(snippet.starsCount || 0);

  const mainFile = snippet.files.find(f => f.isMain) || snippet.files[0];

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(mainFile.content);
      setCopied(true);
      pcSpeaker.beep(850, 30, 0.1);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    pcSpeaker.beep(750, 40, 0.12);
    StorageService.incrementDownloadCount(snippet.id);
    const blob = new Blob([mainFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = mainFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleStar = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = StorageService.toggleStar(snippet.id);
    setStars(updated);
    pcSpeaker.beep(1000, 30, 0.12);
  };

  return (
    <div
      onClick={() => onSelect(snippet)}
      className={`group relative flex flex-col justify-between bg-zinc-900/70 rounded-xl border p-4 transition-all duration-150 cursor-pointer hover:bg-zinc-900 hover:border-zinc-700 ${
        isSelected
          ? 'border-emerald-500/80 ring-1 ring-emerald-500/30 bg-zinc-900'
          : 'border-zinc-800/90'
      }`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
              snippet.language === 'c'
                ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                : snippet.language === 'cpp'
                ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
            }`}>
              {snippet.language === 'csharp' ? 'C#' : snippet.language.toUpperCase()}
            </span>

            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-850 text-zinc-400 border border-zinc-800 truncate max-w-[130px]">
              {snippet.compilerTarget}
            </span>

            {snippet.isOfficialTemplate && (
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
                Official
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleStar}
              className="p-1 rounded text-zinc-500 hover:text-amber-400 hover:bg-zinc-800 transition"
              title="Star"
            >
              <Star className="w-3.5 h-3.5 fill-current text-zinc-600 hover:text-amber-400" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBookmark(snippet);
              }}
              className="p-1 rounded text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition"
              title="Save to collection"
            >
              <Bookmark className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-sm font-bold font-mono text-zinc-100 group-hover:text-emerald-400 transition-colors line-clamp-1 mb-1">
          {snippet.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed mb-3">
          {snippet.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {snippet.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-850 text-zinc-500 border border-zinc-800"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Info & Action Bar */}
      <div className="pt-2.5 border-t border-zinc-800/70 flex items-center justify-between gap-2 mt-auto">
        {/* Author / Stats */}
        <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500 truncate">
          <span>@{snippet.author.username}</span>
          <span>•</span>
          <span className="flex items-center gap-0.5" title="Forks">
            <GitFork className="w-3 h-3 text-zinc-500" /> {snippet.forksCount}
          </span>
          <span>•</span>
          <span className="flex items-center gap-0.5" title="Stars">
            <Star className="w-3 h-3 text-amber-500/70 fill-amber-500/30" /> {stars}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition"
            title="Copy code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleDownload}
            className="p-1.5 rounded bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition"
            title="Download file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onFork(snippet);
            }}
            className="p-1.5 rounded bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-purple-300 transition"
            title="Fork snippet"
          >
            <GitFork className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onRunInDosbox(snippet);
            }}
            className="flex items-center gap-1 px-2 py-1 bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-semibold rounded transition"
            title="Run in DOSBox"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>Run</span>
          </button>
        </div>
      </div>
    </div>
  );
};
