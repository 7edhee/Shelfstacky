import React, { useState } from 'react';
import { Snippet, User, Language, Category, CompilerTarget } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { X, Upload, FileCode, AlertCircle, Plus, Trash2 } from 'lucide-react';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onSnippetUploaded: (newSnippet: Snippet) => void;
  onRequestAuth: () => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onSnippetUploaded,
  onRequestAuth
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState<Language>('c');
  const [category, setCategory] = useState<Category>('graphics');
  const [compilerTarget, setCompilerTarget] = useState<CompilerTarget>('Turbo C++ 3.0');
  const [simulationType, setSimulationType] = useState<Snippet['simulationType']>('mode13h');
  const [tags, setTags] = useState('mode13h, vga, retro');

  // Multi-file state
  const [files, setFiles] = useState<{ name: string; content: string; language: any; isMain: boolean }[]>([
    {
      name: 'MAIN.C',
      language: 'c',
      isMain: true,
      content: `/*
 * USER DOS SUBMISSION
 * Target: MS-DOS / DOSBox
 */

#include <dos.h>
#include <conio.h>
#include <stdio.h>

int main(void) {
    printf("Hello from ShelfStacky!\\n");
    return 0;
}
`
    },
    {
      name: 'DOSBOX.CONF',
      language: 'ini',
      isMain: false,
      content: `[cpu]
core=normal
cycles=15000

[autoexec]
mount c .
c:
`
    }
  ]);

  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    const ext = lang === 'c' ? 'C' : lang === 'cpp' ? 'CPP' : 'CS';
    const updated = [...files];
    updated[0].name = `MAIN.${ext}`;
    updated[0].language = lang;
    setFiles(updated);
  };

  const handleAddFile = () => {
    setFiles([
      ...files,
      {
        name: `EXTRA${files.length}.H`,
        language: 'c',
        isMain: false,
        content: `// Header utility\n#ifndef EXTRA_H\n#define EXTRA_H\n\n#endif\n`
      }
    ]);
  };

  const handleRemoveFile = (index: number) => {
    if (files.length <= 1) return;
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentUser) {
      onRequestAuth();
      return;
    }

    if (!title.trim()) {
      setError('Please provide a title for your DOS code snippet.');
      return;
    }

    if (!files[0].content.trim()) {
      setError('Main source file cannot be empty.');
      return;
    }

    const tagList = tags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const newSnippet: Snippet = {
      id: 'snip_usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      title: title.trim(),
      description: description.trim() || 'Uploaded DOS routine.',
      language,
      category,
      compilerTarget,
      simulationType,
      author: {
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar
      },
      files,
      tags: tagList.length > 0 ? tagList : ['dos', language],
      forksCount: 0,
      downloadsCount: 0,
      starsCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isOfficialTemplate: false
    };

    StorageService.saveCustomSnippet(newSnippet);
    pcSpeaker.fanfare();
    onSnippetUploaded(newSnippet);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white border border-[#ADBBDA] rounded-3xl shadow-2xl overflow-hidden my-8 block-pedestal">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ADBBDA]/60 bg-[#EDE8F5]/60">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-[#3D52A0]" />
            <h2 className="text-lg font-extrabold font-sans text-[#1E2548]">
              Upload DOS Code / Template
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8697C4] hover:text-[#1E2548] hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {!currentUser && (
            <div className="p-3 bg-[#EDE8F5] border border-[#ADBBDA] rounded-2xl flex items-center justify-between text-xs font-sans text-[#3D52A0] font-semibold">
              <span>You need a quick user account (no email required) to publish codes.</span>
              <button
                type="button"
                onClick={onRequestAuth}
                className="px-3.5 py-1 bg-[#3D52A0] text-white rounded-full font-bold shadow-xs hover:bg-[#324382]"
              >
                Sign In / Sign Up
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-xs font-sans text-red-600 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Snippet Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., Mode X 320x240 Unchained VGA Scroller"
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Language</label>
              <select
                value={language}
                onChange={e => handleLanguageChange(e.target.value as Language)}
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              >
                <option value="c">C (Classic / Turbo C)</option>
                <option value="cpp">C++ (DJGPP / Watcom)</option>
                <option value="csharp">C# (Retro / Cosmos)</option>
              </select>
            </div>
          </div>

          {/* Category, Compiler & Simulation Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as Category)}
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              >
                <option value="graphics">VGA Graphics (Mode 13h)</option>
                <option value="games">Game Engine & Loops</option>
                <option value="audio">PC Speaker & SoundBlaster</option>
                <option value="demoscene">Demoscene & VFX</option>
                <option value="interrupts">Hardware & Interrupts</option>
                <option value="textmode">Text Mode 80x25 / GUI</option>
                <option value="math">Math & Algorithms</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Target Compiler</label>
              <select
                value={compilerTarget}
                onChange={e => setCompilerTarget(e.target.value as CompilerTarget)}
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              >
                <option value="Turbo C++ 3.0">Turbo C++ 3.0</option>
                <option value="DJGPP (GCC 32-bit)">DJGPP (GCC 32-bit)</option>
                <option value="Open Watcom 11.0">Open Watcom 11.0</option>
                <option value="Borland C++ 3.1">Borland C++ 3.1</option>
                <option value="Cosmos / Retro C#">Cosmos / Retro C#</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Interactive Runner</label>
              <select
                value={simulationType}
                onChange={e => setSimulationType(e.target.value as any)}
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-sm text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              >
                <option value="mode13h">Mode 13h Gradient & Canvas</option>
                <option value="cube">3D Wireframe Cube</option>
                <option value="fire">Demoscene Fire Simulation</option>
                <option value="plasma">Trigonometric Plasma</option>
                <option value="raycaster">Wolfenstein Raycaster</option>
                <option value="starfield">3D Starfield Warp</option>
                <option value="speaker">PC Speaker Oscilloscope</option>
                <option value="life">Conway's Game of Life</option>
                <option value="textgui">Turbo Vision Text Window</option>
              </select>
            </div>
          </div>

          {/* Description & Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Short Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Explain what this template does, memory models, interrupts used..."
                rows={2}
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-xs text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-sans font-semibold text-[#1E2548]">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="vga, assembly, pit8253, 3d"
                className="w-full px-3.5 py-2 bg-[#EDE8F5]/30 border border-[#ADBBDA] rounded-xl text-xs text-[#1E2548] font-sans focus:outline-none focus:border-[#3D52A0]"
              />
            </div>
          </div>

          {/* Multi-file Editor */}
          <div className="space-y-3 border-t border-[#ADBBDA]/40 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-sans text-[#1E2548] font-bold">
                Project Files ({files.length})
              </label>
              <button
                type="button"
                onClick={handleAddFile}
                className="flex items-center gap-1 text-xs font-sans font-bold text-[#3D52A0] hover:text-[#1E2548]"
              >
                <Plus className="w-3.5 h-3.5" /> Add Additional File (.H, .CONF, .BAT)
              </button>
            </div>

            {files.map((file, idx) => (
              <div key={idx} className="bg-white p-3.5 rounded-2xl border border-[#ADBBDA]/60 space-y-2 shadow-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-[#3D52A0]" />
                    <input
                      type="text"
                      value={file.name}
                      onChange={e => {
                        const updated = [...files];
                        updated[idx].name = e.target.value;
                        setFiles(updated);
                      }}
                      className="bg-[#EDE8F5]/50 px-2.5 py-1 rounded-lg text-xs font-mono font-bold text-[#1E2548] border border-[#ADBBDA]"
                    />
                    {file.isMain && (
                      <span className="text-[10px] font-sans font-bold text-[#3D52A0] bg-[#EDE8F5] px-2 py-0.5 rounded-full border border-[#ADBBDA]/60">
                        MAIN ENTRYPOINT
                      </span>
                    )}
                  </div>

                  {!file.isMain && (
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className="text-[#8697C4] hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <textarea
                  value={file.content}
                  onChange={e => {
                    const updated = [...files];
                    updated[idx].content = e.target.value;
                    setFiles(updated);
                  }}
                  rows={6}
                  className="w-full p-3 bg-[#141A33] border border-[#2E3B70] rounded-xl font-mono text-xs text-[#EDE8F5] focus:outline-none focus:border-[#7091E6]"
                />
              </div>
            ))}
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#ADBBDA]/40">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full bg-white hover:bg-[#EDE8F5] text-[#8697C4] font-sans text-xs font-medium border border-[#ADBBDA] transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-6 py-2 rounded-full bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-xs font-bold transition shadow-md shadow-[#3D52A0]/20"
            >
              <Upload className="w-4 h-4" />
              Publish to Library
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
