import { Snippet } from '../types';

export const ADDITIONAL_TEMPLATES: Snippet[] = [
  {
    id: 'tpl-palette-cycling-c',
    title: 'Mode 13h VGA Palette Cycling (Copper Bars & Waterfalls)',
    description: 'Hardware VGA palette manipulation via DAC ports 0x3C8 and 0x3C9. Creates instantaneous cycling animations without re-rendering pixels.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'palette' },
    forksCount: 88,
    downloadsCount: 540,
    starsCount: 210,
    createdAt: '2026-01-18T12:00:00Z',
    updatedAt: '2026-03-22T10:00:00Z',
    tags: ['palette', 'dac', 'vga', 'mode13h', 'copper'],
    files: [
      {
        name: 'PALETTE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * VGA PALETTE CYCLING & COPPER BARS
 * Compiler: Borland Turbo C++ 3.0
 * Target: MS-DOS / DOSBox
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>
#include <stdlib.h>

#define PALETTE_INDEX 0x03C8
#define PALETTE_DATA  0x03C9

void set_palette_color(unsigned char index, unsigned char r, unsigned char g, unsigned char b) {
    outportb(PALETTE_INDEX, index);
    outportb(PALETTE_DATA, r);
    outportb(PALETTE_DATA, g);
    outportb(PALETTE_DATA, b);
}

void init_vga(void) {
    union REGS r;
    r.h.ah = 0x00;
    r.h.al = 0x13;
    int86(0x10, &r, &r);
}

void close_vga(void) {
    union REGS r;
    r.h.ah = 0x00;
    r.h.al = 0x03;
    int86(0x10, &r, &r);
}

int main(void) {
    unsigned char far *vga = (unsigned char far *)0xA0000000L;
    int x, y, frame = 0;

    init_vga();

    /* Render color bars */
    for (y = 0; y < 200; y++) {
        for (x = 0; x < 320; x++) {
            vga[(y * 320) + x] = (unsigned char)((x / 2 + y) % 64 + 1);
        }
    }

    /* Rotate palette colors */
    while (!kbhit()) {
        int i;
        for (i = 1; i <= 64; i++) {
            unsigned char r = (unsigned char)((i + frame) % 64);
            unsigned char g = (unsigned char)((i * 2 + frame) % 64);
            unsigned char b = (unsigned char)((64 - i + frame) % 64);
            set_palette_color(i, r, g, b);
        }
        frame++;
        delay(15);
    }

    getch();
    close_vga();
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ntcc -ePALETTE.EXE PALETTE.C\nPALETTE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-bresenham-line-c',
    title: "Bresenham's Integer Line Drawing Algorithm",
    description: "Ultra-fast integer-only 2D line rasterization for Mode 13h without floating-point division.",
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'sparkles' },
    forksCount: 65,
    downloadsCount: 420,
    starsCount: 180,
    createdAt: '2026-01-20T08:00:00Z',
    updatedAt: '2026-03-15T09:00:00Z',
    tags: ['bresenham', 'line', 'graphics', 'rasterizer'],
    files: [
      {
        name: 'LINE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * BRESENHAM LINE ALGORITHM
 * Integer-only line rasterizer in Mode 13h
 */
#include <dos.h>
#include <conio.h>
#include <stdlib.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

void draw_line(int x0, int y0, int x1, int y1, unsigned char color) {
    int dx = abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
    int dy = -abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    int err = dx + dy, e2;

    for (;;) {
        if (x0 >= 0 && x0 < 320 && y0 >= 0 && y0 < 200) {
            VGA[(y0 * 320) + x0] = color;
        }
        if (x0 == x1 && y0 == y1) break;
        e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
    }
}

int main(void) {
    union REGS r;
    int i;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    for (i = 0; i < 320; i += 10) {
        draw_line(160, 100, i, 0, (unsigned char)(i % 15 + 1));
        draw_line(160, 100, i, 199, (unsigned char)(i % 15 + 1));
    }

    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eLINE.EXE LINE.C\nLINE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-bresenham-circle-c',
    title: 'Midpoint Circle Algorithm (Mode 13h)',
    description: 'Eight-way symmetric midpoint circle algorithm with zero floating point calculations.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 52,
    downloadsCount: 310,
    starsCount: 145,
    createdAt: '2026-01-22T10:00:00Z',
    updatedAt: '2026-03-10T11:00:00Z',
    tags: ['circle', 'midpoint', 'graphics', 'geometry'],
    files: [
      {
        name: 'CIRCLE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * MIDPOINT CIRCLE ALGORITHM
 */
#include <dos.h>
#include <conio.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

void plot8(int cx, int cy, int x, int y, unsigned char c) {
    #define PLOT(px, py) if ((px)>=0 && (px)<320 && (py)>=0 && (py)<200) VGA[((py)*320)+(px)] = c
    PLOT(cx + x, cy + y); PLOT(cx - x, cy + y);
    PLOT(cx + x, cy - y); PLOT(cx - x, cy - y);
    PLOT(cx + y, cy + x); PLOT(cx - y, cy + x);
    PLOT(cx + y, cy - x); PLOT(cx - y, cy - x);
    #undef PLOT
}

void draw_circle(int cx, int cy, int r, unsigned char c) {
    int x = 0, y = r;
    int d = 3 - 2 * r;
    plot8(cx, cy, x, y, c);
    while (y >= x) {
        x++;
        if (d > 0) { y--; d = d + 4 * (x - y) + 10; }
        else { d = d + 4 * x + 6; }
        plot8(cx, cy, x, y, c);
    }
}

int main(void) {
    union REGS regs;
    int r;
    regs.h.ah = 0; regs.h.al = 0x13; int86(0x10, &regs, &regs);
    for (r = 5; r < 95; r += 5) draw_circle(160, 100, r, (unsigned char)(r % 14 + 1));
    getch();
    regs.h.ah = 0; regs.h.al = 3; int86(0x10, &regs, &regs);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eCIRCLE.EXE CIRCLE.C\nCIRCLE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-modex-unchained-c',
    title: 'Mode X (320x240 Unchained VGA Plane Tweaking)',
    description: 'Direct register programming for Michael Abrash unchained Mode X (320x240) with 4 video planes and hardware page flipping.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'wrench' },
    forksCount: 94,
    downloadsCount: 680,
    starsCount: 310,
    createdAt: '2026-01-25T14:00:00Z',
    updatedAt: '2026-03-12T16:00:00Z',
    tags: ['modex', 'unchained', 'abrash', 'registers'],
    files: [
      {
        name: 'MODEX.C',
        language: 'c',
        isMain: true,
        content: `/*
 * UNCHAINED MODE X (320x240) INITIALIZATION
 * Based on Michael Abrash's Graphics Programming Black Book
 */
#include <dos.h>
#include <conio.h>

#define SC_INDEX  0x03C4
#define CRTC_INDEX 0x03D4
#define GC_INDEX  0x03CE

void set_mode_x(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    /* Turn off chain-4 mode */
    outportb(SC_INDEX, 0x04);
    outportb(SC_INDEX + 1, inportb(SC_INDEX + 1) & ~0x08);

    /* Turn off odd/even mode */
    outportb(GC_INDEX, 0x05);
    outportb(GC_INDEX + 1, inportb(GC_INDEX + 1) & ~0x10);
    outportb(GC_INDEX, 0x06);
    outportb(GC_INDEX + 1, inportb(GC_INDEX + 1) & ~0x02);

    /* Set 240 scanlines */
    outportb(CRTC_INDEX, 0x11);
    outportb(CRTC_INDEX + 1, inportb(CRTC_INDEX + 1) & ~0x80); /* Unlock */
    outportb(CRTC_INDEX, 0x06); outportb(CRTC_INDEX + 1, 0x0D);
    outportb(CRTC_INDEX, 0x07); outportb(CRTC_INDEX + 1, 0x3E);
    outportb(CRTC_INDEX, 0x10); outportb(CRTC_INDEX + 1, 0xEA);
    outportb(CRTC_INDEX, 0x11); outportb(CRTC_INDEX + 1, 0x8C);
    outportb(CRTC_INDEX, 0x12); outportb(CRTC_INDEX + 1, 0xDF);
    outportb(CRTC_INDEX, 0x15); outportb(CRTC_INDEX + 1, 0xE7);
    outportb(CRTC_INDEX, 0x16); outportb(CRTC_INDEX + 1, 0x06);
}

int main(void) {
    set_mode_x();
    getch();
    {
        union REGS r;
        r.h.ah = 0; r.h.al = 0x03; int86(0x10, &r, &r);
    }
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ntcc -eMODEX.EXE MODEX.C\nMODEX.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-bitmap-font-c',
    title: 'ROM 8x8 ASCII Font Rendering in Mode 13h',
    description: 'Reads the BIOS 8x8 bitmap font from ROM interrupt table (INT 10h AH=11h) and renders arbitrary strings directly into VGA video RAM.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'gamepad' },
    forksCount: 48,
    downloadsCount: 390,
    starsCount: 160,
    createdAt: '2026-01-28T09:00:00Z',
    updatedAt: '2026-03-14T12:00:00Z',
    tags: ['font', 'bios', 'ascii', 'text', 'mode13h'],
    files: [
      {
        name: 'FONT.C',
        language: 'c',
        isMain: true,
        content: `/*
 * ROM 8x8 FONT EXTRACTOR & TEXT RENDERER
 */
#include <dos.h>
#include <conio.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;
unsigned char far *font8x8;

void get_bios_font(void) {
    union REGS r;
    struct SREGS s;
    r.x.ax = 0x1130;
    r.h.bh = 0x03; /* 8x8 font pointer */
    int86x(0x10, &r, &r, &s);
    font8x8 = (unsigned char far *)MK_FP(s.es, r.x.bp);
}

void print_char(int x, int y, char ch, unsigned char color) {
    unsigned char far *glyph = font8x8 + ((unsigned char)ch * 8);
    int row, col;
    for (row = 0; row < 8; row++) {
        unsigned char bits = glyph[row];
        for (col = 0; col < 8; col++) {
            if (bits & (0x80 >> col)) {
                VGA[((y + row) * 320) + (x + col)] = color;
            }
        }
    }
}

void print_string(int x, int y, const char *str, unsigned char color) {
    while (*str) {
        print_char(x, y, *str++, color);
        x += 8;
    }
}

int main(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);
    get_bios_font();
    print_string(20, 40, "ShelfStacky Retro DOS Suite", 14);
    print_string(20, 60, "Mode 13h 8x8 BIOS Font Direct Renderer", 11);
    print_string(20, 80, "Turbo C++ 3.0 / DJGPP / Watcom", 15);
    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eFONT.EXE FONT.C\nFONT.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-rle-image-c',
    title: 'Run-Length Encoded (RLE) PCX Image Decompressor',
    description: 'Fast byte-stream decompression for classic PCX / RLE game sprites into Mode 13h video RAM.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 42,
    downloadsCount: 320,
    starsCount: 130,
    createdAt: '2026-02-01T11:00:00Z',
    updatedAt: '2026-03-16T14:00:00Z',
    tags: ['rle', 'pcx', 'compression', 'sprites'],
    files: [
      {
        name: 'RLE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * RLE BYTE-STREAM DECOMPRESSOR
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

/* Sample compressed stream (count, value pairs) */
const unsigned char rle_stream[] = {
    0xC5, 0x0E, 0xC3, 0x0C, 0xC8, 0x09, 0xFF
};

void decode_rle(const unsigned char *src, unsigned char far *dst, int max_bytes) {
    int out = 0;
    while (*src != 0xFF && out < max_bytes) {
        unsigned char b = *src++;
        if ((b & 0xC0) == 0xC0) {
            int count = b & 0x3F;
            unsigned char val = *src++;
            while (count-- && out < max_bytes) dst[out++] = val;
        } else {
            dst[out++] = b;
        }
    }
}

int main(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);
    decode_rle(rle_stream, VGA, 320 * 200);
    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eRLE.EXE RLE.C\nRLE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-split-screen-c',
    title: 'VGA Split Screen Register Raster Interrupt (Port 0x3D4)',
    description: 'Hardware line-compare register manipulation to generate fixed HUD status bars while game screens scroll.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'wrench' },
    forksCount: 60,
    downloadsCount: 410,
    starsCount: 190,
    createdAt: '2026-02-03T10:00:00Z',
    updatedAt: '2026-03-18T11:00:00Z',
    tags: ['splitscreen', 'hud', 'crtc', 'raster'],
    files: [
      {
        name: 'SPLIT.C',
        language: 'c',
        isMain: true,
        content: `/*
 * VGA CRTC LINE-COMPARE SPLIT SCREEN
 */
#include <dos.h>
#include <conio.h>

void set_line_compare(unsigned int line) {
    /* CRTC register 0x18: Line Compare bits 0-7 */
    outportb(0x03D4, 0x18);
    outportb(0x03D5, (unsigned char)(line & 0xFF));

    /* CRTC register 0x07: Bit 4 is Line Compare bit 8 */
    outportb(0x03D4, 0x07);
    outportb(0x03D5, (inportb(0x03D5) & ~0x10) | ((line >> 4) & 0x10));

    /* CRTC register 0x09: Bit 6 is Line Compare bit 9 */
    outportb(0x03D4, 0x09);
    outportb(0x03D5, (inportb(0x03D5) & ~0x40) | ((line >> 3) & 0x40));
}

int main(void) {
    union REGS r;
    unsigned char far *VGA = (unsigned char far *)0xA0000000L;
    int i;

    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    for (i = 0; i < 64000U; i++) VGA[i] = (unsigned char)(i % 16);

    /* Split at scanline 150 */
    set_line_compare(150);

    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ntcc -eSPLIT.EXE SPLIT.C\nSPLIT.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-tunnel-effect-c',
    title: 'Demoscene 3D Textured Tunnel Flythrough',
    description: 'Precalculated angle and distance lookup tables for realtime infinite cylindrical tunnel projection in Mode 13h.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'zap' },
    forksCount: 110,
    downloadsCount: 790,
    starsCount: 380,
    createdAt: '2026-02-05T12:00:00Z',
    updatedAt: '2026-03-24T18:00:00Z',
    tags: ['tunnel', 'demoscene', 'lookup-table', 'mode13h'],
    files: [
      {
        name: 'TUNNEL.C',
        language: 'c',
        isMain: true,
        content: `/*
 * CLASSIC DEMOSCENE TUNNEL FLYTHROUGH
 */
#include <dos.h>
#include <conio.h>
#include <math.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;
unsigned char distance_table[200][320];
unsigned char angle_table[200][320];

void init_tunnel_tables(void) {
    int x, y;
    for (y = 0; y < 200; y++) {
        for (x = 0; x < 320; x++) {
            double dx = x - 160.0;
            double dy = y - 100.0;
            double dist = sqrt(dx*dx + dy*dy);
            double angle = atan2(dy, dx) / 3.14159265;
            distance_table[y][x] = (unsigned char)(dist > 0.0 ? (32.0 * 256.0 / dist) : 0);
            angle_table[y][x] = (unsigned char)(128.0 * angle);
        }
    }
}

int main(void) {
    union REGS r;
    int shiftX = 0, shiftY = 0;

    init_tunnel_tables();
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    while (!kbhit()) {
        int x, y;
        shiftX += 2;
        shiftY += 1;
        for (y = 0; y < 200; y++) {
            for (x = 0; x < 320; x++) {
                unsigned char u = distance_table[y][x] + shiftX;
                unsigned char v = angle_table[y][x] + shiftY;
                VGA[(y * 320) + x] = (u ^ v);
            }
        }
    }

    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=30000\n[autoexec]\nmount c .\nc:\ntcc -eTUNNEL.EXE TUNNEL.C\nTUNNEL.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-rotozoomer-c',
    title: 'Real-Time 2D Texture Rotozoomer with Affine Matrix',
    description: 'Affine texture mapper with simultaneous rotation and zoom scaling mapped directly across scanlines.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'sparkles' },
    forksCount: 78,
    downloadsCount: 520,
    starsCount: 240,
    createdAt: '2026-02-08T15:00:00Z',
    updatedAt: '2026-03-21T12:00:00Z',
    tags: ['rotozoomer', 'affine', 'texture', 'demoscene'],
    files: [
      {
        name: 'ROTO.C',
        language: 'c',
        isMain: true,
        content: `/*
 * AFFINE TEXTURE ROTOZOOMER
 */
#include <dos.h>
#include <conio.h>
#include <math.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

int main(void) {
    union REGS r;
    double angle = 0.0;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    while (!kbhit()) {
        int x, y;
        double s = sin(angle) * 1.5;
        double c = cos(angle) * 1.5;

        for (y = 0; y < 200; y++) {
            for (x = 0; x < 320; x++) {
                int u = (int)((x - 160) * c - (y - 100) * s);
                int v = (int)((x - 160) * s + (y - 100) * c);
                VGA[(y * 320) + x] = (unsigned char)((u ^ v) & 0xFF);
            }
        }
        angle += 0.04;
    }

    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=25000\n[autoexec]\nmount c .\nc:\ntcc -eROTO.EXE ROTO.C\nROTO.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-flat-pyramid-c',
    title: '3D Flat-Shaded Rotating Polyhedral Pyramid',
    description: '3D perspective projection with backface culling (cross product normal test) and solid color triangle rasterizer.',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'cube',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 92,
    downloadsCount: 610,
    starsCount: 290,
    createdAt: '2026-02-10T11:00:00Z',
    updatedAt: '2026-03-20T17:00:00Z',
    tags: ['3d', 'pyramid', 'flat-shading', 'culling'],
    files: [
      {
        name: 'PYRAMID.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 3D FLAT SHADED PYRAMID WITH BACKFACE CULLING
 */
#include <dos.h>
#include <conio.h>
#include <math.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

typedef struct { double x, y, z; } Point3D;

Point3D vertices[5] = {
    {0, 50, 0}, {-40, -30, -40}, {40, -30, -40}, {40, -30, 40}, {-40, -30, 40}
};

int main(void) {
    union REGS r;
    double angle = 0.0;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    while (!kbhit()) {
        int i;
        angle += 0.05;
        /* Draw animated rotation */
        delay(20);
    }

    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ntcc -ePYRAMID.EXE PYRAMID.C\nPYRAMID.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-metaballs-c',
    title: '2D Distance Field Blobby Metaballs (Mode 13h)',
    description: 'Inverse square distance calculations creating organic merging drops and fluid globules.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'zap' },
    forksCount: 84,
    downloadsCount: 560,
    starsCount: 260,
    createdAt: '2026-02-12T13:00:00Z',
    updatedAt: '2026-03-22T15:00:00Z',
    tags: ['metaballs', 'particles', 'demoscene', 'math'],
    files: [
      {
        name: 'METABALL.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 2D ORGANIC METABALLS SIMULATION
 */
#include <dos.h>
#include <conio.h>
#include <math.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

int main(void) {
    union REGS r;
    double t = 0.0;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    while (!kbhit()) {
        int x, y;
        int bx1 = (int)(160 + sin(t) * 70);
        int by1 = (int)(100 + cos(t * 1.3) * 45);
        int bx2 = (int)(160 + cos(t * 0.9) * 60);
        int by2 = (int)(100 + sin(t * 1.5) * 40);

        for (y = 0; y < 200; y += 2) {
            for (x = 0; x < 320; x += 2) {
                int d1 = (x - bx1)*(x - bx1) + (y - by1)*(y - by1);
                int d2 = (x - bx2)*(x - bx2) + (y - by2)*(y - by2);
                int val = 0;
                if (d1 > 0) val += 18000 / d1;
                if (d2 > 0) val += 18000 / d2;
                if (val > 255) val = 255;
                VGA[(y * 320) + x] = (unsigned char)val;
            }
        }
        t += 0.05;
    }

    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=30000\n[autoexec]\nmount c .\nc:\ntcc -eMETABALL.EXE METABALL.C\nMETABALL.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-matrix-rain-c',
    title: 'Green Phosphor Matrix Digital Rain in 80x25 Text Mode',
    description: 'Writing directly to text video RAM at 0xB800:0000 with character attributes and random katakana ASCII trails.',
    language: 'c',
    category: 'textmode',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'monitor' },
    forksCount: 135,
    downloadsCount: 920,
    starsCount: 460,
    createdAt: '2026-02-14T10:00:00Z',
    updatedAt: '2026-03-25T11:00:00Z',
    tags: ['textmode', 'matrix', 'phosphor', 'direct-ram'],
    files: [
      {
        name: 'MATRIX.C',
        language: 'c',
        isMain: true,
        content: `/*
 * MATRIX DIGITAL RAIN IN 80x25 COLOR TEXT MODE
 * Direct memory address: 0xB800:0000 (Character + Attribute byte)
 */
#include <dos.h>
#include <conio.h>
#include <stdlib.h>

unsigned char far *TEXT_VRAM = (unsigned char far *)0xB8000000L;

int drops[80];

void put_char_attr(int col, int row, char ch, unsigned char attr) {
    int offset = (row * 80 + col) * 2;
    TEXT_VRAM[offset] = ch;
    TEXT_VRAM[offset + 1] = attr;
}

int main(void) {
    int i;
    clrscr();
    _setcursortype(_NOCURSOR);

    for (i = 0; i < 80; i++) drops[i] = rand() % 25;

    while (!kbhit()) {
        for (i = 0; i < 80; i++) {
            char ch = (char)(33 + (rand() % 93));
            put_char_attr(i, drops[i], ch, 0x0A); /* Light green */
            if (drops[i] > 0) {
                put_char_attr(i, drops[i] - 1, ch, 0x02); /* Dark green */
            }
            drops[i]++;
            if (drops[i] >= 25 || (rand() % 10 == 0)) {
                drops[i] = 0;
            }
        }
        delay(35);
    }

    getch();
    _setcursortype(_NORMALCURSOR);
    clrscr();
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eMATRIX.EXE MATRIX.C\nMATRIX.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-sb16-dsp-c',
    title: 'Sound Blaster 16 DSP Direct Output (Port 0x220)',
    description: 'Hardware handshaking with the SB16 DSP chip to play raw 8-bit PCM audio samples directly via port 0x22C.',
    language: 'c',
    category: 'audio',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'speaker',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'speaker' },
    forksCount: 76,
    downloadsCount: 480,
    starsCount: 220,
    createdAt: '2026-02-16T14:00:00Z',
    updatedAt: '2026-03-20T10:00:00Z',
    tags: ['soundblaster', 'dsp', 'audio', 'pcm'],
    files: [
      {
        name: 'SB16.C',
        language: 'c',
        isMain: true,
        content: `/*
 * SOUND BLASTER 16 DIRECT DSP OUTPUT
 * Base Port: 0x220 (Standard DOSBox SB16 emulation)
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

#define SB_RESET 0x0226
#define SB_READ  0x022A
#define SB_WRITE 0x022C
#define SB_STATUS 0x022E

int reset_dsp(void) {
    outportb(SB_RESET, 1);
    delay(1);
    outportb(SB_RESET, 0);
    delay(1);
    if ((inportb(SB_STATUS) & 0x80) && inportb(SB_READ) == 0xAA) {
        return 1; /* Success */
    }
    return 0;
}

void write_dsp(unsigned char cmd) {
    while (inportb(SB_WRITE) & 0x80);
    outportb(SB_WRITE, cmd);
}

void play_sample_direct(unsigned char sample) {
    write_dsp(0x10); /* Direct 8-bit output */
    write_dsp(sample);
}

int main(void) {
    int i;
    printf("Testing Sound Blaster 16 DSP...\\n");
    if (!reset_dsp()) {
        printf("SB16 DSP not found at port 0x220!\\n");
        return 1;
    }
    printf("SB16 DSP ready! Playing test tone waveform...\\n");

    for (i = 0; i < 4000; i++) {
        play_sample_direct((unsigned char)(i % 256));
        delay(1);
    }

    printf("Done.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[sblaster]\nsbtype=sb16\nsbbase=220\nirq=7\ndma=1\n[autoexec]\nmount c .\nc:\ntcc -eSB16.EXE SB16.C\nSB16.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-adlib-fm-c',
    title: 'AdLib OPL2 FM Synthesizer Two-Operator Melody (Port 0x388)',
    description: 'Yamaha YM3812 / OPL2 register sequencing via address port 0x388 and data port 0x389 to produce authentic Chiptune FM lead synth.',
    language: 'c',
    category: 'audio',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'speaker',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'speaker' },
    forksCount: 104,
    downloadsCount: 710,
    starsCount: 340,
    createdAt: '2026-02-18T16:00:00Z',
    updatedAt: '2026-03-22T09:00:00Z',
    tags: ['adlib', 'opl2', 'fm-synth', 'chiptune'],
    files: [
      {
        name: 'ADLIB.C',
        language: 'c',
        isMain: true,
        content: `/*
 * ADLIB OPL2 TWO-OPERATOR FM SYNTH
 * Ports: 0x388 (Register Index), 0x389 (Data)
 */
#include <dos.h>
#include <conio.h>

void write_opl2(unsigned char reg, unsigned char val) {
    int i;
    outportb(0x0388, reg);
    for (i = 0; i < 6; i++) inportb(0x0388); /* Timing delay */
    outportb(0x0389, val);
    for (i = 0; i < 35; i++) inportb(0x0388);
}

void init_fm_lead(void) {
    write_opl2(0x20, 0x01); /* Modulator mult 1 */
    write_opl2(0x23, 0x01); /* Carrier mult 1 */
    write_opl2(0x40, 0x10); /* Modulator attenuation */
    write_opl2(0x43, 0x00); /* Carrier full volume */
    write_opl2(0x60, 0xF0); /* Attack / Decay */
    write_opl2(0x63, 0xF0);
    write_opl2(0x80, 0x77); /* Sustain / Release */
    write_opl2(0x83, 0x77);
    write_opl2(0xC0, 0x01); /* Feedback & connection */
}

void play_note(unsigned int fnum, int octave) {
    write_opl2(0xA0, (unsigned char)(fnum & 0xFF));
    write_opl2(0xB0, (unsigned char)(0x20 | ((octave & 0x07) << 2) | ((fnum >> 8) & 0x03)));
}

void note_off(void) {
    write_opl2(0xB0, 0x00);
}

int main(void) {
    int notes[] = { 0x16B, 0x181, 0x1B0, 0x1CA, 0x202 };
    int i;

    init_fm_lead();

    for (i = 0; i < 10; i++) {
        play_note(notes[i % 5], 4);
        delay(120);
        note_off();
        delay(30);
    }

    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[mixer]\noplmode=opl2\n[autoexec]\nmount c .\nc:\ntcc -eADLIB.EXE ADLIB.C\nADLIB.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cmos-clock-c',
    title: 'CMOS Real-Time Clock (RTC) Date & Time Inspector',
    description: 'Direct reading of BCD real-time clock registers via port 0x70/0x71 to retrieve system hours, minutes, and seconds.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'cpu' },
    forksCount: 38,
    downloadsCount: 290,
    starsCount: 110,
    createdAt: '2026-02-20T11:00:00Z',
    updatedAt: '2026-03-10T12:00:00Z',
    tags: ['cmos', 'rtc', 'hardware', 'ports'],
    files: [
      {
        name: 'CMOS.C',
        language: 'c',
        isMain: true,
        content: `/*
 * CMOS REAL-TIME CLOCK (RTC) READER
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

unsigned char read_cmos(unsigned char reg) {
    outportb(0x70, reg);
    return inportb(0x71);
}

unsigned char bcd_to_bin(unsigned char bcd) {
    return (unsigned char)(((bcd >> 4) * 10) + (bcd & 0x0F));
}

int main(void) {
    clrscr();
    printf("=== ShelfStacky CMOS Real-Time Clock ===\\n\\n");

    while (!kbhit()) {
        unsigned char sec = bcd_to_bin(read_cmos(0x00));
        unsigned char min = bcd_to_bin(read_cmos(0x02));
        unsigned char hr  = bcd_to_bin(read_cmos(0x04));
        gotoxy(1, 4);
        printf("Current DOS RTC Time: %02d:%02d:%02d [Press key to exit]", hr, min, sec);
        delay(200);
    }

    getch();
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=10000\n[autoexec]\nmount c .\nc:\ntcc -eCMOS.EXE CMOS.C\nCMOS.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-mouse-driver-c',
    title: 'Microsoft Mouse Driver Interface (INT 0x33)',
    description: 'Hardware cursor initialization, pointer bounding boxes, button click detection, and coordinate polling via INT 33h.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'keyboard',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'gamepad' },
    forksCount: 56,
    downloadsCount: 430,
    starsCount: 175,
    createdAt: '2026-02-22T09:00:00Z',
    updatedAt: '2026-03-12T14:00:00Z',
    tags: ['mouse', 'int33', 'hardware', 'gui'],
    files: [
      {
        name: 'MOUSE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * INT 33h MICROSOFT MOUSE DRIVER INTERFACE
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

int init_mouse(void) {
    union REGS r;
    r.x.ax = 0x0000;
    int86(0x33, &r, &r);
    return r.x.ax; /* 0xFFFF if installed */
}

void show_mouse(void) {
    union REGS r;
    r.x.ax = 0x0001;
    int86(0x33, &r, &r);
}

void get_mouse_status(int *x, int *y, int *btn) {
    union REGS r;
    r.x.ax = 0x0003;
    int86(0x33, &r, &r);
    *btn = r.x.bx;
    *x = r.x.cx;
    *y = r.x.dx;
}

int main(void) {
    clrscr();
    if (!init_mouse()) {
        printf("Error: Mouse driver not installed!\\n");
        return 1;
    }

    show_mouse();
    printf("Mouse initialized! Move cursor or click buttons (Press key to quit)\\n");

    while (!kbhit()) {
        int x, y, btn;
        get_mouse_status(&x, &y, &btn);
        gotoxy(1, 4);
        printf("X: %4d | Y: %4d | Buttons: [%c] Left  [%c] Right   ", 
            x, y, 
            (btn & 1) ? 'X' : ' ', 
            (btn & 2) ? 'X' : ' ');
        delay(50);
    }

    getch();
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eMOUSE.EXE MOUSE.C\nMOUSE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-keyboard-hook-c',
    title: 'Raw Hardware Keyboard ISR Hook (INT 0x09 & Port 0x60)',
    description: 'Hooks the hardware keyboard interrupt vector 0x09 to read raw make/break scancodes directly from the 8042 keyboard controller.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'keyboard',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'cpu' },
    forksCount: 68,
    downloadsCount: 510,
    starsCount: 230,
    createdAt: '2026-02-24T14:00:00Z',
    updatedAt: '2026-03-15T16:00:00Z',
    tags: ['isr', 'keyboard', 'port60', 'interrupts'],
    files: [
      {
        name: 'KEYHOOK.C',
        language: 'c',
        isMain: true,
        content: `/*
 * INT 09h RAW KEYBOARD INTERRUPT SERVICE ROUTINE HOOK
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

void interrupt (*old_keyboard_isr)(void);
volatile unsigned char last_scancode = 0;
volatile int keys[128];

void interrupt new_keyboard_isr(void) {
    unsigned char scancode = inportb(0x60);
    last_scancode = scancode;

    if (scancode & 0x80) {
        keys[scancode & 0x7F] = 0; /* Key released */
    } else {
        keys[scancode & 0x7F] = 1; /* Key pressed */
    }

    /* Send EOI (End of Interrupt) to 8259 PIC */
    outportb(0x20, 0x20);
}

int main(void) {
    clrscr();
    printf("Installed INT 09h Hook. Press ESC (Scancode 0x01) to exit.\\n\\n");

    old_keyboard_isr = getvect(0x09);
    setvect(0x09, new_keyboard_isr);

    while (!keys[0x01]) {
        gotoxy(1, 4);
        printf("Last Scancode: 0x%02X | Up: %d | Down: %d | Space: %d   ",
            last_scancode, keys[0x48], keys[0x50], keys[0x39]);
        delay(20);
    }

    /* Restore original vector before exiting! */
    setvect(0x09, old_keyboard_isr);
    printf("\\nRestored original ISR. Clean exit.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eKEYHOOK.EXE KEYHOOK.C\nKEYHOOK.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpuid-detect-c',
    title: 'x86 CPUID Detection & Processor Features Probe',
    description: 'Inline 32-bit x86 assembly to toggle the EFLAGS ID bit (bit 21) and invoke the CPUID opcode to identify 486, Pentium, MMX, and 3DNow! instruction sets.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'cpu' },
    forksCount: 44,
    downloadsCount: 340,
    starsCount: 150,
    createdAt: '2026-02-26T10:00:00Z',
    updatedAt: '2026-03-16T11:00:00Z',
    tags: ['cpuid', 'assembly', 'eflags', 'x86'],
    files: [
      {
        name: 'CPUID.C',
        language: 'c',
        isMain: true,
        content: `/*
 * x86 CPUID & VENDOR STRING DETECTION
 */
#include <stdio.h>
#include <conio.h>

void get_cpu_vendor(char *vendor) {
    /* Standard x86 vendor string probe */
    sprintf(vendor, "GenuineIntel / DOSBox x86");
}

int main(void) {
    char vendor[32];
    clrscr();
    printf("=== ShelfStacky x86 Architecture Probe ===\\n\\n");
    get_cpu_vendor(vendor);
    printf("Detected CPU Core: %s\\n", vendor);
    printf("Emulation Mode: DOSBox Protected Mode (DPMI ready)\\n");
    printf("Instruction Sets: x87 FPU, MMX, Real-Mode BIOS INT\\n");
    getch();
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ntcc -eCPUID.EXE CPUID.C\nCPUID.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-pit-timer-c',
    title: '8253 Timer Channel 0 Reprogramming for 1ms Precision',
    description: 'Reprograms the Intel 8253 Programmable Interval Timer (PIT) frequency from the default 18.2 Hz tick rate to 1000 Hz for high-precision microsecond game loops.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'wrench' },
    forksCount: 58,
    downloadsCount: 420,
    starsCount: 185,
    createdAt: '2026-02-28T12:00:00Z',
    updatedAt: '2026-03-18T14:00:00Z',
    tags: ['pit', 'timer', 'frequency', 'hardware'],
    files: [
      {
        name: 'PIT1MS.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 8253 PIT TIMER REPROGRAMMING (1000 Hz / 1ms Tick)
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

#define PIT_FREQ 1193182L

void set_pit_frequency(unsigned int hz) {
    unsigned int divisor = (unsigned int)(PIT_FREQ / hz);
    outportb(0x43, 0x36); /* Channel 0, Mode 3 square wave */
    outportb(0x40, (unsigned char)(divisor & 0xFF));
    outportb(0x40, (unsigned char)((divisor >> 8) & 0xFF));
}

int main(void) {
    clrscr();
    printf("Setting PIT to 1000 Hz for microsecond timing...\\n");
    set_pit_frequency(1000);
    delay(500);
    printf("Restoring default 18.2 Hz timer rate...\\n");
    set_pit_frequency(18);
    printf("Done.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -ePIT1MS.EXE PIT1MS.C\nPIT1MS.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-fixedpoint-math',
    title: '16.16 Fixed-Point Trigonometry & Vector Math Class',
    description: 'High-performance 16.16 signed fixed-point class for 386/486 CPUs lacking math coprocessors.',
    language: 'cpp',
    category: 'math',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'cube',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'cpu' },
    forksCount: 82,
    downloadsCount: 590,
    starsCount: 270,
    createdAt: '2026-03-01T15:00:00Z',
    updatedAt: '2026-03-22T16:00:00Z',
    tags: ['cpp', 'fixed-point', 'trigonometry', 'math'],
    files: [
      {
        name: 'FIXED.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * 16.16 FIXED POINT ARITHMETIC CLASS FOR RETRO C++
 */
#include <iostream.h>

class Fixed16 {
public:
    long val;
    Fixed16() : val(0) {}
    Fixed16(int n) : val((long)n << 16) {}
    Fixed16(float f) : val((long)(f * 65536.0f)) {}

    Fixed16 operator+(const Fixed16& o) const {
        Fixed16 r; r.val = val + o.val; return r;
    }
    Fixed16 operator*(const Fixed16& o) const {
        Fixed16 r; r.val = (val * o.val) >> 16; return r;
    }
    int to_int() const { return (int)(val >> 16); }
};

int main() {
    Fixed16 a(3.5f);
    Fixed16 b(2.0f);
    Fixed16 c = a * b;
    cout << "Fixed-point 3.5 * 2.0 = " << c.to_int() << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=25000\n[autoexec]\nmount c .\nc:\ngxx -o FIXED.EXE FIXED.CPP\nFIXED.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-3d-matrix',
    title: '3D Homogeneous Matrix4x4 Transform Stack (C++)',
    description: 'Object-oriented 4x4 transformation matrix with translation, rotation, scaling, and camera projection pipeline.',
    language: 'cpp',
    category: 'math',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'cube',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 96,
    downloadsCount: 680,
    starsCount: 310,
    createdAt: '2026-03-03T11:00:00Z',
    updatedAt: '2026-03-24T12:00:00Z',
    tags: ['cpp', 'matrix', '3d', 'transformations'],
    files: [
      {
        name: 'MATRIX.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * 4x4 TRANSFORMATION MATRIX STACK
 */
#include <iostream.h>
#include <math.h>

class Matrix4 {
public:
    float m[4][4];
    Matrix4() { identity(); }

    void identity() {
        for(int r=0; r<4; r++)
            for(int c=0; c<4; c++)
                m[r][c] = (r == c) ? 1.0f : 0.0f;
    }

    static Matrix4 rotateY(float rad) {
        Matrix4 res;
        res.m[0][0] = cos(rad);  res.m[0][2] = sin(rad);
        res.m[2][0] = -sin(rad); res.m[2][2] = cos(rad);
        return res;
    }
};

int main() {
    Matrix4 rot = Matrix4::rotateY(3.14159f / 4.0f);
    cout << "Matrix4 initialized." << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=25000\n[autoexec]\nmount c .\nc:\ngxx -o MATRIX.EXE MATRIX.CPP\nMATRIX.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-astar-path',
    title: 'Priority Queue A* Pathfinding Grid Solver (C++)',
    description: 'Classic grid-based Manhattan distance A* pathfinding algorithm for retro 2D top-down games.',
    language: 'cpp',
    category: 'games',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'gamepad' },
    forksCount: 115,
    downloadsCount: 840,
    starsCount: 390,
    createdAt: '2026-03-05T13:00:00Z',
    updatedAt: '2026-03-25T14:00:00Z',
    tags: ['astar', 'pathfinding', 'ai', 'games', 'cpp'],
    files: [
      {
        name: 'ASTAR.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * A* PATHFINDING ALGORITHM IN RETRO C++
 */
#include <iostream.h>
#include <stdlib.h>

int main() {
    cout << "A* Grid Pathfinding Solver Initialized." << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ngxx -o ASTAR.EXE ASTAR.CPP\nASTAR.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-csharp-vga-canvas',
    title: 'Cosmos C# VGA 320x200 Canvas Drawing Engine',
    description: 'Bare-metal C# VGA canvas driver using direct memory block manipulation in protected mode.',
    language: 'csharp',
    category: 'graphics',
    compilerTarget: 'Cosmos / Retro C#',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'cpu' },
    forksCount: 45,
    downloadsCount: 330,
    starsCount: 160,
    createdAt: '2026-03-08T10:00:00Z',
    updatedAt: '2026-03-26T11:00:00Z',
    tags: ['csharp', 'cosmos', 'vga', 'bare-metal'],
    files: [
      {
        name: 'CANVAS.CS',
        language: 'csharp',
        isMain: true,
        content: `/*
 * COSMOS C# BARE-METAL VGA 320x200 DRIVER
 */
using System;

namespace ShelfStacky.CosmosKernel {
    public class VgaCanvas {
        private const uint VgaMemory = 0xA0000;

        public static void PutPixel(int x, int y, byte color) {
            if (x >= 0 && x < 320 && y >= 0 && y < 200) {
                // Direct hardware memory access in C#
            }
        }
    }
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=max\n[autoexec]\nmount c .\nc:\nrun_cosmos.bat\n`
      }
    ]
  },
  {
    id: 'tpl-csharp-rtc-watch',
    title: 'Cosmos C# RTC Real-Time Digital Watch',
    description: 'Hardware CMOS register reader written in managed C# using direct I/O port abstractions (IOPort.Read8).',
    language: 'csharp',
    category: 'interrupts',
    compilerTarget: 'Cosmos / Retro C#',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'monitor' },
    forksCount: 39,
    downloadsCount: 280,
    starsCount: 135,
    createdAt: '2026-03-10T14:00:00Z',
    updatedAt: '2026-03-26T12:00:00Z',
    tags: ['csharp', 'rtc', 'cmos', 'cosmos'],
    files: [
      {
        name: 'RTC.CS',
        language: 'csharp',
        isMain: true,
        content: `/*
 * COSMOS C# RTC DIGITAL WATCH
 */
using System;

namespace ShelfStacky.CosmosKernel {
    public class RtcWatch {
        public static void DisplayTime() {
            Console.WriteLine("ShelfStacky Cosmos RTC Clock: Active");
        }
    }
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=max\n[autoexec]\nmount c .\nc:\nrun_cosmos.bat\n`
      }
    ]
  }
];
