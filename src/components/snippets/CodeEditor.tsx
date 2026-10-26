import React, { useState } from 'react';
import { Snippet, SnippetFile } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import JSZip from 'jszip';
import { 
  Copy, 
  Check, 
  Download, 
  FileCode, 
  Play, 
  GitFork, 
  Star, 
  Archive, 
  Cpu, 
  Tag, 
  Bookmark
} from 'lucide-react';

interface CodeEditorProps {
  snippet: Snippet;
  onRunInDosbox?: (snippet: Snippet) => void;
  onForkSnippet?: (snippet: Snippet) => void;
  onBookmarkSnippet?: (snippet: Snippet) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  snippet,
  onRunInDosbox,
  onForkSnippet,
  onBookmarkSnippet
}) => {
  const [activeFileIndex, setActiveFileIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [stars, setStars] = useState<number>(snippet.starsCount || 0);

  const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';

  const activeFile: SnippetFile = snippet.files[activeFileIndex] || snippet.files[0];

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      pcSpeaker.beep(900, 30, 0.1);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadSingleFile = () => {
    pcSpeaker.beep(750, 50, 0.12);
    StorageService.incrementDownloadCount(snippet.id);
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadZipPackage = async () => {
    setDownloading(true);
    pcSpeaker.fanfare();
    StorageService.incrementDownloadCount(snippet.id);

    try {
      const zip = new JSZip();
      snippet.files.forEach(f => {
        zip.file(f.name, f.content);
      });

      const readmeContent = `======================================================================
${snippet.title.toUpperCase()}
Compiler: ${snippet.compilerTarget}
Language: ${snippet.language.toUpperCase()}
Exported from DOSBox Studio
======================================================================

DESCRIPTION:
${snippet.description}

FILES INCLUDED:
${snippet.files.map(f => ` - ${f.name}`).join('\r\n')}

HOW TO RUN IN DOSBOX:
1. Extract into a folder (e.g. C:\\GAMES\\DEMO).
2. Launch DOSBox.
3. At the DOS prompt (Z:\\>), mount the folder:
     mount c C:\\GAMES\\DEMO
     c:
4. Build and execute:
     dosbox -conf DOSBOX.CONF
======================================================================
`;
      zip.file('README.TXT', readmeContent);

      const content = await zip.generateAsync({ type: 'blob' });
      const sanitizedName = snippet.title.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 24);
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sanitizedName}_dosbox_package.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    } finally {
      setDownloading(false);
    }
  };

  const handleStar = () => {
    const updated = StorageService.toggleStar(snippet.id);
    setStars(updated);
    pcSpeaker.beep(1000, 30, 0.12);
  };

  const lines = activeFile.content.split('\n');

  return (
    <div className="flex flex-col bg-zinc-900/90 border border-zinc-800 rounded-xl overflow-hidden shadow-sm">
      {/* Top Header - Clean and Focused */}
      <div className="p-4 sm:p-5 border-b border-zinc-800 bg-zinc-900/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase tracking-wide ${
                snippet.language === 'c' 
                  ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' 
                  : snippet.language === 'cpp' 
                  ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                  : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                {snippet.language === 'csharp' ? 'C#' : snippet.language.toUpperCase()}
              </span>

              <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-800/80 text-zinc-300 border border-zinc-700/60">
                <Cpu className="w-3 h-3 text-zinc-400" />
                {snippet.compilerTarget}
              </span>

              {snippet.isOfficialTemplate && (
                <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-zinc-800 text-amber-300 border border-amber-500/30">
                  Official Template
                </span>
              )}

              {snippet.forkedFrom && (
                <span className="flex items-center gap-1 text-[11px] font-mono text-zinc-400">
                  <GitFork className="w-3 h-3 text-purple-400" /> Forked from @{snippet.forkedFrom.author}
                </span>
              )}
            </div>

            <h1 className="text-lg sm:text-xl font-bold font-mono text-zinc-100 tracking-tight">
              {snippet.title}
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-2xl">
              {snippet.description}
            </p>
          </div>

          {/* Clean Action Buttons with Shortcut Badges */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onRunInDosbox && (
              <button
                onClick={() => {
                  pcSpeaker.beep(850, 40, 0.12);
                  onRunInDosbox(snippet);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-semibold rounded-lg transition active:scale-95"
                title={`Run in DOSBox (${modKey}+Enter)`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run</span>
                <kbd className="ml-1 px-1.5 py-0.2 rounded bg-emerald-700/40 text-[10px] text-zinc-950 font-mono font-bold">
                  {modKey}↵
                </kbd>
              </button>
            )}

            {onForkSnippet && (
              <button
                onClick={() => {
                  pcSpeaker.fanfare();
                  onForkSnippet(snippet);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-700/80 font-mono text-xs rounded-lg transition"
                title={`Fork to account (${modKey}+S)`}
              >
                <GitFork className="w-3.5 h-3.5 text-zinc-400" />
                <span>Fork</span>
                <kbd className="ml-1 px-1 py-0.2 rounded bg-zinc-900 text-[10px] text-zinc-400 font-mono">
                  {modKey}S
                </kbd>
              </button>
            )}

            {onBookmarkSnippet && (
              <button
                onClick={() => onBookmarkSnippet(snippet)}
                className="p-1.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 border border-zinc-700/80 rounded-lg transition"
                title={`Add to Collection (${modKey}+B)`}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            )}

            <button
              onClick={handleStar}
              className="flex items-center gap-1 px-2 py-1.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-300 border border-zinc-700/80 rounded-lg font-mono text-xs transition"
              title="Star"
            >
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30" />
              <span>{stars}</span>
            </button>
          </div>
        </div>

        {/* Minimal Tags */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-2.5 border-t border-zinc-800/60">
          <span className="text-[11px] font-mono text-zinc-500 flex items-center gap-1">
            <Tag className="w-3 h-3" /> Tags:
          </span>
          {snippet.tags.map(tag => (
            <span 
              key={tag}
              className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-zinc-850 text-zinc-400 border border-zinc-800"
            >
              #{tag}
            </span>
          ))}
          <span className="text-[11px] font-mono text-zinc-500 ml-auto">
            @{snippet.author.username}
          </span>
        </div>
      </div>

      {/* Tabs & Toolbar - Clean and Flat */}
      <div className="flex flex-wrap items-center justify-between px-3.5 py-1.5 bg-zinc-950/80 border-b border-zinc-800 gap-2">
        {/* File Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {snippet.files.map((file, idx) => (
            <button
              key={file.name}
              onClick={() => {
                setActiveFileIndex(idx);
                pcSpeaker.keyClick();
              }}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono transition ${
                activeFileIndex === idx
                  ? 'bg-zinc-850 text-zinc-100 font-semibold border border-zinc-750'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-zinc-400" />
              <span>{file.name}</span>
              {file.isMain && (
                <span className="text-[9px] px-1 py-0.2 rounded bg-zinc-800 text-emerald-400 font-normal">
                  MAIN
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Copy & Download Actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1 px-2.5 py-1 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 border border-zinc-750 rounded text-xs font-mono transition"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-400" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownloadSingleFile}
            className="flex items-center gap-1 px-2.5 py-1 bg-zinc-850 hover:bg-zinc-800 text-zinc-300 border border-zinc-750 rounded text-xs font-mono transition"
            title={`Download ${activeFile.name}`}
          >
            <Download className="w-3 h-3 text-zinc-400" />
            <span className="hidden sm:inline">File</span>
          </button>

          <button
            onClick={handleDownloadZipPackage}
            disabled={downloading}
            className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-750 text-zinc-200 border border-zinc-700 rounded text-xs font-mono font-medium transition"
            title="Download complete DOS project (.zip)"
          >
            <Archive className="w-3 h-3 text-indigo-400" />
            <span>{downloading ? 'Packing...' : 'ZIP'}</span>
          </button>
        </div>
      </div>

      {/* Code Editor Body */}
      <div className="relative font-mono text-xs bg-zinc-950 overflow-x-auto max-h-[520px] scrollbar-thin">
        <div className="flex min-w-full">
          {/* Line Numbers */}
          <div className="select-none py-3 px-3 bg-zinc-950 border-r border-zinc-850 text-zinc-600 text-right font-mono min-w-[50px]">
            {lines.map((_, i) => (
              <div key={i} className="leading-5 h-5">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Code Text */}
          <div className="py-3 px-4 flex-1 text-zinc-200 overflow-x-auto">
            <pre className="font-mono text-xs leading-5">
              <code>
                {lines.map((line, idx) => (
                  <div key={idx} className="h-5 hover:bg-zinc-900/50 whitespace-pre">
                    {formatSyntax(line)}
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-4 py-1.5 bg-zinc-950 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-500">
        <div className="flex items-center gap-3">
          <span>{lines.length} lines</span>
          <span>•</span>
          <span>{activeFile.content.length} bytes</span>
          <span>•</span>
          <span>CP437</span>
        </div>
        <div>
          <span>Target: {snippet.compilerTarget}</span>
        </div>
      </div>
    </div>
  );
};

function formatSyntax(line: string): React.ReactNode {
  if (line.trim().startsWith('/*') || line.trim().startsWith('*') || line.trim().startsWith('//')) {
    return <span className="text-zinc-500 italic">{line}</span>;
  }
  if (line.trim().startsWith('#include') || line.trim().startsWith('#define') || line.trim().startsWith('using ')) {
    return <span className="text-amber-400 font-medium">{line}</span>;
  }
  if (line.trim().startsWith('[') && line.trim().endsWith(']')) {
    return <span className="text-sky-400 font-semibold">{line}</span>;
  }
  if (line.includes('void ') || line.includes('int ') || line.includes('char ') || line.includes('class ') || line.includes('return ')) {
    return <span className="text-zinc-100">{line}</span>;
  }
  return <span className="text-zinc-300">{line}</span>;
}
