import React from 'react';
import { Shield, FileText, Terminal, Heart, Zap, Globe, Github } from 'lucide-react';

interface FooterProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onOpenWelcome?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenPrivacy, onOpenTerms, onOpenWelcome }) => {
  return (
    <footer className="w-full bg-zinc-950 border-t border-zinc-850 mt-16 text-zinc-500 font-mono text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xl">💾</span>
              <span className="font-mono font-bold text-sm text-zinc-200 tracking-wider">
                DOSBOX STUDIO
              </span>
            </div>
            <p className="text-xs text-zinc-400 max-w-md leading-relaxed">
              Curated repository and interactive in-browser development hub for C, C++, and retro C# DOS programming. Includes direct Mode 13h VGA buffers, 3D math engines, demoscene effects, and ready-to-run dosbox.conf bundles.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-zinc-500">
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-emerald-400">
                MS-DOS 6.22 / FreeDOS
              </span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-blue-400">
                Turbo C++ 3.0 / DJGPP
              </span>
              <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-purple-400">
                Retro CRT Core
              </span>
            </div>
          </div>

          {/* Col 2: Architecture & Deployment */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Deployment & Cloud
            </div>
            <ul className="space-y-1.5 text-zinc-400">
              <li className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Vercel Edge Optimized</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-orange-400" />
                <span>Cloudflare Global Caching</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Supabase Sync Bridge</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="text-xs">🔒</span>
                <span>Username-Only Accounts</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Compliance */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
              Legal Compliance
            </div>
            <ul className="space-y-2">
              <li>
                <button
                  onClick={onOpenPrivacy}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-emerald-400 transition"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-500" />
                  Privacy Policy (No Email Collected)
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenTerms}
                  className="flex items-center gap-1.5 text-zinc-400 hover:text-blue-400 transition"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  Terms of Service & Code Commons
                </button>
              </li>
              <li className="text-[11px] text-zinc-500 pt-1">
                Open source MIT / Unlicense sharing.
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-zinc-850 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500">
          <div>
            © {new Date().getFullYear()} DOSBox Studio. Preserving 16-bit real-mode & 32-bit DPMI heritage.
          </div>
          <div className="flex items-center gap-4">
            {onOpenWelcome && (
              <>
                <button onClick={onOpenWelcome} className="hover:text-emerald-400 transition">Setup Wizard</button>
                <span>•</span>
              </>
            )}
            <button onClick={onOpenPrivacy} className="hover:text-zinc-300 transition">Privacy</button>
            <span>•</span>
            <button onClick={onOpenTerms} className="hover:text-zinc-300 transition">Terms</button>
            <span>•</span>
            <span>Vercel / Cloudflare Edge CDN</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
