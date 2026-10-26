import React, { useState } from 'react';
import { X, Shield, FileText, CheckCircle } from 'lucide-react';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'privacy' | 'terms';
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'privacy'
}) => {
  const [tab, setTab] = useState<'privacy' | 'terms'>(defaultTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-750 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950 shrink-0">
          <div className="flex items-center gap-2">
            {tab === 'privacy' ? (
              <Shield className="w-5 h-5 text-emerald-400" />
            ) : (
              <FileText className="w-5 h-5 text-blue-400" />
            )}
            <h2 className="text-base font-bold font-mono text-zinc-100">
              {tab === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-zinc-800 bg-zinc-950/70 px-6 shrink-0">
          <button
            onClick={() => setTab('privacy')}
            className={`py-2.5 px-4 font-mono text-xs font-semibold border-b-2 transition ${
              tab === 'privacy'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => setTab('terms')}
            className={`py-2.5 px-4 font-mono text-xs font-semibold border-b-2 transition ${
              tab === 'terms'
                ? 'border-blue-500 text-blue-400'
                : 'border-transparent text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Terms of Service
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs font-mono text-zinc-300 leading-relaxed scrollbar-thin">
          {tab === 'privacy' ? (
            <>
              <div className="p-3 bg-emerald-950/30 border border-emerald-800/40 rounded-lg text-emerald-300">
                <strong>Executive Summary:</strong> DOSBox Studio prioritizes retro digital privacy. We do not require, collect, or store your email address, phone number, or real identity.
              </div>

              <h4 className="text-sm font-bold text-zinc-100">1. Information We Collect</h4>
              <p>
                When you create an account, we solely store your chosen username and a cryptographic hash of your custom password. No email address is required or stored. If you upload code snippets or curate collections, those text files and titles are stored to enable retrieval and community sharing.
              </p>

              <h4 className="text-sm font-bold text-zinc-100">2. Local Storage & Edge Caching</h4>
              <p>
                To provide instantaneous response times without server delays, your active session, starred items, and personal notebooks are retained in your browser's Local Storage. Static assets and code downloads are distributed via Cloudflare and Vercel edge networks to reduce worldwide latency.
              </p>

              <h4 className="text-sm font-bold text-zinc-100">3. Third-Party Integrations</h4>
              <p>
                If you configure optional Supabase backend synchronization, your credentials and database records are transmitted directly to your configured Supabase project instance according to your project's security rules.
              </p>

              <h4 className="text-sm font-bold text-zinc-100">4. Data Deletion</h4>
              <p>
                You can delete your local stored data, collections, or uploaded snippets at any time directly through the user interface or by clearing your browser cache.
              </p>

              <div className="pt-2 text-[11px] text-zinc-500">
                Effective Date: October 2026. Compliant with international data privacy standards and retrocomputing principles.
              </div>
            </>
          ) : (
            <>
              <div className="p-3 bg-blue-950/30 border border-blue-800/40 rounded-lg text-blue-300">
                <strong>Community Standard:</strong> All templates, routines, and demoscene source codes are provided for educational and creative retrocomputing purposes.
              </div>

              <h4 className="text-sm font-bold text-zinc-100">1. Code Sharing & Open Source Licensing</h4>
              <p>
                By publishing or uploading C, C++, or C# code to DOSBox Studio, you grant users worldwide a perpetual, non-exclusive license to inspect, copy, compile, fork, and download your routines under the MIT or Unlicense open source terms.
              </p>

              <h4 className="text-sm font-bold text-zinc-100">2. Forking and Attribution</h4>
              <p>
                When you fork an existing code snippet, original author attribution is preserved in the header. You may modify, extend, and adapt forked code for your personal or commercial retro projects.
              </p>

              <h4 className="text-sm font-bold text-zinc-100">3. Acceptable Use</h4>
              <p>
                You agree not to upload malicious payloads, disruptive executable viruses, ransomware, or infringing copyrighted proprietary game assets. All routines must run within safe DOSBox emulation bounds.
              </p>

              <h4 className="text-sm font-bold text-zinc-100">4. Disclaimer of Warranty</h4>
              <p>
                Source codes and dosbox.conf files are provided "as is", without warranty of any kind. DOSBox Studio is not affiliated with Microsoft Corporation or DOSBox Team. DOS is a registered trademark of Microsoft.
              </p>

              <div className="pt-2 text-[11px] text-zinc-500">
                Last updated: October 2026. Governed by open source software commons guidelines.
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 bg-zinc-950 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-mono text-xs rounded-lg transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
