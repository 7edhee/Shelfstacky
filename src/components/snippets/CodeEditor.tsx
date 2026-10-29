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

  const getSourceExtension = (): '.c' | '.cpp' | '.cs' => {
    if (snippet.language === 'cpp') return '.cpp';
    if (snippet.language === 'csharp') return '.cs';
    return '.c';
  };

  const sourceExt = getSourceExtension();
  const sourceExtUpper = sourceExt.toUpperCase();
  const downloadSourceButtonText = `Download ${sourceExtUpper}`;

  const handleDownloadSourceFile = () => {
    pcSpeaker.beep(750, 50, 0.12);
    StorageService.incrementDownloadCount(snippet.id);

    // Identify primary source file (.c, .cpp, or .cs) or active file
    const sourceFile = snippet.files.find(f => {
      const lower = f.name.toLowerCase();
      return lower.endsWith('.c') || lower.endsWith('.cpp') || lower.endsWith('.cs');
    }) || activeFile;

    let targetFilename = sourceFile.name;
    const lowerName = targetFilename.toLowerCase();
    if (!lowerName.endsWith('.c') && !lowerName.endsWith('.cpp') && !lowerName.endsWith('.cs')) {
      const safeTitle = snippet.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 16).toUpperCase();
      targetFilename = `${safeTitle}${sourceExtUpper}`;
    }

    const blob = new Blob([sourceFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = targetFilename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
Exported from DOSBox Studio Foundations Edition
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
    <div className="flex flex-col bg-white rounded-2xl border border-[#ADBBDA]/60 overflow-hidden shadow-sm">
      {/* Top Header - Foundations Editorial Style */}
      <div className="p-5 border-b border-[#EDE8F5] bg-gradient-to-b from-white to-[#EDE8F5]/30">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                snippet.language === 'c' 
                  ? 'bg-[#3D52A0]/10 text-[#3D52A0] border border-[#3D52A0]/20' 
                  : snippet.language === 'cpp' 
                  ? 'bg-[#7091E6]/15 text-[#3D52A0] border border-[#7091E6]/30' 
                  : 'bg-[#ADBBDA]/30 text-[#1E2548] border border-[#ADBBDA]'
              }`}>
                {snippet.language === 'csharp' ? 'C#' : snippet.language.toUpperCase()}
              </span>

              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]/50">
                <Cpu className="w-3 h-3 text-[#7091E6]" />
                {snippet.compilerTarget}
              </span>

              {snippet.isOfficialTemplate && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#3D52A0] text-white font-medium">
                  Official Template
                </span>
              )}

              {snippet.forkedFrom && (
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#8697C4]">
                  <GitFork className="w-3 h-3 text-[#7091E6]" /> Forked from @{snippet.forkedFrom.author}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E2548] tracking-tight font-sans">
              {snippet.title}
            </h1>
            <p className="text-xs text-[#8697C4] leading-relaxed max-w-2xl">
              {snippet.description}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onRunInDosbox && (
              <button
                onClick={() => {
                  pcSpeaker.beep(850, 40, 0.12);
                  onRunInDosbox(snippet);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-[#3D52A0] hover:bg-[#2C3B78] text-white font-mono text-xs font-semibold rounded-full shadow-sm transition active:scale-95"
                title={`Run in DOSBox (${modKey}+Enter)`}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run</span>
                <kbd className="ml-1 px-1.5 py-0.2 rounded-full bg-white/20 text-[10px] text-white font-mono">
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
                className="flex items-center gap-1.5 px-3 py-2 bg-[#EDE8F5] hover:bg-[#ADBBDA]/40 text-[#3D52A0] border border-[#ADBBDA]/60 font-mono text-xs rounded-full transition"
                title={`Fork to account (${modKey}+S)`}
              >
                <GitFork className="w-3.5 h-3.5 text-[#7091E6]" />
                <span>Fork</span>
                <kbd className="ml-1 px-1 py-0.2 rounded bg-white text-[10px] text-[#3D52A0] font-mono border border-[#ADBBDA]/40">
                  {modKey}S
                </kbd>
              </button>
            )}

            {onBookmarkSnippet && (
              <button
                onClick={() => onBookmarkSnippet(snippet)}
                className="p-2 bg-[#EDE8F5] hover:bg-[#ADBBDA]/40 text-[#3D52A0] border border-[#ADBBDA]/60 rounded-full transition"
                title={`Add to Collection (${modKey}+B)`}
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            )}

            {/* Download Source Code Button (.C, .CPP, or .CS) */}
            <button
              onClick={handleDownloadSourceFile}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA] font-mono text-xs font-bold rounded-full shadow-xs transition active:scale-95 cursor-pointer"
              title={`Download currently displayed snippet as ${sourceExtUpper} source file`}
            >
              <Download className="w-3.5 h-3.5 text-[#3D52A0]" />
              <span>{downloadSourceButtonText}</span>
            </button>

            <button
              onClick={handleStar}
              className="flex items-center gap-1 px-2.5 py-2 bg-[#EDE8F5] hover:bg-[#ADBBDA]/40 text-[#3D52A0] border border-[#ADBBDA]/60 rounded-full font-mono text-xs transition"
              title="Star"
            >
              <Star className="w-3.5 h-3.5 text-[#7091E6] fill-[#7091E6]/40" />
              <span>{stars}</span>
            </button>
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-3 border-t border-[#EDE8F5]">
          <span className="text-[11px] font-mono text-[#8697C4] flex items-center gap-1">
            <Tag className="w-3 h-3" /> Tags:
          </span>
          {snippet.tags.map(tag => (
            <span 
              key={tag}
              className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]/40"
            >
              #{tag}
            </span>
          ))}
          <span className="text-[11px] font-mono text-[#8697C4] ml-auto">
            Author: <strong className="text-[#3D52A0]">@{snippet.author.username}</strong>
          </span>
        </div>
      </div>

      {/* Tabs & Toolbar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2 bg-[#EDE8F5]/60 border-b border-[#ADBBDA]/40 gap-2">
        {/* File Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {snippet.files.map((file, idx) => (
            <button
              key={file.name}
              onClick={() => {
                setActiveFileIndex(idx);
                pcSpeaker.keyClick();
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono transition ${
                activeFileIndex === idx
                  ? 'bg-white text-[#3D52A0] font-bold shadow-xs border border-[#ADBBDA]'
                  : 'text-[#8697C4] hover:text-[#1E2548] hover:bg-white/60'
              }`}
            >
              <FileCode className="w-3.5 h-3.5 text-[#7091E6]" />
              <span>{file.name}</span>
              {file.isMain && (
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-[#3D52A0]/10 text-[#3D52A0] font-bold">
                  MAIN
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopyCode}
            className="flex items-center gap-1 px-3 py-1 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]/80 rounded-full text-xs font-mono transition shadow-xs"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-[#7091E6]" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            onClick={handleDownloadSourceFile}
            className="flex items-center gap-1.5 px-3 py-1 bg-white hover:bg-[#EDE8F5] text-[#3D52A0] border border-[#ADBBDA]/80 rounded-full text-xs font-mono font-bold transition shadow-xs cursor-pointer active:scale-95"
            title={`Download ${sourceExtUpper} source file`}
          >
            <Download className="w-3.5 h-3.5 text-[#3D52A0]" />
            <span>{downloadSourceButtonText}</span>
          </button>

          <button
            onClick={handleDownloadZipPackage}
            disabled={downloading}
            className="flex items-center gap-1 px-3 py-1 bg-[#3D52A0] hover:bg-[#2C3B78] text-white rounded-full text-xs font-mono font-medium transition shadow-xs"
            title="Download full DOS bundle (.zip)"
          >
            <Archive className="w-3 h-3 text-[#ADBBDA]" />
            <span>{downloading ? 'Packing...' : 'ZIP'}</span>
          </button>
        </div>
      </div>

      {/* Code Editor Body - Deep architectural navy for perfect contrast */}
      <div className="relative font-mono text-xs bg-[#161D3B] text-zinc-100 overflow-x-auto max-h-[500px] scrollbar-thin">
        <div className="flex min-w-full">
          {/* Line Numbers */}
          <div className="select-none py-3 px-3.5 bg-[#121730] border-r border-[#262F59] text-[#7091E6]/60 text-right font-mono min-w-[50px]">
            {lines.map((_, i) => (
              <div key={i} className="leading-5 h-5 text-[11px]">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Code Text */}
          <div className="py-3 px-4 flex-1 text-zinc-200 overflow-x-auto">
            <pre className="font-mono text-xs leading-5">
              <code>
                {lines.map((line, idx) => (
                  <div key={idx} className="h-5 hover:bg-[#202952] whitespace-pre">
                    {formatSyntax(line)}
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="px-4 py-2 bg-[#EDE8F5]/60 border-t border-[#ADBBDA]/40 flex items-center justify-between text-[11px] font-mono text-[#8697C4]">
        <div className="flex items-center gap-3">
          <span>{lines.length} lines</span>
          <span>•</span>
          <span>{activeFile.content.length} bytes</span>
          <span>•</span>
          <span>CP437 ASCII</span>
        </div>
        <div>
          <span>Target: <strong className="text-[#3D52A0]">{snippet.compilerTarget}</strong></span>
        </div>
      </div>
    </div>
  );
};

function formatSyntax(line: string): React.ReactNode {
  if (line.trim().startsWith('/*') || line.trim().startsWith('*') || line.trim().startsWith('//')) {
    return <span className="text-[#8697C4] italic">{line}</span>;
  }
  if (line.trim().startsWith('#include') || line.trim().startsWith('#define') || line.trim().startsWith('using ')) {
    return <span className="text-[#7091E6] font-semibold">{line}</span>;
  }
  if (line.trim().startsWith('[') && line.trim().endsWith(']')) {
    return <span className="text-cyan-300 font-bold">{line}</span>;
  }
  if (line.includes('void ') || line.includes('int ') || line.includes('char ') || line.includes('class ') || line.includes('return ')) {
    return <span className="text-white font-medium">{line}</span>;
  }
  return <span className="text-[#ADBBDA]">{line}</span>;
}
