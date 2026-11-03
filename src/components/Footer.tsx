import React from 'react';
import { Shield, FileText, Terminal, Zap, Globe, HardDrive, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenWelcome?: () => void;
  onOpenTicket?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  onOpenPrivacy, 
  onOpenTerms, 
  onOpenWelcome, 
  onOpenTicket 
}) => {
  return (
    <footer className="w-full bg-[#EDE8F5]/80 border-t border-[#ADBBDA]/60 mt-20 text-xs text-[#8697C4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-[#3D52A0] text-white flex items-center justify-center font-bold text-xs shadow-xs">
                x86
              </div>
              <span className="font-extrabold text-sm tracking-tight text-[#1E2548] font-sans">
                ShelfStacky Foundations Edition
              </span>
            </div>
            <p className="text-xs text-[#8697C4] max-w-md leading-relaxed font-sans font-medium">
              Curated ShelfStacky repository and interactive workbench for C, C++, and retro C# DOS programming. Includes direct Mode 13h VGA buffers, 3D math engines, demoscene effects, and ready-to-run dosbox.conf bundles.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-full bg-white border border-[#ADBBDA] text-[#3D52A0] font-bold">
                MS-DOS 6.22 / FreeDOS
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-[#ADBBDA] text-[#1E2548]">
                Turbo C++ 3.0 / DJGPP
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white border border-[#ADBBDA] text-[#3D52A0]">
                Retro CRT Engine
              </span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-[#1E2548]">
              Workspace
            </h4>
            <ul className="space-y-1.5 font-sans">
              {onOpenWelcome && (
                <li>
                  <button
                    onClick={onOpenWelcome}
                    className="hover:text-[#3D52A0] transition cursor-pointer flex items-center gap-1.5"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#3D52A0]" />
                    <span>Setup Workspace Wizard</span>
                  </button>
                </li>
              )}
              {onOpenTicket && (
                <li>
                  <button
                    onClick={onOpenTicket}
                    className="hover:text-[#3D52A0] transition cursor-pointer flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#3D52A0]" />
                    <span>Tear Admission Ticket</span>
                  </button>
                </li>
              )}
              <li className="flex items-center gap-1.5 text-[#8697C4]">
                <HardDrive className="w-3.5 h-3.5" />
                <span>Zero-Email Account Storage</span>
              </li>
              <li className="flex items-center gap-1.5 text-[#8697C4]">
                <Terminal className="w-3.5 h-3.5" />
                <span>Borland Turbo C Ready</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Compliance & Legal */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-[#1E2548]">
              Legal & Privacy
            </h4>
            <ul className="space-y-1.5 font-sans">
              <li>
                <button
                  onClick={onOpenPrivacy}
                  className="hover:text-[#3D52A0] transition cursor-pointer flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#3D52A0]" />
                  <span>Privacy Policy</span>
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenTerms}
                  className="hover:text-[#3D52A0] transition cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5 text-[#3D52A0]" />
                  <span>Terms of Service</span>
                </button>
              </li>
              <li className="flex items-center gap-1.5 text-[#8697C4]">
                <Globe className="w-3.5 h-3.5" />
                <span>Cloudflare Edge Caching</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright & micro info */}
        <div className="pt-6 border-t border-[#ADBBDA]/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-sans">
          <div>
            © {new Date().getFullYear()} ShelfStacky Foundations Edition. Released under MIT & Public Domain retro licences.
          </div>
          <div className="flex items-center gap-3">
            <span>Client-side emulation via WebAssembly & Canvas</span>
            <span>•</span>
            <span className="font-mono text-[#3D52A0] font-bold">VGA 320x200</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
