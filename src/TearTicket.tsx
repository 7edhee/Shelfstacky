import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { pcSpeaker } from './services/audio';
import { Scissors, CheckCircle, RotateCw } from 'lucide-react';

export interface TearTicketProps {
  image?: string;
  imageAlt?: string;
  stub?: ReactNode;
  orientation?: 'horizontal' | 'vertical';
  scrim?: boolean;
  imageRadius?: number;
  onTear?: () => void;
  width?: number;
  height?: number;
  stubSize?: number;
  radius?: number;
  holes?: number;
  holeSize?: number;
  notch?: number;
  roughness?: number;
  tearAngle?: number;
  stretch?: number;
  resistance?: number;
  rotate?: number;
  tilt?: boolean;
  tiltMax?: number;
  tiltReach?: number;
  parallax?: number;
  perspective?: number;
  background?: string;
  color?: string;
  border?: boolean;
  borderWidth?: number;
  recenter?: boolean;
  children?: ReactNode;
  className?: string;
}

export default function TearTicket({
  image = '/spectrum.jpg',
  imageAlt = 'Visitors in a walkway of coloured glass',
  stub,
  orientation = 'horizontal',
  scrim = true,
  imageRadius = 6,
  onTear,
  width = 330,
  height = 170,
  stubSize = 110,
  radius = 14,
  holes = 8,
  holeSize = 4,
  notch = 2.5,
  roughness = 0,
  tearAngle = 25,
  stretch = 22,
  resistance = 0.45,
  rotate = 2,
  tilt = true,
  tiltMax = 6,
  tiltReach = 200,
  parallax = 4,
  perspective = 1000,
  background = '#27272a',
  color = '#f5f5f5',
  border = true,
  borderWidth = 1,
  recenter = true,
  children,
  className = ''
}: TearTicketProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // 3D Tilt state
  const [tiltAngles, setTiltAngles] = useState({ x: 0, y: 0 });
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  // Tearing state
  const [isDragging, setIsDragging] = useState(false);
  const [dragProgress, setDragProgress] = useState(0); // 0 to 1
  const [isTorn, setIsTorn] = useState(false);
  const startDragPosRef = useRef({ x: 0, y: 0 });

  // Handle pointer tilt
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!tilt || !containerRef.current || isDragging) return;

    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const diffX = e.clientX - centerX;
    const diffY = e.clientY - centerY;

    const clamp = (val: number, max: number) => Math.max(-max, Math.min(max, val));
    const factorX = diffX / (tiltReach || 260);
    const factorY = diffY / (tiltReach || 260);

    const tiltX = clamp(-factorY * tiltMax, tiltMax);
    const tiltY = clamp(factorX * tiltMax, tiltMax);

    setTiltAngles({ x: tiltX, y: tiltY });
    setParallaxOffset({
      x: clamp(factorX * parallax, parallax),
      y: clamp(factorY * parallax, parallax)
    });
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    if (recenter && !isDragging) {
      setTiltAngles({ x: 0, y: 0 });
      setParallaxOffset({ x: 0, y: 0 });
    }
  };

  // Drag-to-tear logic
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isTorn) return;
    setIsDragging(true);
    startDragPosRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleDragMove = (e: React.PointerEvent) => {
    if (!isDragging || isTorn) return;

    const deltaX = Math.abs(e.clientX - startDragPosRef.current.x);
    const deltaY = Math.max(0, e.clientY - startDragPosRef.current.y);
    const distance = Math.hypot(deltaX, deltaY);

    const maxDrag = (stretch || 30) / (resistance || 0.45);
    const progress = Math.min(1, distance / maxDrag);
    setDragProgress(progress);

    // Audio tear sound effect as it progresses
    if (Math.random() < 0.25) {
      pcSpeaker.beep(300 + Math.random() * 200, 15, 0.05);
    }

    if (progress >= 1) {
      completeTear();
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    if (dragProgress > 0.65) {
      completeTear();
    } else {
      setDragProgress(0);
    }
  };

  const completeTear = () => {
    setIsTorn(true);
    setIsDragging(false);
    setDragProgress(1);
    pcSpeaker.fanfare();
    if (onTear) {
      onTear();
    }
  };

  const resetTicket = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsTorn(false);
    setDragProgress(0);
    pcSpeaker.beep(700, 40, 0.1);
  };

  // Generate perforated holes along divider
  const holePositions = Array.from({ length: holes }).map((_, i) => {
    const step = 100 / (holes + 1);
    return step * (i + 1);
  });

  const mainWidth = width - stubSize;
  const currentRotate = isHovered ? rotate : rotate;
  const transformStyle = `perspective(${perspective}px) rotateZ(${currentRotate}deg) rotateX(${tiltAngles.x}deg) rotateY(${tiltAngles.y}deg)`;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: transformStyle,
        transition: isDragging ? 'none' : 'transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)'
      }}
      className={`relative select-none touch-none filter drop-shadow-2xl ${className}`}
    >
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          borderRadius: `${radius}px`,
          backgroundColor: background,
          color: color,
          borderColor: border ? 'rgba(255,255,255,0.12)' : 'transparent',
          borderWidth: border ? `${borderWidth}px` : 0
        }}
        className="relative flex overflow-hidden border shadow-2xl font-mono"
      >
        {/* ================= MAIN TICKET BODY ================= */}
        <div
          style={{ width: `${mainWidth}px` }}
          className="relative h-full flex flex-col justify-between p-3 overflow-hidden"
        >
          {/* Background image with parallax */}
          {image && (
            <div
              style={{
                borderRadius: `${imageRadius}px`,
                transform: `translate(${parallaxOffset.x}px, ${parallaxOffset.y}px) scale(1.04)`
              }}
              className="absolute inset-1.5 overflow-hidden transition-transform duration-100 ease-out z-0 pointer-events-none"
            >
              <img
                src={image}
                alt={imageAlt}
                className="w-full h-full object-cover"
                onError={(e) => {
                  // Fallback vibrant spectrum gradient if image is not reachable
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              {/* Fallback spectrum gradient behind img */}
              <div className="absolute inset-0 bg-gradient-to-tr from-rose-600 via-amber-500 to-indigo-600 opacity-90 -z-10" />

              {/* Scrim Overlay */}
              {scrim && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
              )}
            </div>
          )}

          {/* Top content */}
          <div className="relative z-10 flex items-center justify-between text-[10px] tracking-wider uppercase font-bold text-white/90">
            <span className="px-1.5 py-0.5 rounded bg-black/40 backdrop-blur-md border border-white/20">
              ADMISSION
            </span>
            <span className="text-white/70 text-[9px] font-sans font-bold tracking-tight">SHELFSTACKY</span>
          </div>

          {/* Children (e.g. <span>Spectrum</span>) */}
          <div className="relative z-10 my-auto py-1">
            <div className="text-lg sm:text-xl font-extrabold tracking-tight text-white drop-shadow-md">
              {children || <span>Spectrum</span>}
            </div>
            <p className="text-[10px] text-white/80 line-clamp-1 mt-0.5 drop-shadow">
              {imageAlt}
            </p>
          </div>

          {/* Bottom Bar */}
          <div className="relative z-10 flex items-center justify-between text-[9px] text-white/80 pt-1 border-t border-white/20">
            <span>SEC A • ROW 01</span>
            <span>GA PASS</span>
          </div>
        </div>

        {/* ================= PERFORATION LINE & NOTCHES ================= */}
        <div
          style={{ left: `${mainWidth}px` }}
          className="absolute inset-y-0 w-0 z-20 flex flex-col justify-between items-center pointer-events-none"
        >
          {/* Top Semicircle Cutout Notch */}
          <div
            style={{
              width: `${notch * 5}px`,
              height: `${notch * 2.5}px`,
              borderRadius: `0 0 ${notch * 2.5}px ${notch * 2.5}px`,
              marginTop: `-${borderWidth}px`
            }}
            className="bg-zinc-950 shadow-inner"
          />

          {/* Perforated Holes */}
          <div className="flex-1 w-full flex flex-col justify-between items-center py-1.5">
            {holePositions.map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: `${holeSize}px`,
                  height: `${holeSize}px`,
                  borderRadius: '50%'
                }}
                className="bg-zinc-950 shadow-inner transform -translate-x-1/2"
              />
            ))}
          </div>

          {/* Bottom Semicircle Cutout Notch */}
          <div
            style={{
              width: `${notch * 5}px`,
              height: `${notch * 2.5}px`,
              borderRadius: `${notch * 2.5}px ${notch * 2.5}px 0 0`,
              marginBottom: `-${borderWidth}px`
            }}
            className="bg-zinc-950 shadow-inner"
          />
        </div>

        {/* ================= STUB (TEARABLE PART) ================= */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handleDragMove}
          onPointerUp={handlePointerUp}
          style={{
            width: `${stubSize}px`,
            transform: isTorn
              ? `translate(40px, 48px) rotate(${tearAngle * 1.3}deg) scale(0.92)`
              : isDragging
              ? `translate(${dragProgress * stretch}px, ${dragProgress * 15}px) rotate(${dragProgress * tearAngle}deg)`
              : 'translate(0, 0)',
            opacity: isTorn ? 0.35 : 1,
            transition: isDragging ? 'none' : 'transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.35s ease',
            cursor: isTorn ? 'default' : isDragging ? 'grabbing' : 'grab'
          }}
          className="relative h-full flex flex-col justify-between p-2.5 bg-zinc-850/95 border-l border-dashed border-zinc-700/80 z-10"
        >
          {/* Tear Hint or Stamp */}
          <div className="flex items-center justify-between text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
            <span>STUB</span>
            {!isTorn ? (
              <span className="flex items-center gap-1 text-emerald-400 animate-pulse text-[9px]">
                <Scissors className="w-2.5 h-2.5" /> TEAR
              </span>
            ) : (
              <span className="text-red-400 flex items-center gap-1 text-[9px]">
                <CheckCircle className="w-2.5 h-2.5" /> USED
              </span>
            )}
          </div>

          {/* Stub Content */}
          <div className="my-auto py-0.5">
            {stub ? (
              <div className="space-y-1 text-[11px]">
                {stub}
              </div>
            ) : (
              <div className="space-y-0.5">
                <h3 className="font-bold text-zinc-100 text-xs">Admit one</h3>
                <p className="text-[10px] text-zinc-400 leading-tight">Rooftop gallery · Until 30 Nov</p>
                <span className="text-[9px] text-emerald-400/90 font-mono block">No. 284619</span>
              </div>
            )}
          </div>

          {/* Barcode Simulation on Stub */}
          <div className="pt-1.5 border-t border-zinc-750/70">
            <div className="flex items-center justify-between h-3.5 gap-0.5 opacity-60">
              {[2, 1, 3, 1, 3, 1, 2, 3, 1, 2, 3, 1, 2, 2, 1].map((w, i) => (
                <div
                  key={i}
                  style={{ width: `${w}px` }}
                  className="h-full bg-zinc-300"
                />
              ))}
            </div>
            <div className="text-[8px] text-center text-zinc-500 mt-0.5 font-mono">
              ★ 284619 ★
            </div>
          </div>

          {/* Used Stamp Overlay */}
          {isTorn && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-xs rounded-r-xl pointer-events-none">
              <div className="px-2.5 py-0.5 border-2 border-red-500/80 text-red-400 font-extrabold text-xs uppercase tracking-widest rotate-[-12deg] rounded shadow-lg">
                VALIDATED
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reset Button if torn */}
      {isTorn && (
        <button
          onClick={resetTicket}
          className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 bg-zinc-900 border border-zinc-700/80 rounded-full text-zinc-300 hover:text-white text-[11px] font-mono shadow-md transition"
        >
          <RotateCw className="w-3 h-3" /> Reset Ticket
        </button>
      )}
    </div>
  );
}
