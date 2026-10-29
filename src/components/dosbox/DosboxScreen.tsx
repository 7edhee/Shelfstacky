import React, { useEffect, useRef, useState } from 'react';
import { Snippet } from '../../types';
import { pcSpeaker } from '../../services/audio';
import { 
  Play, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  Terminal, 
  Sliders, 
  Sparkles,
  Tv
} from 'lucide-react';

interface DosboxScreenProps {
  activeSnippet?: Snippet | null;
  onSelectSnippet?: (snippet: Snippet) => void;
}

export const DosboxScreen: React.FC<DosboxScreenProps> = ({ activeSnippet }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const commandInputRef = useRef<HTMLInputElement | null>(null);

  // CRT & simulation states - clean, sharp developer default
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [crtMode, setCrtMode] = useState<'vga' | 'amber' | 'green'>('vga');
  const [scanlines, setScanlines] = useState<boolean>(false);
  const [curvature, setCurvature] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(60);

  // Terminal command mode
  const [terminalHistory, setTerminalHistory] = useState<string[]>([
    'ShelfStacky x86 Emulation Core v0.74-3',
    'MS-DOS Version 6.22 (C) 1981-1994 Microsoft Corp.',
    'Memory: 640 KB Base Conventional RAM, 15,360 KB Extended (XMS)',
    'Mounted virtual drive C: -> /SRC/WORKSPACE',
    'Type "HELP" for commands or click "RUN DEMO".',
    ''
  ]);
  const [currentInput, setCurrentInput] = useState<string>('');
  const [isConsoleActive, setIsConsoleActive] = useState<boolean>(false);

  // Simulation variables ref
  const animStateRef = useRef({
    frame: 0,
    angleX: 0,
    angleY: 0,
    angleZ: 0,
    stars: [] as { x: number; y: number; z: number }[],
    fireBuffer: [] as number[][],
    lifeGrid: [] as number[][],
    plasmaSin: [] as number[],
    lastTime: performance.now(),
    framesCount: 0
  });

  // Toggle Mute
  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    pcSpeaker.setMuted(next);
    if (!next) pcSpeaker.beep(600, 50, 0.1);
  };

  // Switch to Fullscreen
  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Reboot / reset DOS
  const handleReset = () => {
    pcSpeaker.bootChime();
    animStateRef.current.frame = 0;
    animStateRef.current.angleX = 0;
    animStateRef.current.angleY = 0;
    setTerminalHistory([
      'Rebooting system [Ctrl+Alt+Del]...',
      'DOSBox Studio x86 Real-Mode BIOS initialized.',
      'Memory Test: 16384 KB OK',
      'C:\\> '
    ]);
  };

  // Initialize stars, fire buffers, etc.
  useEffect(() => {
    const state = animStateRef.current;
    // 350 3D Stars
    state.stars = [];
    for (let i = 0; i < 350; i++) {
      state.stars.push({
        x: (Math.random() - 0.5) * 400,
        y: (Math.random() - 0.5) * 300,
        z: Math.random() * 250 + 1
      });
    }

    // Fire grid 200 rows x 320 cols
    state.fireBuffer = [];
    for (let y = 0; y < 100; y++) {
      state.fireBuffer.push(new Array(160).fill(0));
    }

    // Life grid 40 x 25
    state.lifeGrid = [];
    for (let y = 0; y < 25; y++) {
      const row = [];
      for (let x = 0; x < 50; x++) {
        row.push(Math.random() > 0.75 ? 1 : 0);
      }
      state.lifeGrid.push(row);
    }

    // Sine table for plasma
    state.plasmaSin = [];
    for (let i = 0; i < 256; i++) {
      state.plasmaSin.push(Math.floor(128 + 127 * Math.sin((i * Math.PI) / 64)));
    }
  }, []);

  // Main Graphics Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = (time: number) => {
      // Calculate FPS
      const state = animStateRef.current;
      state.framesCount++;
      if (time - state.lastTime >= 1000) {
        setFps(state.framesCount);
        state.framesCount = 0;
        state.lastTime = time;
      }

      const width = canvas.width;
      const height = canvas.height;

      // Draw background
      ctx.fillStyle = '#08080c';
      ctx.fillRect(0, 0, width, height);

      const simType = activeSnippet?.simulationType || 'cube';

      if (isConsoleActive) {
        // Draw DOS Console / Terminal text directly onto screen
        ctx.fillStyle = crtMode === 'amber' ? '#ffb000' : crtMode === 'green' ? '#33ff33' : '#a8b2d1';
        ctx.font = '14px "VT323", "Fira Code", monospace';
        let yOffset = 24;
        const visibleLines = terminalHistory.slice(-16);
        visibleLines.forEach(line => {
          ctx.fillText(line, 20, yOffset);
          yOffset += 18;
        });

        // Prompt
        ctx.fillText(`C:\\> ${currentInput}${Math.floor(time / 400) % 2 === 0 ? '_' : ''}`, 20, yOffset);
      } else {
        // Render Graphical Mode (Simulations)
        if (simType === 'cube') {
          // 3D Rotating Cube in Mode 13h
          render3DCube(ctx, width, height, state, crtMode);
        } else if (simType === 'fire') {
          // Demoscene Fire
          renderFire(ctx, width, height, state, crtMode);
        } else if (simType === 'plasma') {
          // Trigonometric Plasma
          renderPlasma(ctx, width, height, state, crtMode);
        } else if (simType === 'raycaster') {
          // Wolfenstein 3D Raycaster simulation
          renderRaycaster(ctx, width, height, state, crtMode);
        } else if (simType === 'starfield') {
          // 3D Starfield Warp
          renderStarfield(ctx, width, height, state, crtMode);
        } else if (simType === 'speaker') {
          // Audio / PC Speaker visualizer
          renderSpeaker(ctx, width, height, state, crtMode);
        } else if (simType === 'life') {
          // Conway's Game of Life
          renderLife(ctx, width, height, state, crtMode);
        } else {
          // Mode 13h starter gradient & test pattern
          renderMode13h(ctx, width, height, state, crtMode);
        }

        // Overlay status header
        ctx.fillStyle = 'rgba(10, 15, 25, 0.75)';
        ctx.fillRect(0, 0, width, 22);
        ctx.fillStyle = crtMode === 'amber' ? '#ffb000' : crtMode === 'green' ? '#33ff33' : '#64ffda';
        ctx.font = '12px "VT323", monospace';
        ctx.fillText(`[DOSBOX 0.74-3] MODE 13h (320x200 256C) | SPEED: ${fps} FPS | ${activeSnippet?.title?.toUpperCase().substring(0, 38) || 'MAIN.EXE'}`, 8, 15);
      }

      state.frame++;
      if (isRunning) {
        animId = requestAnimationFrame(render);
      }
    };

    if (isRunning) {
      animId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isRunning, crtMode, isConsoleActive, activeSnippet, currentInput, terminalHistory, fps]);

  // Command input handler
  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = currentInput.trim().toUpperCase();
    if (!cmd) return;

    pcSpeaker.beep(1200, 30, 0.1);
    const newHistory = [...terminalHistory, `C:\\> ${currentInput}`];

    if (cmd === 'HELP') {
      newHistory.push(
        'Available MS-DOS commands:',
        '  DIR          - List files in current directory',
        '  RUN          - Switch to live graphical demo mode',
        '  COMPILE      - Simulate Borland Turbo C++ compilation',
        '  CLS          - Clear CRT screen',
        '  VER          - Display DOS version information',
        '  COLOR <MODE> - Change CRT phosphor (VGA, AMBER, GREEN)',
        '  MEM          - Display conventional & XMS memory',
        '  BEEP         - Test Intel 8253 PC speaker square wave'
      );
    } else if (cmd === 'DIR' || cmd === 'LS') {
      newHistory.push(
        ' Volume in drive C is DOSBOX_VIRT',
        ' Volume Serial Number is 1337-BEEF',
        ' Directory of C:\\WORKSPACE',
        '',
        'MAIN     C          3,248  03-24-26  12:00p',
        'DOSBOX   CONF       1,102  03-24-26  12:00p',
        'BUILD    BAT          214  03-24-26  12:00p',
        'MAIN     EXE       48,192  03-24-26  12:01p',
        '        4 File(s)     52,756 bytes',
        '        0 Dir(s)  15,488,000 bytes free'
      );
    } else if (cmd === 'RUN' || cmd === 'MAIN.EXE' || cmd === 'EXEC') {
      newHistory.push('Launching MAIN.EXE in Mode 13h (320x200)...');
      setIsConsoleActive(false);
    } else if (cmd === 'COMPILE' || cmd === 'TCC') {
      newHistory.push(
        'Borland Turbo C++ Version 3.00 (C) 1990-1992 Borland Intl.',
        'Compiling: MAIN.C',
        'Linking: MAIN.OBJ + CS.LIB -> MAIN.EXE',
        'Warning: 0, Errors: 0. Generated 48,192 bytes executable.'
      );
    } else if (cmd === 'CLS') {
      setTerminalHistory([]);
      setCurrentInput('');
      return;
    } else if (cmd === 'VER') {
      newHistory.push('MS-DOS Version 6.22 [DOSBox Studio Core]');
    } else if (cmd.startsWith('COLOR')) {
      const parts = cmd.split(' ');
      if (parts[1] === 'AMBER') setCrtMode('amber');
      else if (parts[1] === 'GREEN') setCrtMode('green');
      else setCrtMode('vga');
      newHistory.push(`Phosphor display set to ${parts[1] || 'VGA'}.`);
    } else if (cmd === 'BEEP') {
      pcSpeaker.fanfare();
      newHistory.push('Sound sent to 8253 timer chip (ports 0x43, 0x42, 0x61).');
    } else if (cmd === 'MEM') {
      newHistory.push(
        'Memory Type        Total       Used       Free',
        '----------------  --------   --------   --------',
        'Conventional        640 KB      84 KB     556 KB',
        'Extended (XMS)   15,360 KB   2,048 KB  13,312 KB',
        'Total Memory     16,000 KB   2,132 KB  13,868 KB'
      );
    } else {
      newHistory.push(`Bad command or file name: "${cmd}"`);
      pcSpeaker.errorBeep();
    }

    setTerminalHistory(newHistory);
    setCurrentInput('');
  };

  // Keyboard sound feedback
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentInput(e.target.value);
    pcSpeaker.keyClick();
  };

  return (
    <div 
      ref={containerRef}
      className={`relative flex flex-col bg-[#141A33] rounded-2xl border border-[#2E3B70] shadow-xl overflow-hidden transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'w-full'
      }`}
    >
      {/* Top Monitor Bezel */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#10152B] border-b border-[#26315E] text-xs select-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#7091E6] animate-pulse"></span>
          <span className="font-mono font-extrabold text-[#EDE8F5] text-xs">ShelfStacky Terminal</span>
          <span className="text-[#8697C4]">/</span>
          <span className="font-mono text-[#ADBBDA] text-xs truncate max-w-[200px]">
            {activeSnippet ? activeSnippet.title : 'Standby'}
          </span>
        </div>

        {/* Top Controls */}
        <div className="flex items-center gap-1.5">
          {/* Mode Switcher */}
          <div className="flex items-center bg-[#0C1021] border border-[#26315E] rounded-full p-0.5">
            <button
              onClick={() => setIsConsoleActive(false)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition flex items-center gap-1 ${
                !isConsoleActive ? 'bg-[#3D52A0] text-white font-medium shadow-xs' : 'text-[#8697C4] hover:text-[#EDE8F5]'
              }`}
            >
              <Play className="w-3 h-3" /> Demo
            </button>
            <button
              onClick={() => {
                setIsConsoleActive(true);
                setTimeout(() => commandInputRef.current?.focus(), 100);
              }}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition flex items-center gap-1 ${
                isConsoleActive ? 'bg-[#3D52A0] text-white font-medium shadow-xs' : 'text-[#8697C4] hover:text-[#EDE8F5]'
              }`}
            >
              <Terminal className="w-3 h-3" /> C:\&gt;
            </button>
          </div>

          {/* CRT Phosphor Palette */}
          <div className="hidden sm:flex items-center bg-[#0C1021] border border-[#26315E] rounded-full p-0.5">
            <button
              onClick={() => setCrtMode('vga')}
              title="VGA 256 Color Mode"
              className={`px-2 py-0.5 text-[10px] font-mono rounded-full ${
                crtMode === 'vga' ? 'bg-[#7091E6]/30 text-[#ADBBDA] font-bold' : 'text-[#8697C4]'
              }`}
            >
              VGA
            </button>
            <button
              onClick={() => setCrtMode('amber')}
              title="Amber Phosphor CRT"
              className={`px-2 py-0.5 text-[10px] font-mono rounded-full ${
                crtMode === 'amber' ? 'bg-amber-600/40 text-amber-200 font-bold' : 'text-[#8697C4]'
              }`}
            >
              AMBER
            </button>
            <button
              onClick={() => setCrtMode('green')}
              title="Green Phosphor CRT"
              className={`px-2 py-0.5 text-[10px] font-mono rounded-full ${
                crtMode === 'green' ? 'bg-emerald-600/40 text-emerald-200 font-bold' : 'text-[#8697C4]'
              }`}
            >
              GREEN
            </button>
          </div>

          {/* Audio toggle */}
          <button
            onClick={handleToggleMute}
            className={`p-1.5 rounded border border-zinc-700/60 hover:bg-zinc-800 transition ${
              isMuted ? 'text-zinc-500' : 'text-emerald-400'
            }`}
            title={isMuted ? 'Unmute PC Speaker' : 'Mute PC Speaker'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Reset button */}
          <button
            onClick={handleReset}
            className="p-1.5 rounded border border-zinc-700/60 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
            title="Reboot DOS (Ctrl+Alt+Del)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen button */}
          <button
            onClick={handleToggleFullscreen}
            className="p-1.5 rounded border border-zinc-700/60 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Screen Area with CRT Shader & Scanline Effects */}
      <div 
        className={`relative w-full aspect-[4/3] max-h-[500px] bg-black flex items-center justify-center overflow-hidden cursor-crosshair select-none ${
          curvature ? 'crt-curvature' : ''
        }`}
        onClick={() => {
          if (isConsoleActive) commandInputRef.current?.focus();
        }}
      >
        {/* Real Canvas Rendering Element */}
        <canvas
          ref={canvasRef}
          width={640}
          height={400}
          className={`w-full h-full object-contain image-rendering-pixelated ${
            crtMode === 'amber' ? 'crt-amber' : crtMode === 'green' ? 'crt-green' : ''
          }`}
        />

        {/* Scanlines Overlay */}
        {scanlines && (
          <div 
            className="absolute inset-0 pointer-events-none opacity-40 mix-blend-overlay"
            style={{
              background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.6) 0px, rgba(0,0,0,0.6) 1px, transparent 1px, transparent 2px)'
            }}
          />
        )}

        {/* CRT Glass Reflection / Vignette */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, transparent 65%, rgba(0,0,0,0.85) 100%)',
            boxShadow: 'inset 0 0 80px rgba(0,0,0,0.9)'
          }}
        />

        {/* Subtle Horizontal Refresh Beam */}
        <div className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-white/5 to-transparent pointer-events-none animate-scanline" />
      </div>

      {/* Hidden input for terminal command typing */}
      {isConsoleActive && (
        <form onSubmit={handleCommandSubmit} className="flex items-center px-4 py-2 bg-[#0C1021] border-t border-[#26315E]">
          <span className="font-mono text-[#7091E6] mr-2 text-sm font-bold">C:\&gt;</span>
          <input
            ref={commandInputRef}
            type="text"
            value={currentInput}
            onChange={handleInputChange}
            placeholder="Type DOS command (DIR, RUN, COMPILE, CLS, HELP, BEEP)..."
            className="flex-1 bg-transparent font-mono text-sm text-[#EDE8F5] focus:outline-none placeholder:text-[#8697C4]/60"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1 bg-[#3D52A0] hover:bg-[#7091E6] text-white font-mono text-xs font-bold rounded-full transition shadow-xs"
          >
            EXEC
          </button>
        </form>
      )}

      {/* Bottom Status & Tuner Bar */}
      <div className="flex flex-wrap items-center justify-between px-4 py-2 bg-[#0C1021] border-t border-[#26315E] text-[11px] font-mono text-[#8697C4] gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7091E6]"></span>
            CYCLES: <strong className="text-[#EDE8F5]">20,000 / AUTO</strong>
          </span>
          <span className="hidden sm:inline text-zinc-600">|</span>
          <span className="hidden sm:inline">
            CORE: <strong className="text-zinc-200">NORMAL x86</strong>
          </span>
          <span className="hidden sm:inline text-zinc-600">|</span>
          <span>
            RENDER: <strong className="text-zinc-200">320x200 MODE 13h</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setScanlines(!scanlines)}
            className={`flex items-center gap-1 hover:text-zinc-200 ${
              scanlines ? 'text-emerald-400' : 'text-zinc-600'
            }`}
          >
            <Sliders className="w-3 h-3" /> Scanlines: {scanlines ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={() => setCurvature(!curvature)}
            className={`flex items-center gap-1 hover:text-zinc-200 ${
              curvature ? 'text-emerald-400' : 'text-zinc-600'
            }`}
          >
            <Tv className="w-3 h-3" /> Curvature: {curvature ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// REAL GRAPHICAL DEMOS SIMULATION ENGINE (MODE 13h, 3D, DEMOPARTY)
// -------------------------------------------------------------

function render3DCube(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  state.angleX += 0.02;
  state.angleY += 0.035;
  state.angleZ += 0.015;

  const vertices = [
    [-60, -60, -60], [ 60, -60, -60],
    [ 60,  60, -60], [-60,  60, -60],
    [-60, -60,  60], [ 60, -60,  60],
    [ 60,  60,  60], [-60,  60,  60]
  ];

  const edges = [
    [0,1], [1,2], [2,3], [3,0],
    [4,5], [5,6], [6,7], [7,4],
    [0,4], [1,5], [2,6], [3,7]
  ];

  const proj: { x: number; y: number }[] = [];

  for (let i = 0; i < 8; i++) {
    const [x, y, z] = vertices[i];

    // X-axis rotation
    const y1 = y * Math.cos(state.angleX) - z * Math.sin(state.angleX);
    const z1 = y * Math.sin(state.angleX) + z * Math.cos(state.angleX);

    // Y-axis rotation
    const x2 = x * Math.cos(state.angleY) + z1 * Math.sin(state.angleY);
    const z2 = -x * Math.sin(state.angleY) + z1 * Math.cos(state.angleY);

    // Z-axis rotation
    const x3 = x2 * Math.cos(state.angleZ) - y1 * Math.sin(state.angleZ);
    const y3 = x2 * Math.sin(state.angleZ) + y1 * Math.cos(state.angleZ);

    const distance = 220;
    const zProj = z2 + distance;
    const px = w / 2 + (x3 * 360) / zProj;
    const py = h / 2 + (y3 * 360) / zProj;
    proj.push({ x: px, y: py });
  }

  // Draw 12 edges with glowing wireframe
  ctx.lineWidth = 2.5;
  edges.forEach((edge, idx) => {
    ctx.strokeStyle = mode === 'amber' ? '#ffb000' : mode === 'green' ? '#33ff33' : idx % 2 === 0 ? '#38bdf8' : '#ec4899';
    ctx.beginPath();
    ctx.moveTo(proj[edge[0]].x, proj[edge[0]].y);
    ctx.lineTo(proj[edge[1]].x, proj[edge[1]].y);
    ctx.stroke();
  });

  // Draw vertices as glowing nodes
  proj.forEach(p => {
    ctx.fillStyle = mode === 'amber' ? '#ffe082' : mode === 'green' ? '#a7f3d0' : '#ffffff';
    ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
  });
}

function renderFire(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  const buffer = state.fireBuffer;
  const rows = buffer.length;
  const cols = buffer[0].length;

  // Ignite bottom row
  for (let c = 0; c < cols; c++) {
    buffer[rows - 1][c] = Math.random() > 0.45 ? 255 : 0;
  }

  // Propagate heat upwards
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 1; c < cols - 1; c++) {
      const heat = Math.floor(
        (buffer[r + 1][c - 1] + buffer[r + 1][c] + buffer[r + 1][c + 1] + buffer[r + 2]?.[c] || 0) / 4.08
      );
      buffer[r][c] = Math.max(0, heat);
    }
  }

  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = buffer[r][c];
      if (v <= 10) continue;

      if (mode === 'amber') {
        ctx.fillStyle = `rgb(${v}, ${Math.floor(v * 0.6)}, 0)`;
      } else if (mode === 'green') {
        ctx.fillStyle = `rgb(0, ${v}, ${Math.floor(v * 0.2)})`;
      } else {
        if (v < 80) ctx.fillStyle = `rgb(${v * 2}, 0, 0)`;
        else if (v < 180) ctx.fillStyle = `rgb(255, ${(v - 80) * 2}, 0)`;
        else ctx.fillStyle = `rgb(255, 255, ${(v - 180) * 3})`;
      }
      ctx.fillRect(c * cellW, r * cellH, cellW + 1, cellH + 1);
    }
  }
}

