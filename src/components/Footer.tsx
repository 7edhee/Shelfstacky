import React from 'react';
import { Shield, FileText, Terminal, Zap, Globe, HardDrive, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenWelcome?: () => void;
  onOpenTicket?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy, onOpenTerms, onOpenWelcome, onOpenTicket }) => {
  return (
    <footer className="w-full bg-[#EDE8F5] border-t border-[#ADBBDA]/60 mt-16 text-[#8697C4] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-white border border-[#ADBBDA] flex items-center justify-center text-[#3D52A0] shadow-xs">
                <HardDrive className="w-4 h-4 text-[#3D52A0]" />
              </div>
              <span className="font-black text-sm text-[#1E2548] tracking-wider uppercase font-sans">
                SHELFSTACKY • FOUNDATIONS
              </span>
            </div>
            <p className="text-xs text-[#8697C4] max-w-md leading-relaxed font-sans font-medium">
              Curated ShelfStacky repository and interactive workbench for C, C++, and retro C# DOS programming. Includes direct Mode 13h VGA buffers, 3D math engines, demoscene effects, and ready-to-run dosbox.conf bundles.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono font-bold">
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#ADBBDA] text-[#3D52A0] shadow-xs">
                MS-DOS 6.22 / FreeDOS
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#ADBBDA] text-[#7091E6] shadow-xs">
                Turbo C++ 3.0 / DJGPP
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#ADBBDA] text-[#3D52A0] shadow-xs">
                Retro CRT Engine
              </span>
            </div>
          </div>

          {/* Col 2: Architecture & Deployment */}
          <div className="space-y-2.5 font-sans">
            <div className="text-xs font-extrabold text-[#1E2548] uppercase tracking-wider">
              Deployment & Cloud
            </div>
            <ul className="space-y-1.5 text-[#8697C4]">
              <li className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#7091E6]" />
                <span className="text-[#3D52A0] font-bold">Vercel Edge Optimized</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#3D52A0]" />
                <span className="text-[#3D52A0] font-bold">Cloudflare Global Caching</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-[#7091E6]" />
                <span className="text-[#3D52A0] font-bold">Supabase Sync Bridge</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#7091E6]" />
                <span className="text-[#3D52A0] font-bold">Username-Only Accounts</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Compliance */}
          <div className="space-y-2.5 font-sans">
            <div className="text-xs font-bold text-[#1E2548] uppercase tracking-wider">
              Legal Compliance
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={onOpenPrivacy}
                  className="flex items-center gap-1.5 text-[#3D52A0] hover:text-[#1E2548] transition font-medium"
                >
                  <Shield className="w-3.5 h-3.5 text-[#7091E6]" />
                  Privacy Policy (No Email Collected)
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenTerms}
                  className="flex items-center gap-1.5 text-[#3D52A0] hover:text-[#1E2548] transition font-medium"
                >
                  <FileText className="w-3.5 h-3.5 text-[#7091E6]" />
                  Terms of Service & Code Commons
                </button>
              </li>
              <li className="text-[11px] text-[#8697C4] pt-1 font-mono">
                Open source MIT / Unlicense sharing.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-[#ADBBDA]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#8697C4] font-mono">
          <div>
            © {new Date().getFullYear()} ShelfStacky. Foundations Theme.
          </div>
          <div className="flex items-center gap-3">
            {onOpenWelcome && (
              <>
                <button onClick={onOpenWelcome} className="hover:text-[#3D52A0] text-[#3D52A0] font-medium transition">Setup Wizard</button>
                <span>•</span>
              </>
            )}
            {onOpenTicket && (
              <>
                <button onClick={onOpenTicket} className="hover:text-[#3D52A0] text-[#3D52A0] font-medium transition">Admission Ticket</button>
                <span>•</span>
              </>
            )}
            <button onClick={onOpenPrivacy} className="hover:text-[#1E2548] transition">Privacy</button>
            <span>•</span>
            <button onClick={onOpenTerms} className="hover:text-[#1E2548] transition">Terms</button>
          </div>
        </div>
      </div>
    </footer>
  );
};
