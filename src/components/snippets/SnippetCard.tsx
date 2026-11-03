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
import { LanguageIcon } from '../common/LanguageIcon';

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
      className={`group relative flex flex-col justify-between rounded-2xl p-5 transition-all duration-200 cursor-pointer block-pedestal ${
        isSelected
          ? 'border-[#3D52A0] ring-2 ring-[#7091E6]/40 shadow-md'
          : 'border-[#ADBBDA]/70 bg-white hover:border-[#7091E6]'
      }`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
              snippet.language === 'c'
                ? 'bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]'
                : snippet.language === 'cpp'
                ? 'bg-[#E0E7FF] text-[#4338CA] border border-[#C7D2FE]'
                : 'bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]'
            }`}>
              <LanguageIcon language={snippet.language} className="w-3 h-3 shrink-0" />
              <span>{snippet.language === 'csharp' ? 'C#' : snippet.language.toUpperCase()}</span>
            </span>

            <span className="text-[10px] font-mono bg-[#EDE8F5]/60 text-[#8697C4] border border-[#ADBBDA]/60 px-2 py-0.5 rounded-full truncate max-w-[130px]">
              {snippet.compilerTarget}
            </span>

            {snippet.isOfficialTemplate && (
              <span className="text-[10px] font-mono bg-[#3D52A0]/10 text-[#3D52A0] border border-[#3D52A0]/20 px-2 py-0.5 rounded-full font-semibold">
                Official
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleStar}
              className="p-1 rounded-full text-[#8697C4] hover:text-[#3D52A0] hover:bg-[#EDE8F5] transition"
              title="Star"
            >
              <Star className="w-3.5 h-3.5 fill-current text-[#ADBBDA] hover:text-[#3D52A0]" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onBookmark(snippet);
              }}
              className="p-1 rounded-full text-[#8697C4] hover:text-[#3D52A0] hover:bg-[#EDE8F5] transition"
              title="Save to collection"
            >
              <Bookmark className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title with prominent visual language emblem */}
        <div className="flex items-start gap-2.5 mb-2">
          <div 
            className={`mt-0.5 w-7 h-7 rounded-xl flex items-center justify-center shrink-0 border shadow-xs transition-transform group-hover:scale-105 ${
              snippet.language === 'c'
                ? 'bg-[#EDE8F5] text-[#3D52A0] border-[#ADBBDA]'
                : snippet.language === 'cpp'
                ? 'bg-[#E0E7FF] text-[#4338CA] border-[#C7D2FE]'
                : 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]'
            }`}
            title={`Language: ${snippet.language === 'csharp' ? 'C#' : snippet.language.toUpperCase()}`}
          >
            <LanguageIcon language={snippet.language} className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-extrabold text-[#1E2548] line-clamp-1 font-sans group-hover:text-[#3D52A0] transition-colors">
              {snippet.title}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-xs text-[#8697C4] line-clamp-2 leading-relaxed mb-3 font-sans font-medium">
          {snippet.description}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {snippet.tags.slice(0, 3).map(tag => (
            <span
              key={tag}
              className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EDE8F5]/50 text-[#8697C4] border border-[#ADBBDA]/40"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {/* Footer Info & Action Bar */}
      <div className="pt-3 border-t border-[#ADBBDA]/40 flex items-center justify-between gap-2 mt-auto">
        {/* Author / Stats */}
        <div className="flex items-center gap-2 text-[11px] text-[#8697C4] font-mono truncate">
          <span>@{snippet.author.username}</span>
          <span>•</span>
          <span className="flex items-center gap-0.5" title="Forks">
            <GitFork className="w-3 h-3 text-[#3D52A0]" /> {snippet.forksCount}
          </span>
          <span>•</span>
          <span className="flex items-center gap-0.5" title="Stars">
            <Star className="w-3 h-3 text-[#3D52A0] fill-[#3D52A0]/30" /> {stars}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-full bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] transition"
            title="Copy code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleDownload}
            className="p-1.5 rounded-full bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] transition"
            title="Download file"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onFork(snippet);
            }}
            className="p-1.5 rounded-full bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] transition"
            title="Fork snippet"
          >
            <GitFork className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onRunInDosbox(snippet);
            }}
            className="flex items-center gap-1 px-3 py-1 bg-[#3D52A0] hover:bg-[#324382] text-white font-mono text-xs font-bold rounded-full shadow-xs transition active:scale-95"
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
