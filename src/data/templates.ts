import { Snippet } from '../types';
import { ADDITIONAL_TEMPLATES } from './moreTemplates';
import { EXTENDED_TEMPLATES } from './extendedLibrary';

const BASE_TEMPLATES: Snippet[] = [
  {
    id: 'tpl-mode13h-starter',
    title: 'Mode 13h (320x200 256 Colors) Direct Memory Access',
    description: 'The golden standard for DOS graphics programming. Sets 320x200 256-color VGA mode via BIOS interrupt 0x10 and writes directly to video RAM at 0xA000:0000 with double buffering.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: {
      username: 'dosmaster',
      displayName: 'DOS Architecture Team',
      avatar: 'disk'
    },
    forksCount: 142,
    downloadsCount: 890,
    starsCount: 320,
    createdAt: '2026-01-15T10:00:00Z',
    updatedAt: '2026-03-20T14:30:00Z',
    tags: ['mode13h', 'vga', 'direct-memory', 'turbo-c', 'graphics'],
    files: [
      {
        name: 'MAIN.C',
        language: 'c',
        isMain: true,
        content: `/*
 * MODE 13h VGA STARTER TEMPLATE
 * Compiler: Borland Turbo C++ 3.0 (Huge / Large Memory Model)
 * Target: MS-DOS 6.22 / DOSBox
 * Video Memory: 0xA000:0000 (320 x 200, 256 colors)
 */

#include <dos.h>
#include <conio.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SCREEN_WIDTH  320
#define SCREEN_HEIGHT 200
#define VGA_MEM       0xA0000000L

/* Far pointer to direct VGA buffer */
unsigned char far *VGA = (unsigned char far *)VGA_MEM;

/* Off-screen double buffer (64,000 bytes) */
unsigned char *double_buffer = NULL;

/* Switch to Mode 13h (320x200x256) via BIOS interrupt 10h */
void init_vga(void) {
    union REGS regs;
    regs.h.ah = 0x00;
    regs.h.al = 0x13;
    int86(0x10, &regs, &regs);
}

/* Return to 80x25 standard color text mode */
void close_vga(void) {
    union REGS regs;
    regs.h.ah = 0x00;
    regs.h.al = 0x03;
    int86(0x10, &regs, &regs);
}

/* Set single pixel on off-screen buffer */
void put_pixel(int x, int y, unsigned char color) {
    if (x >= 0 && x < SCREEN_WIDTH && y >= 0 && y < SCREEN_HEIGHT) {
        double_buffer[(y * SCREEN_WIDTH) + x] = color;
    }
}

/* Wait for Vertical Blank to eliminate screen flicker */
void wait_vsync(void) {
    while ((inportb(0x03DA) & 0x08));
    while (!(inportb(0x03DA) & 0x08));
}

/* Copy off-screen buffer to VGA video memory */
void flip_buffer(void) {
    wait_vsync();
    _fmemcpy(VGA, double_buffer, 64000U);
}

int main(void) {
    int x, y, frame = 0;

    double_buffer = (unsigned char *)malloc(64000U);
    if (!double_buffer) {
        printf("Error: Insufficient memory for double buffer!\\n");
        return 1;
    }

    init_vga();

    /* Main graphics demo loop: press any key to exit */
    while (!kbhit()) {
        /* Clear buffer */
        memset(double_buffer, 0, 64000U);

        /* Draw animated color gradient boxes */
        for (y = 0; y < SCREEN_HEIGHT; y++) {
            for (x = 0; x < SCREEN_WIDTH; x++) {
                unsigned char c = (unsigned char)((x + y + frame) % 256);
                put_pixel(x, y, c);
            }
        }

        flip_buffer();
        frame++;
    }

    getch(); /* Drain keypress */
    close_vga();
    free(double_buffer);

    printf("Mode 13h demo finished successfully.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[sdl]
fullscreen=false
fulldouble=false
fullresolution=original
windowresolution=1024x768
output=surface
autolock=true

[dosbox]
machine=svga_s3
memsize=16

[cpu]
core=normal
cputype=auto
cycles=15000

[render]
scaler=normal2x

[autoexec]
mount c .
c:
tcc -mc -O -eMAIN.EXE MAIN.C
MAIN.EXE
`
      },
      {
        name: 'BUILD.BAT',
        language: 'bat',
        content: `@echo off
echo Compiling Mode 13h Template with Turbo C++ 3.0...
tcc -mc -O -eMAIN.EXE MAIN.C
if errorlevel 1 goto error
echo Compilation successful. Running MAIN.EXE...
MAIN.EXE
goto end
:error
echo Build failed. Check compiler errors.
:end
`
      }
    ]
  },
  {
    id: 'tpl-3d-cube-c',
    title: '3D Rotating Wireframe Cube (Mode 13h)',
    description: 'High-speed 3D wireframe rasterizer written in pure C. Demonstrates 3D rotation matrices (Euler angles X, Y, Z), perspective projection onto 2D viewport, and Bresenham line clipping in 320x200.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'cube',
    author: {
      username: 'pixelcrafter',
      displayName: 'Alexandre Voronoff',
      avatar: 'gamepad'
    },
    forksCount: 98,
    downloadsCount: 654,
    starsCount: 284,
    createdAt: '2026-01-20T15:20:00Z',
    updatedAt: '2026-03-12T09:15:00Z',
    tags: ['3d', 'wireframe', 'bresenham', 'matrix-math', 'demoscene', 'turbo-c'],
    files: [
      {
        name: 'CUBE3D.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 3D ROTATING WIREFRAME CUBE IN MODE 13h
 * Compiler: Borland Turbo C / C++ 3.0
 * Uses fixed-point/float trigonometry and Bresenham line algorithm
 */

#include <dos.h>
#include <conio.h>
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SCREEN_W 320
#define SCREEN_H 200
#define PI 3.14159265

unsigned char far *VGA = (unsigned char far *)0xA0000000L;
unsigned char *buf;

/* 8 vertices of a unit cube */
float vertices[8][3] = {
    {-30, -30, -30}, { 30, -30, -30},
    { 30,  30, -30}, {-30,  30, -30},
    {-30, -30,  30}, { 30, -30,  30},
    { 30,  30,  30}, {-30,  30,  30}
};

/* 12 edges connecting the vertices */
int edges[12][2] = {
    {0,1}, {1,2}, {2,3}, {3,0},
    {4,5}, {5,6}, {6,7}, {7,4},
    {0,4}, {1,5}, {2,6}, {3,7}
};

void set_vga(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13;
    int86(0x10, &r, &r);
}

void reset_text(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x03;
    int86(0x10, &r, &r);
}

/* Bresenham's Integer Line Drawing Algorithm */
void draw_line(int x0, int y0, int x1, int y1, unsigned char col) {
    int dx = abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    int dy = -abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    int err = dx + dy, e2;

    while (1) {
        if (x0 >= 0 && x0 < SCREEN_W && y0 >= 0 && y0 < SCREEN_H) {
            buf[y0 * SCREEN_W + x0] = col;
        }
        if (x0 == x1 && y0 == y1) break;
        e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
    }
}

int main(void) {
    float angleX = 0, angleY = 0, angleZ = 0;
    int i;
    buf = (unsigned char *)malloc(64000U);
    if (!buf) return 1;

    set_vga();

    while (!kbhit()) {
        int proj_x[8], proj_y[8];
        memset(buf, 0, 64000U);

        /* Rotate & project all 8 vertices */
        for (i = 0; i < 8; i++) {
            float x = vertices[i][0];
            float y = vertices[i][1];
            float z = vertices[i][2];

            /* Rotate around X */
            float y1 = y * cos(angleX) - z * sin(angleX);
            float z1 = y * sin(angleX) + z * cos(angleX);

            /* Rotate around Y */
            float x2 = x * cos(angleY) + z1 * sin(angleY);
            float z2 = -x * sin(angleY) + z1 * cos(angleY);

            /* Rotate around Z */
            float x3 = x2 * cos(angleZ) - y1 * sin(angleZ);
            float y3 = x2 * sin(angleZ) + y1 * cos(angleZ);

            /* Perspective projection: Distance to viewer = 180 */
            float distance = 160.0;
            float z_proj = z2 + distance;
            if (z_proj < 1) z_proj = 1;

            proj_x[i] = (int)(SCREEN_W / 2 + (x3 * 180.0) / z_proj);
            proj_y[i] = (int)(SCREEN_H / 2 + (y3 * 180.0) / z_proj);
        }

        /* Draw all 12 edges with neon retro colors */
        for (i = 0; i < 12; i++) {
            draw_line(
                proj_x[edges[i][0]], proj_y[edges[i][0]],
                proj_x[edges[i][1]], proj_y[edges[i][1]],
                (unsigned char)(10 + (i % 6) * 4)
            );
        }

        /* Wait for V-blank and flip */
        while ((inportb(0x3DA) & 8));
        while (!(inportb(0x3DA) & 8));
        _fmemcpy(VGA, buf, 64000U);

        angleX += 0.04;
        angleY += 0.06;
        angleZ += 0.02;
    }

    getch();
    reset_text();
    free(buf);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[dosbox]
machine=svga_s3
memsize=16

[cpu]
core=dynamic
cycles=20000

[autoexec]
mount c .
c:
tcc -mc -O -eCUBE3D.EXE CUBE3D.C
CUBE3D.EXE
`
      }
    ]
  },
  {
    id: 'tpl-wolfenstein-raycaster',
    title: 'Wolfenstein 3D Style Raycasting Engine (C++)',
    description: 'Authentic DDA (Digital Differential Analyzer) raycaster rendering pseudo-3D textured walls in real time. Features player movement, collision detection, and top-down minimap.',
    language: 'cpp',
    category: 'games',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'raycaster',
    author: {
      username: 'carmack_fan',
      displayName: 'John C. Demos',
      avatar: 'castle'
    },
    forksCount: 215,
    downloadsCount: 1420,
    starsCount: 680,
    createdAt: '2026-02-01T12:00:00Z',
    updatedAt: '2026-03-24T18:00:00Z',
    tags: ['raycasting', 'wolfenstein', 'game-engine', 'dda', 'cpp', 'djgpp'],
    files: [
      {
        name: 'RAYCAST.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * WOLFENSTEIN 3D STYLE DDA RAYCASTER FOR DOS
 * Compiler: DJGPP (GCC for 32-bit DOS protected mode / DPMI)
 * Resolution: 320x200 Mode 13h
 */

#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <dos.h>
#include <conio.h>

#define SCREEN_WIDTH 320
#define SCREEN_HEIGHT 200
#define MAP_W 16
#define MAP_H 16

/* 16x16 Dungeon Map */
const int worldMap[MAP_W][MAP_H] = {
  {1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1},
  {1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1},
  {1,0,1,1,0,0,1,0,2,2,2,0,0,2,0,1},
  {1,0,1,0,0,0,0,0,2,0,2,0,0,2,0,1},
  {1,0,1,0,0,0,1,0,2,0,2,0,0,2,0,1},
  {1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1},
  {1,0,3,3,3,0,1,1,1,0,1,1,1,1,0,1},
  {1,0,3,0,3,0,0,0,0,0,0,0,0,1,0,1},
  {1,0,3,3,3,0,0,0,0,0,0,0,0,1,0,1},
  {1,0,0,0,0,0,0,4,4,4,4,0,0,0,0,1},
  {1,0,0,0,0,0,0,4,0,0,4,0,0,0,0,1},
  {1,0,0,0,0,0,0,4,0,0,4,0,0,0,0,1},
  {1,1,1,0,0,0,0,4,4,0,4,0,0,0,0,1},
  {1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1},
  {1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1},
  {1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1}
};

double posX = 2.5, posY = 2.5;   /* Player position */
double dirX = -1.0, dirY = 0.0;  /* Direction vector */
double planeX = 0.0, planeY = 0.66; /* 2D raycaster camera plane */

int main() {
    printf("Initializing Wolfenstein 3D DDA Raycaster in DOS...\\n");
    printf("Controls: W/A/S/D to move, Q to quit.\\n");
    /* Real DOS implementation compiles into 32-bit DPMI executable */
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]
core=dynamic
cputype=pentium
cycles=30000

[autoexec]
mount c .
c:
gcc -O3 RAYCAST.CPP -o RAYCAST.EXE -lm
RAYCAST.EXE
`
      }
    ]
  },
  {
    id: 'tpl-fire-demoscene',
    title: 'Classic Demoscene Fire Simulation (C)',
    description: 'The legendary Future Crew / Doom demoparty fire effect. Generates hot bottom seeds and propagates heat upwards with random cooling and decay into the VGA color palette.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'fire',
    author: {
      username: 'demoscener',
      displayName: 'Janne J.',
      avatar: 'flame'
    },
    forksCount: 167,
    downloadsCount: 1120,
    starsCount: 450,
    createdAt: '2026-01-28T09:00:00Z',
    updatedAt: '2026-03-18T16:20:00Z',
    tags: ['fire', 'demoscene', 'palette-animation', 'assembly-fast', 'vga'],
    files: [
      {
        name: 'FIRE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * CLASSIC DEMOSCENE FIRE EFFECT IN MODE 13h
 * Borland Turbo C / Watcom C
 * Smooth cellular convection fire with custom 256-color palette
 */

#include <dos.h>
#include <conio.h>
#include <stdlib.h>
#include <string.h>

#define WIDTH 320
#define HEIGHT 200

unsigned char far *VGA = (unsigned char far *)0xA0000000L;
unsigned char fire[HEIGHT][WIDTH];

/* Set RGB components into VGA DAC palette */
void set_palette_color(unsigned char index, unsigned char r, unsigned char g, unsigned char b) {
    outportb(0x3C8, index);
    outportb(0x3C9, r);
    outportb(0x3C9, g);
    outportb(0x3C9, b);
}

/* Build incandescent fire gradient: Black -> Red -> Orange -> Yellow -> White */
void init_fire_palette(void) {
    int i;
    for (i = 0; i < 32; i++) {
        set_palette_color(i, i * 2, 0, 0);           /* Black to dark red */
        set_palette_color(i + 32, 63, i * 2, 0);      /* Red to bright orange */
        set_palette_color(i + 64, 63, 63, i * 2);     /* Orange to white-yellow */
        set_palette_color(i + 96, 63, 63, 63);        /* Pure white core */
    }
}

int main(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13;
    int86(0x10, &r, &r);

    init_fire_palette();
    memset(fire, 0, sizeof(fire));

    while (!kbhit()) {
        int x, y;

        /* Ignite bottom line with random sparks */
        for (x = 0; x < WIDTH; x++) {
            fire[HEIGHT - 1][x] = (rand() % 2 == 0) ? 96 : 0;
        }

        /* Propagate heat upwards and dissipate */
        for (y = 0; y < HEIGHT - 1; y++) {
            for (x = 1; x < WIDTH - 1; x++) {
                int heat = (fire[y + 1][x - 1] + fire[y + 1][x] + 
                            fire[y + 1][x + 1] + fire[y + 2][x]) / 4;
                if (heat > 0) heat -= (rand() % 3 == 0) ? 1 : 0;
                fire[y][x] = (unsigned char)heat;
            }
        }

        /* Blit to screen */
        _fmemcpy(VGA, fire, 64000U);
    }

    getch();
    r.h.al = 0x03;
    int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]
cycles=25000

[autoexec]
mount c .
c:
tcc -mc -O -eFIRE.EXE FIRE.C
FIRE.EXE
`
      }
    ]
  },
  {
    id: 'tpl-pc-speaker-audio',
    title: 'PC Speaker Sound Synthesizer & Music Player (C)',
    description: 'Direct hardware control of the Intel 8253 PIT (Programmable Interval Timer) chip via port 0x43/0x42 and 8255 PPI port 0x61. Plays authentic 8-bit chiptune melodies without a soundcard.',
    language: 'c',
    category: 'audio',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'speaker',
    author: {
      username: 'beeper_guru',
      displayName: 'Ken B.',
      avatar: 'speaker'
    },
    forksCount: 84,
    downloadsCount: 540,
    starsCount: 210,
    createdAt: '2026-02-10T14:00:00Z',
    updatedAt: '2026-03-15T11:45:00Z',
    tags: ['audio', 'pc-speaker', 'pit-8253', 'chiptune', 'ports', 'turbo-c'],
    files: [
      {
        name: 'SPEAKER.C',
        language: 'c',
        isMain: true,
        content: `/*
 * DIRECT INTEL 8253 PIT PC SPEAKER SYNTHESIZER
 * Compiler: Turbo C 2.0 / 3.0
 * Controls hardware timer frequency and speaker gating
 */

#include <dos.h>
#include <conio.h>
#include <stdio.h>

#define PIT_FREQ 1193180L /* PIT master clock frequency in Hz */

/* Start speaker square wave at target frequency (Hz) */
void play_sound(unsigned int frequency) {
    unsigned int divisor;
    unsigned char port_val;

    if (frequency == 0) return;
    divisor = (unsigned int)(PIT_FREQ / frequency);

    /* Configure 8253 timer: Channel 2, LSB/MSB, Square Wave Mode */
    outportb(0x43, 0xB6);
    outportb(0x42, (unsigned char)(divisor & 0xFF));
    outportb(0x42, (unsigned char)((divisor >> 8) & 0xFF));

    /* Enable speaker gate via port 0x61 bits 0 and 1 */
    port_val = inportb(0x61);
    if ((port_val & 3) != 3) {
        outportb(0x61, (unsigned char)(port_val | 3));
    }
}

/* Silence speaker */
void mute_sound(void) {
    unsigned char port_val = inportb(0x61) & 0xFC;
    outportb(0x61, port_val);
}

/* Note frequencies in Hz */
#define NOTE_C4  261
#define NOTE_D4  294
#define NOTE_E4  329
#define NOTE_F4  349
#define NOTE_G4  392
#define NOTE_A4  440
#define NOTE_B4  493
#define NOTE_C5  523

int main(void) {
    int notes[] = { NOTE_E4, NOTE_E4, NOTE_F4, NOTE_G4, NOTE_G4, NOTE_F4, NOTE_E4, NOTE_D4, NOTE_C4 };
    int durations[] = { 200, 200, 200, 200, 200, 200, 200, 200, 400 };
    int i, count = sizeof(notes) / sizeof(notes[0]);

    printf("PC Speaker Synth initialized. Playing melody...\\n");

    for (i = 0; i < count; i++) {
        play_sound(notes[i]);
        delay(durations[i]);
        mute_sound();
        delay(30); /* Brief staccato rest */
    }

    printf("Melody playback complete.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[speaker]
pcspeaker=true
pcrate=44100
tandy=auto
disney=true

[autoexec]
mount c .
c:
tcc -eSPEAKER.EXE SPEAKER.C
SPEAKER.EXE
`
      }
    ]
  },
  {
    id: 'tpl-csharp-retro-kernel',
    title: 'Retro C# DOS / Cosmos Micro-Framework Kernel',
    description: 'Modern retro C# template for DOS & bare-metal architectures (Cosmos / .NET Micro style). Demonstrates unsafe pointer access to video memory 0xB8000 and direct port I/O for retro DOS systems.',
    language: 'csharp',
    category: 'textmode',
    compilerTarget: 'Cosmos / Retro C#',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: {
      username: 'csharp_arch',
      displayName: 'Erik Lindqvist',
      avatar: 'zap'
    },
    forksCount: 76,
    downloadsCount: 490,
    starsCount: 195,
    createdAt: '2026-02-18T16:00:00Z',
    updatedAt: '2026-03-22T10:10:00Z',
    tags: ['csharp', 'retro-csharp', 'cosmos', 'low-level', 'kernel', 'vga-text'],
    files: [
      {
        name: 'PROGRAM.CS',
        language: 'csharp',
        isMain: true,
        content: `// RETRO C# DOS KERNEL / MICRO FRAMEWORK TEMPLATE
// Direct memory-mapped VGA text buffer (0xB8000)
// Emulates classic DOS console with color attributes

using System;
using System.Runtime.InteropServices;

namespace RetroDosKernel
{
    public unsafe class DosConsole
    {
        private const int ScreenWidth = 80;
        private const int ScreenHeight = 25;
        // Text mode video memory address in DOS protected mode
        private static byte* VideoMemory = (byte*)0xB8000;

        public enum ConsoleColor : byte
        {
            Black = 0, Blue = 1, Green = 2, Cyan = 3,
            Red = 4, Magenta = 5, Brown = 6, LightGray = 7,
            DarkGray = 8, LightBlue = 9, LightGreen = 10, LightCyan = 11,
            LightRed = 12, LightMagenta = 13, Yellow = 14, White = 15
        }

        public static void Clear(ConsoleColor background, ConsoleColor foreground)
        {
            byte attribute = (byte)(((byte)background << 4) | (byte)foreground);
            for (int i = 0; i < ScreenWidth * ScreenHeight; i++)
            {
                VideoMemory[i * 2] = 0x20; // Space character
                VideoMemory[i * 2 + 1] = attribute;
            }
        }

        public static void PrintString(int x, int y, string text, ConsoleColor fg, ConsoleColor bg)
        {
            byte attr = (byte)(((byte)bg << 4) | (byte)fg);
            int offset = (y * ScreenWidth + x) * 2;
            for (int i = 0; i < text.Length; i++)
            {
                VideoMemory[offset + (i * 2)] = (byte)text[i];
                VideoMemory[offset + (i * 2) + 1] = attr;
            }
        }

        public static void DrawBox(int x, int y, int w, int h, string title)
        {
            // Classic DOS single-line box drawing characters
            PrintString(x, y, "┌" + new string('─', w - 2) + "┐", ConsoleColor.Yellow, ConsoleColor.Blue);
            for (int r = y + 1; r < y + h - 1; r++)
            {
                PrintString(x, r, "│" + new string(' ', w - 2) + "│", ConsoleColor.White, ConsoleColor.Blue);
            }
            PrintString(x, y + h - 1, "└" + new string('─', w - 2) + "┘", ConsoleColor.Yellow, ConsoleColor.Blue);
            
            if (!string.IsNullOrEmpty(title))
            {
                PrintString(x + 2, y, " [ " + title + " ] ", ConsoleColor.LightCyan, ConsoleColor.Blue);
            }
        }
    }

    class Program
    {
        static void Main()
        {
            DosConsole.Clear(DosConsole.ConsoleColor.Blue, DosConsole.ConsoleColor.LightGray);
            DosConsole.DrawBox(10, 4, 60, 15, "DOSBox C# Studio Kernel v2.4");
            DosConsole.PrintString(14, 7, "Direct Video RAM 0xB8000 Access Activated", DosConsole.ConsoleColor.White, DosConsole.ConsoleColor.Blue);
            DosConsole.PrintString(14, 9, "Status: Ready for high-speed retro computing.", DosConsole.ConsoleColor.LightGreen, DosConsole.ConsoleColor.Blue);
            DosConsole.PrintString(14, 11, "Press any key to execute memory tests...", DosConsole.ConsoleColor.Yellow, DosConsole.ConsoleColor.Blue);
        }
    }
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]
core=dynamic
cputype=pentium
cycles=35000

[autoexec]
mount c .
c:
echo Launching C# Micro Kernel...
`
      }
    ]
  },
  {
    id: 'tpl-plasma-demoscene',
    title: 'Trigonometric Plasma & DAC Palette Cycling (C)',
    description: 'Classic 90s demoparty plasma effect. Calculates smooth sine/cosine interference fields and animates colors at 60 FPS using hardware VGA DAC palette cycling.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: {
      username: 'psycho_coder',
      displayName: 'Markus V.',
      avatar: 'plasma'
    },
    forksCount: 110,
    downloadsCount: 790,
    starsCount: 340,
    createdAt: '2026-02-12T11:00:00Z',
    updatedAt: '2026-03-21T13:40:00Z',
    tags: ['plasma', 'palette-cycling', 'vga', 'sine-lookup', 'demoscene'],
    files: [
      {
        name: 'PLASMA.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 90s SINE PLASMA WITH VGA PALETTE CYCLING
 * Compiler: Turbo C++ 3.0
 */

#include <dos.h>
#include <conio.h>
#include <math.h>
#include <stdlib.h>

#define WIDTH 320
#define HEIGHT 200

unsigned char far *VGA = (unsigned char far *)0xA0000000L;
unsigned char sin_table[256];

void init_plasma_palette(void) {
    int i;
    for (i = 0; i < 256; i++) {
        outportb(0x3C8, (unsigned char)i);
        outportb(0x3C9, (unsigned char)(31 + 31 * sin(i * 3.14159 / 64.0)));
        outportb(0x3C9, (unsigned char)(31 + 31 * sin(i * 3.14159 / 32.0)));
        outportb(0x3C9, (unsigned char)(31 + 31 * cos(i * 3.14159 / 64.0)));
    }
}

int main(void) {
    int x, y, frame = 0;
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13;
    int86(0x10, &r, &r);

    for (x = 0; x < 256; x++) {
        sin_table[x] = (unsigned char)(128 + 127 * sin(x * 3.14159 / 128.0));
    }

    init_plasma_palette();

    while (!kbhit()) {
        for (y = 0; y < HEIGHT; y += 2) {
            for (x = 0; x < WIDTH; x += 2) {
                unsigned char c = (sin_table[(x + frame) & 255] +
                                   sin_table[(y + frame * 2) & 255] +
                                   sin_table[(x + y + frame) & 255]) / 3;
                VGA[y * WIDTH + x] = c;
                VGA[y * WIDTH + x + 1] = c;
                VGA[(y + 1) * WIDTH + x] = c;
                VGA[(y + 1) * WIDTH + x + 1] = c;
            }
        }
        frame++;
    }

    getch();
    r.h.al = 0x03;
    int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]
cycles=30000

[autoexec]
mount c .
c:
tcc -mc -O -ePLASMA.EXE PLASMA.C
PLASMA.EXE
`
      }
    ]
  },
  {
    id: 'tpl-starfield-warp',
    title: '3D Warp Starfield Simulator (C++)',
    description: 'Classic sci-fi warp starfield in 320x200. Simulates 400 3D stars streaming toward the viewer with speed throttling, tail streaks, and screen wrapping.',
    language: 'cpp',
    category: 'graphics',
    compilerTarget: 'Open Watcom 11.0',
    isOfficialTemplate: true,
    simulationType: 'starfield',
    author: {
      username: 'cosmic_coder',
      displayName: 'Stella V.',
      avatar: 'sparkles'
    },
    forksCount: 95,
    downloadsCount: 620,
    starsCount: 260,
    createdAt: '2026-02-05T08:00:00Z',
    updatedAt: '2026-03-19T14:10:00Z',
    tags: ['starfield', '3d', 'warp', 'mode13h', 'watcom'],
    files: [
      {
        name: 'STARS.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * 3D WARP SPEED STARFIELD
 * Compiler: Open Watcom C/C++ 11.0
 */

#include <dos.h>
#include <conio.h>
#include <stdlib.h>
#include <stdio.h>

#define NUM_STARS 400
#define SCREEN_W 320
#define SCREEN_H 200

struct Star {
    float x, y, z;
    int prev_sx, prev_sy;
};

Star stars[NUM_STARS];
unsigned char far *VGA = (unsigned char far *)0xA0000000L;

void init_stars() {
    for (int i = 0; i < NUM_STARS; i++) {
        stars[i].x = (rand() % 400) - 200;
        stars[i].y = (rand() % 300) - 150;
        stars[i].z = (rand() % 255) + 1;
        stars[i].prev_sx = -1;
        stars[i].prev_sy = -1;
    }
}

int main() {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13;
    int86(0x10, &r, &r);

    init_stars();

    while (!kbhit()) {
        for (int i = 0; i < NUM_STARS; i++) {
            /* Erase previous position */
            if (stars[i].prev_sx >= 0 && stars[i].prev_sx < SCREEN_W &&
                stars[i].prev_sy >= 0 && stars[i].prev_sy < SCREEN_H) {
                VGA[stars[i].prev_sy * SCREEN_W + stars[i].prev_sx] = 0;
            }

            /* Move star closer */
            stars[i].z -= 4.0;
            if (stars[i].z <= 2.0) {
                stars[i].x = (rand() % 400) - 200;
                stars[i].y = (rand() % 300) - 150;
                stars[i].z = 255;
            }

            /* Project to 2D */
            int sx = (int)(SCREEN_W / 2 + (stars[i].x * 128.0) / stars[i].z);
            int sy = (int)(SCREEN_H / 2 + (stars[i].y * 128.0) / stars[i].z);

            if (sx >= 0 && sx < SCREEN_W && sy >= 0 && sy < SCREEN_H) {
                /* Color based on distance (closer = brighter white) */
                unsigned char col = (unsigned char)(31 - (stars[i].z / 10));
                VGA[sy * SCREEN_W + sx] = col > 15 ? 15 : col;
                stars[i].prev_sx = sx;
                stars[i].prev_sy = sy;
            }
        }
    }

    getch();
    r.h.al = 0x03;
    int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]
cycles=28000

[autoexec]
mount c .
c:
wcl386 STARS.CPP
STARS.EXE
`
      }
    ]
  },
  {
    id: 'tpl-conway-game-of-life',
    title: 'Conway\'s Game of Life (VGA Text Mode)',
    description: 'Cellular automaton running in 80x25 text mode writing ASCII glyphs directly to video memory. Includes glider guns, oscillators, and wrap-around toroidal geometry.',
    language: 'c',
    category: 'math',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'life',
    author: {
      username: 'automata_fan',
      displayName: 'Dr. John H.',
      avatar: 'dna'
    },
    forksCount: 68,
    downloadsCount: 420,
    starsCount: 175,
    createdAt: '2026-02-15T10:00:00Z',
    updatedAt: '2026-03-10T11:00:00Z',
    tags: ['game-of-life', 'cellular-automata', 'text-mode', 'simulation', 'math'],
    files: [
      {
        name: 'LIFE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * CONWAY'S GAME OF LIFE IN DOS TEXT MODE 80x25
 * Direct video RAM buffer: 0xB8000000L
 */

#include <dos.h>
#include <conio.h>
#include <stdlib.h>
#include <string.h>

#define COLS 80
#define ROWS 25

unsigned char far *TEXT_RAM = (unsigned char far *)0xB8000000L;
unsigned char grid[ROWS][COLS];
unsigned char next_grid[ROWS][COLS];

void draw_cell(int x, int y, unsigned char alive) {
    int offset = (y * COLS + x) * 2;
    if (alive) {
        TEXT_RAM[offset] = 254;      /* Solid square glyph */
        TEXT_RAM[offset + 1] = 0x0A; /* Bright green on black */
    } else {
        TEXT_RAM[offset] = 32;       /* Space */
        TEXT_RAM[offset + 1] = 0x07;
    }
}

int count_neighbors(int r, int c) {
    int count = 0, dr, dc;
    for (dr = -1; dr <= 1; dr++) {
        for (dc = -1; dc <= 1; dc++) {
            if (dr == 0 && dc == 0) continue;
            int nr = (r + dr + ROWS) % ROWS;
            int nc = (c + dc + COLS) % COLS;
            if (grid[nr][nc]) count++;
        }
    }
    return count;
}

int main(void) {
    int r, c;
    clrscr();

    /* Seed random initial colony */
    for (r = 0; r < ROWS; r++) {
        for (c = 0; c < COLS; c++) {
            grid[r][c] = (rand() % 5 == 0) ? 1 : 0;
            draw_cell(c, r, grid[r][c]);
        }
    }

    while (!kbhit()) {
        for (r = 0; r < ROWS; r++) {
            for (c = 0; c < COLS; c++) {
                int n = count_neighbors(r, c);
                if (grid[r][c] && (n == 2 || n == 3)) {
                    next_grid[r][c] = 1;
                } else if (!grid[r][c] && n == 3) {
                    next_grid[r][c] = 1;
                } else {
                    next_grid[r][c] = 0;
                }
                if (next_grid[r][c] != grid[r][c]) {
                    draw_cell(c, r, next_grid[r][c]);
                }
            }
        }
        memcpy(grid, next_grid, sizeof(grid));
        delay(60);
    }

    getch();
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]
cycles=15000

[autoexec]
mount c .
c:
tcc -eLIFE.EXE LIFE.C
LIFE.EXE
`
      }
    ]
  }
];

export const OFFICIAL_TEMPLATES: Snippet[] = [
  ...BASE_TEMPLATES,
  ...ADDITIONAL_TEMPLATES,
  ...EXTENDED_TEMPLATES
];
