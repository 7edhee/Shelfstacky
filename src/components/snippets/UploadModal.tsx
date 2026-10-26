import React, { useState } from 'react';
import { Snippet, User, Language, Category, CompilerTarget } from '../../types';
import { StorageService } from '../../services/storage';
import { pcSpeaker } from '../../services/audio';
import { X, Upload, FileCode, CheckCircle, AlertCircle, Plus, Trash2 } from 'lucide-react';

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
    printf("Hello from DOSBox Studio!\\n");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-700/80 rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-emerald-400" />
            <h2 className="text-lg font-bold font-mono text-zinc-100">
              Upload DOS Code / Template
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {!currentUser && (
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-xs font-mono text-amber-300">
              <span>You need a quick user account (no email required) to publish codes.</span>
              <button
                type="button"
                onClick={onRequestAuth}
                className="px-3 py-1 bg-amber-500 text-zinc-950 font-bold rounded"
              >
                Sign In / Sign Up
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-xs font-mono text-red-400">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-xs font-mono text-zinc-300">Snippet Title *</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g., Mode X 320x240 Unchained VGA Scroller"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-zinc-300">Language</label>
              <select
                value={language}
                onChange={e => handleLanguageChange(e.target.value as Language)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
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
              <label className="text-xs font-mono text-zinc-300">Category</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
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
              <label className="text-xs font-mono text-zinc-300">Target Compiler</label>
              <select
                value={compilerTarget}
                onChange={e => setCompilerTarget(e.target.value as CompilerTarget)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
              >
                <option value="Turbo C++ 3.0">Turbo C++ 3.0</option>
                <option value="DJGPP (GCC 32-bit)">DJGPP (GCC 32-bit)</option>
                <option value="Open Watcom 11.0">Open Watcom 11.0</option>
                <option value="Borland C++ 3.1">Borland C++ 3.1</option>
                <option value="Cosmos / Retro C#">Cosmos / Retro C#</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-zinc-300">Interactive Runner Visualizer</label>
              <select
                value={simulationType}
                onChange={e => setSimulationType(e.target.value as any)}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-sm text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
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
              <label className="text-xs font-mono text-zinc-300">Short Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Explain what this template does, memory models, interrupts used..."
                rows={2}
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-xs text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-mono text-zinc-300">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="vga, assembly, pit8253, 3d"
                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-750 rounded-lg text-xs text-zinc-100 font-mono focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Multi-file Editor */}
          <div className="space-y-2 border-t border-zinc-800 pt-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-mono text-zinc-300 font-bold">
                Project Files ({files.length})
              </label>
              <button
                type="button"
                onClick={handleAddFile}
                className="flex items-center gap-1 text-xs font-mono text-emerald-400 hover:text-emerald-300"
              >
                <Plus className="w-3.5 h-3.5" /> Add Additional File (.H, .CONF, .BAT)
              </button>
            </div>

            {files.map((file, idx) => (
              <div key={idx} className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-4 h-4 text-emerald-400" />
                    <input
                      type="text"
                      value={file.name}
                      onChange={e => {
                        const updated = [...files];
                        updated[idx].name = e.target.value;
                        setFiles(updated);
                      }}
                      className="bg-zinc-900 px-2 py-1 rounded text-xs font-mono text-zinc-100 border border-zinc-750"
                    />
                    {file.isMain && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded">
                        MAIN ENTRYPOINT
                      </span>
                    )}
                  </div>

                  {!file.isMain && (
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      className="text-zinc-500 hover:text-red-400 p-1"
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
                  className="w-full p-2 bg-zinc-900 border border-zinc-800 rounded font-mono text-xs text-zinc-200 focus:outline-none focus:border-zinc-600"
                />
              </div>
            ))}
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-mono text-xs transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-mono text-xs font-bold transition shadow-lg shadow-emerald-950/40"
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