function renderPlasma(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  const f = state.frame;
  const step = 8;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const v = Math.floor(
        Math.sin(x / 30 + f * 0.05) * 64 +
        Math.sin(y / 25 + f * 0.04) * 64 +
        Math.sin((x + y) / 40 + f * 0.03) * 64 + 128
      );

      if (mode === 'amber') {
        ctx.fillStyle = `rgb(${v}, ${Math.floor(v * 0.7)}, 0)`;
      } else if (mode === 'green') {
        ctx.fillStyle = `rgb(0, ${v}, ${Math.floor(v * 0.3)})`;
      } else {
        ctx.fillStyle = `hsl(${(v + f) % 360}, 100%, 50%)`;
      }
      ctx.fillRect(x, y, step, step);
    }
  }
}

function renderRaycaster(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  // Ceiling and floor
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, w, h / 2);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, h / 2, w, h / 2);

  const numRays = 64;
  const rayWidth = w / numRays;
  const f = state.frame * 0.03;

  for (let i = 0; i < numRays; i++) {
    const angle = f + (i - numRays / 2) * 0.02;
    const distance = (Math.sin(angle * 2.5) + 1.8) * 40;
    const wallHeight = Math.min(h - 20, (h * 30) / distance);

    const shade = Math.max(30, Math.min(255, Math.floor(255 - distance * 2)));

    if (mode === 'amber') {
      ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.7)}, 0)`;
    } else if (mode === 'green') {
      ctx.fillStyle = `rgb(0, ${shade}, 0)`;
    } else {
      ctx.fillStyle = i % 4 === 0 ? `rgb(${shade}, 50, 50)` : `rgb(50, 50, ${shade})`;
    }

    ctx.fillRect(i * rayWidth, (h - wallHeight) / 2, rayWidth + 0.5, wallHeight);
  }

  // Mini-map in top right
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(w - 70, 10, 60, 60);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(w - 42, 38, 4, 4); // Player
}

function renderStarfield(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  const stars = state.stars;
  ctx.fillStyle = '#050508';
  ctx.fillRect(0, 0, w, h);

  stars.forEach((star: any) => {
    star.z -= 3.5;
    if (star.z <= 1) {
      star.x = (Math.random() - 0.5) * 400;
      star.y = (Math.random() - 0.5) * 300;
      star.z = 250;
    }

    const sx = w / 2 + (star.x * 200) / star.z;
    const sy = h / 2 + (star.y * 200) / star.z;
    const size = Math.max(1, Math.min(4, Math.floor((250 - star.z) / 50)));

    if (sx >= 0 && sx < w && sy >= 0 && sy < h) {
      ctx.fillStyle = mode === 'amber' ? '#ffb000' : mode === 'green' ? '#33ff33' : '#ffffff';
      ctx.fillRect(sx, sy, size, size);
    }
  });
}

function renderSpeaker(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  ctx.fillStyle = '#0a0d14';
  ctx.fillRect(0, 0, w, h);

  const bars = 32;
  const barW = w / bars;
  const f = state.frame;

  for (let i = 0; i < bars; i++) {
    const val = Math.abs(Math.sin(f * 0.08 + i * 0.3) * Math.cos(i * 0.15)) * (h * 0.6);
    const color = mode === 'amber' ? '#ffb000' : mode === 'green' ? '#33ff33' : '#a855f7';
    ctx.fillStyle = color;
    ctx.fillRect(i * barW + 2, h - val - 40, barW - 4, val);
  }

  ctx.fillStyle = mode === 'amber' ? '#ffe082' : mode === 'green' ? '#86efac' : '#38bdf8';
  ctx.font = '14px "VT323", monospace';
  ctx.fillText('INTEL 8253 PIT SPEAKER FREQUENCY: 880 Hz | CHANNEL 2 ACTIVE', 20, 60);
}

function renderLife(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  const grid = state.lifeGrid;
  const rows = grid.length;
  const cols = grid[0].length;
  const cellW = w / cols;
  const cellH = h / rows;

  if (state.frame % 4 === 0) {
    const next: number[][] = [];
    for (let r = 0; r < rows; r++) {
      next[r] = [];
      for (let c = 0; c < cols; c++) {
        let neighbors = 0;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = (r + dr + rows) % rows;
            const nc = (c + dc + cols) % cols;
            if (grid[nr][nc]) neighbors++;
          }
        }
        if (grid[r][c] && (neighbors === 2 || neighbors === 3)) next[r][c] = 1;
        else if (!grid[r][c] && neighbors === 3) next[r][c] = 1;
        else next[r][c] = 0;
      }
    }
    state.lifeGrid = next;
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c]) {
        ctx.fillStyle = mode === 'amber' ? '#ffb000' : mode === 'green' ? '#33ff33' : '#22c55e';
        ctx.fillRect(c * cellW + 1, r * cellH + 1, cellW - 2, cellH - 2);
      }
    }
  }
}

function renderMode13h(ctx: CanvasRenderingContext2D, w: number, h: number, state: any, mode: string) {
  const f = state.frame;
  const size = 16;
  for (let y = 0; y < h; y += size) {
    for (let x = 0; x < w; x += size) {
      const c = (x + y + f * 2) % 256;
      ctx.fillStyle = mode === 'amber' ? `rgb(${c}, ${Math.floor(c * 0.7)}, 0)` : mode === 'green' ? `rgb(0, ${c}, 0)` : `hsl(${c}, 80%, 50%)`;
      ctx.fillRect(x, y, size - 1, size - 1);
    }
  }
}
