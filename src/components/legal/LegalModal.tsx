import React, { useState } from 'react';
import { X, Shield, FileText } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E2548]/40 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-white border border-[#ADBBDA] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] block-pedestal">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#ADBBDA]/60 bg-[#EDE8F5]/60 shrink-0">
          <div className="flex items-center gap-2">
            {tab === 'privacy' ? (
              <Shield className="w-5 h-5 text-[#3D52A0]" />
            ) : (
              <FileText className="w-5 h-5 text-[#3D52A0]" />
            )}
            <h2 className="text-base font-bold font-sans text-[#1E2548]">
              {tab === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-[#8697C4] hover:text-[#1E2548] hover:bg-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#ADBBDA]/60 bg-[#EDE8F5]/30 px-6 shrink-0">
          <button
            onClick={() => setTab('privacy')}
            className={`py-3 px-4 font-sans text-xs font-bold border-b-2 transition ${
              tab === 'privacy'
                ? 'border-[#3D52A0] text-[#3D52A0]'
                : 'border-transparent text-[#8697C4] hover:text-[#1E2548]'
            }`}
          >
            Privacy Policy
          </button>
          <button
            onClick={() => setTab('terms')}
            className={`py-3 px-4 font-sans text-xs font-bold border-b-2 transition ${
              tab === 'terms'
                ? 'border-[#3D52A0] text-[#3D52A0]'
                : 'border-transparent text-[#8697C4] hover:text-[#1E2548]'
            }`}
          >
            Terms of Service
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs font-sans text-[#1E2548] leading-relaxed scrollbar-thin">
          {tab === 'privacy' ? (
            <>
              <div className="p-3.5 bg-[#EDE8F5] border border-[#ADBBDA] rounded-2xl text-[#3D52A0] font-medium">
                <strong>Executive Summary:</strong> ShelfStacky Retro Library prioritizes retro digital privacy. We do not require, collect, or store your email address, phone number, or real identity.
              </div>

              <h4 className="text-sm font-extrabold text-[#1E2548]">1. Information We Collect</h4>
              <p className="text-[#8697C4] font-medium">
                When you create an account, we solely store your chosen username and a cryptographic hash of your custom password. No email address is required or stored. If you upload code snippets or curate collections, those text files and titles are stored to enable retrieval and community sharing.
              </p>

              <h4 className="text-sm font-extrabold text-[#1E2548]">2. Local Storage & Edge Caching</h4>
              <p className="text-[#8697C4] font-medium">
                To provide instantaneous response times without server delays, your active session, starred items, and personal notebooks are retained in your browser's Local Storage. Static assets and code downloads are distributed via Cloudflare and Vercel edge networks to reduce worldwide latency.
              </p>

              <h4 className="text-sm font-extrabold text-[#1E2548]">3. Third-Party Integrations</h4>
              <p className="text-[#8697C4] font-medium">
                If you configure optional Supabase backend synchronization, your credentials and database records are transmitted directly to your configured Supabase project instance according to your project's security rules.
              </p>

              <h4 className="text-sm font-extrabold text-[#1E2548]">4. Data Deletion</h4>
              <p className="text-[#8697C4] font-medium">
                You can delete your local stored data, collections, or uploaded snippets at any time directly through the user interface or by clearing your browser cache.
              </p>

              <div className="pt-2 text-[11px] text-[#8697C4]">
                Effective Date: 2026. Compliant with international data privacy standards and retrocomputing principles.
              </div>
            </>
          ) : (
            <>
              <div className="p-3.5 bg-[#EDE8F5] border border-[#ADBBDA] rounded-2xl text-[#3D52A0] font-medium">
                <strong>Community Standard:</strong> All templates, routines, and demoscene source codes are provided for educational and creative retrocomputing purposes.
              </div>

              <h4 className="text-sm font-extrabold text-[#1E2548]">1. Code Sharing & Open Source Licensing</h4>
              <p className="text-[#8697C4] font-medium">
                By publishing or uploading C, C++, or C# code to ShelfStacky, you grant users worldwide a perpetual, non-exclusive license to inspect, copy, compile, fork, and download your routines under the MIT or Unlicense open source terms.
              </p>

              <h4 className="text-sm font-extrabold text-[#1E2548]">2. Forking and Attribution</h4>
              <p className="text-[#8697C4] font-medium">
                When you fork an existing code snippet, original author attribution is preserved in the header. You may modify, extend, and adapt forked code for your personal or commercial retro projects.
              </p>

              <h4 className="text-sm font-bold text-[#1E2548]">3. Acceptable Use</h4>
              <p className="text-[#8697C4] font-medium">
                You agree not to upload malicious payloads, disruptive executable viruses, ransomware, or infringing copyrighted proprietary game assets. All routines must run within safe DOSBox emulation bounds.
              </p>

              <h4 className="text-sm font-bold text-[#1E2548]">4. Disclaimer of Warranty</h4>
              <p className="text-[#8697C4] font-medium">
                Source codes and dosbox.conf files are provided "as is", without warranty of any kind. Foundations is not affiliated with Microsoft Corporation or DOSBox Team. DOS is a registered trademark of Microsoft.
              </p>

              <div className="pt-2 text-[11px] text-[#8697C4]">
                Last updated: 2026. Governed by open source software commons guidelines.
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-[#ADBBDA]/60 bg-[#EDE8F5]/40 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-1.5 bg-[#3D52A0] hover:bg-[#324382] text-white font-sans text-xs font-bold rounded-full transition shadow-xs"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
