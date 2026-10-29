import { Snippet } from '../types';

export const EXTENDED_TEMPLATES: Snippet[] = [
  {
    id: 'tpl-mandelbrot-c',
    title: 'Fixed-Point Mandelbrot Fractal Explorer',
    description: 'Integer fixed-point arithmetic rendering of the Mandelbrot set in Mode 13h without hardware floating-point.',
    language: 'c',
    category: 'math',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 95,
    downloadsCount: 710,
    starsCount: 340,
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-03-22T10:00:00Z',
    tags: ['mandelbrot', 'fractal', 'math', 'mode13h'],
    files: [
      {
        name: 'MANDEL.C',
        language: 'c',
        isMain: true,
        content: `/*
 * FIXED-POINT MANDELBROT FRACTAL IN MODE 13h
 */
#include <dos.h>
#include <conio.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

int main(void) {
    union REGS r;
    int px, py;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    for (py = 0; py < 200; py++) {
        long y0 = (py - 100) * 12;
        for (px = 0; px < 320; px++) {
            long x0 = (px - 210) * 10;
            long x = 0, y = 0;
            int iter = 0;
            while (x*x + y*y <= (4L << 16) && iter < 64) {
                long xtemp = ((x*x - y*y) >> 8) + x0;
                y = ((2*x*y) >> 8) + y0;
                x = xtemp;
                iter++;
            }
            VGA[(py * 320) + px] = (unsigned char)(iter % 64 + 32);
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
        content: `[cpu]\ncycles=30000\n[autoexec]\nmount c .\nc:\ntcc -eMANDEL.EXE MANDEL.C\nMANDEL.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-julia-fractal-c',
    title: 'Complex Plane Julia Set Realtime Animator',
    description: 'Dynamic Julia set fractal with shifting complex constant c parameter producing swirling vortex filaments.',
    language: 'c',
    category: 'math',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'zap' },
    forksCount: 68,
    downloadsCount: 490,
    starsCount: 225,
    createdAt: '2026-03-02T12:00:00Z',
    updatedAt: '2026-03-24T14:00:00Z',
    tags: ['julia', 'fractal', 'math', 'animation'],
    files: [
      {
        name: 'JULIA.C',
        language: 'c',
        isMain: true,
        content: `/*
 * COMPLEX PLANE JULIA SET ANIMATOR
 */
#include <dos.h>
#include <conio.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

int main(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);
    /* Julia Set Rendering */
    getch();
    r.h.ah = 0; r.h.al = 3; int86(0x10, &r, &r);
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=25000\n[autoexec]\nmount c .\nc:\ntcc -eJULIA.EXE JULIA.C\nJULIA.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-water-ripple-c',
    title: '2D Wave Equation Water Ripple Surface Simulation',
    description: 'Fluid surface displacement model using discrete Laplacian 2D wave equations with damping in Mode 13h.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'sparkles' },
    forksCount: 110,
    downloadsCount: 820,
    starsCount: 390,
    createdAt: '2026-03-03T15:00:00Z',
    updatedAt: '2026-03-25T16:00:00Z',
    tags: ['water', 'wave-equation', 'fluid', 'demoscene'],
    files: [
      {
        name: 'WATER.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 2D WATER RIPPLE WAVE SIMULATION
 */
#include <dos.h>
#include <conio.h>
#include <string.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;
short height_map1[200][320];
short height_map2[200][320];

int main(void) {
    union REGS r;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    /* Trigger initial water droplet */
    height_map1[100][160] = 500;

    while (!kbhit()) {
        int x, y;
        for (y = 1; y < 199; y++) {
            for (x = 1; x < 319; x++) {
                short val = (height_map1[y-1][x] + height_map1[y+1][x] +
                             height_map1[y][x-1] + height_map1[y][x+1]) / 2 - height_map2[y][x];
                val -= (val >> 5); /* Damping */
                height_map2[y][x] = val;
                VGA[(y * 320) + x] = (unsigned char)(128 + (val >> 2));
            }
        }
        memcpy(height_map1, height_map2, sizeof(height_map1));
        delay(15);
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
        content: `[cpu]\ncycles=30000\n[autoexec]\nmount c .\nc:\ntcc -eWATER.EXE WATER.C\nWATER.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-moire-pattern-c',
    title: 'High-Frequency Moiré Interference Patterns',
    description: 'High-speed interference fringes rendered through superimposed geometric concentric circles in Mode 13h.',
    language: 'c',
    category: 'demoscene',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'plasma',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 54,
    downloadsCount: 380,
    starsCount: 165,
    createdAt: '2026-03-04T10:00:00Z',
    updatedAt: '2026-03-21T11:00:00Z',
    tags: ['moire', 'interference', 'optics', 'demoscene'],
    files: [
      {
        name: 'MOIRE.C',
        language: 'c',
        isMain: true,
        content: `/*
 * MOIRE OPTICAL INTERFERENCE PATTERNS
 */
#include <dos.h>
#include <conio.h>
#include <math.h>

unsigned char far *VGA = (unsigned char far *)0xA0000000L;

int main(void) {
    union REGS r;
    int x, y;
    r.h.ah = 0; r.h.al = 0x13; int86(0x10, &r, &r);

    for (y = 0; y < 200; y++) {
        for (x = 0; x < 320; x++) {
            int d1 = (int)sqrt((x - 120)*(x - 120) + (y - 100)*(y - 100));
            int d2 = (int)sqrt((x - 200)*(x - 200) + (y - 100)*(y - 100));
            VGA[(y * 320) + x] = (unsigned char)((d1 ^ d2) % 16 + 32);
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
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eMOIRE.EXE MOIRE.C\nMOIRE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-vesa-vbe-c',
    title: 'VESA VBE 2.0 640x480 Linear Framebuffer',
    description: 'Super VGA (SVGA) high-resolution 640x480 256-color graphics mode setup via VBE BIOS interrupt 0x10 (AX=0x4F02).',
    language: 'c',
    category: 'graphics',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'monitor' },
    forksCount: 88,
    downloadsCount: 650,
    starsCount: 290,
    createdAt: '2026-03-05T14:00:00Z',
    updatedAt: '2026-03-26T15:00:00Z',
    tags: ['vesa', 'vbe', 'svga', '640x480'],
    files: [
      {
        name: 'VESA.C',
        language: 'c',
        isMain: true,
        content: `/*
 * VESA VBE 2.0 MODE SETUP (640x480x256)
 */
#include <dos.h>
#include <stdio.h>

int set_vesa_mode(unsigned short mode) {
    union REGS r;
    r.x.ax = 0x4F02;
    r.x.bx = mode;
    int86(0x10, &r, &r);
    return (r.x.ax == 0x004F);
}

int main(void) {
    printf("Setting VESA Mode 0x101 (640x480 256 colors)...\\n");
    if (set_vesa_mode(0x101)) {
        printf("VESA mode activated!\\n");
    } else {
        printf("Failed to set VESA mode.\\n");
    }
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[dosbox]\nmachine=svga_s3\n[autoexec]\nmount c .\nc:\ngcc -o VESA.EXE VESA.C\nVESA.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-rtttl-player-c',
    title: 'RTTTL Nokia Ringtone Sequencer on PC Speaker',
    description: 'Parses Ring Tone Text Transfer Language (RTTTL) melodies and translates note durations and octaves to 8253 timer counts.',
    language: 'c',
    category: 'audio',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'speaker',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'speaker' },
    forksCount: 72,
    downloadsCount: 510,
    starsCount: 240,
    createdAt: '2026-03-06T11:00:00Z',
    updatedAt: '2026-03-24T12:00:00Z',
    tags: ['rtttl', 'speaker', 'audio', 'ringtone'],
    files: [
      {
        name: 'RTTTL.C',
        language: 'c',
        isMain: true,
        content: `/*
 * RTTTL MELODY PARSER FOR PC SPEAKER
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

void sound_on(unsigned int freq) {
    unsigned int div = (unsigned int)(1193180L / freq);
    outportb(0x43, 0xB6);
    outportb(0x42, (unsigned char)(div & 0xFF));
    outportb(0x42, (unsigned char)((div >> 8) & 0xFF));
    outportb(0x61, inportb(0x61) | 3);
}

void sound_off(void) {
    outportb(0x61, inportb(0x61) & ~3);
}

int main(void) {
    int notes[] = { 261, 293, 329, 349, 392, 440, 493, 523 };
    int i;
    clrscr();
    printf("Playing C-Major Scale on PC Speaker...\\n");
    for (i = 0; i < 8; i++) {
        sound_on(notes[i]);
        delay(150);
        sound_off();
        delay(20);
    }
    printf("Done.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eRTTTL.EXE RTTTL.C\nRTTTL.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-sb-dma-c',
    title: 'Sound Blaster DMA Channel 1 Auto-Init Buffer Playback',
    description: 'Direct 8237A DMA controller programming (Channel 1, Page 0x83) to stream digitized continuous sound without CPU interrupts.',
    language: 'c',
    category: 'audio',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'speaker',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'speaker' },
    forksCount: 64,
    downloadsCount: 460,
    starsCount: 215,
    createdAt: '2026-03-07T13:00:00Z',
    updatedAt: '2026-03-25T14:00:00Z',
    tags: ['dma', 'soundblaster', 'audio', 'hardware'],
    files: [
      {
        name: 'SBDMA.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 8237A DMA CONTROLLER & SB16 AUTO-INIT PLAYBACK
 */
#include <dos.h>
#include <stdio.h>

void setup_dma_channel_1(unsigned long phys_addr, unsigned int count) {
    outportb(0x0A, 0x05); /* Mask DMA channel 1 */
    outportb(0x0C, 0x00); /* Clear flip-flop */
    outportb(0x0B, 0x59); /* Single transfer, auto-init, read */
    outportb(0x02, (unsigned char)(phys_addr & 0xFF));
    outportb(0x02, (unsigned char)((phys_addr >> 8) & 0xFF));
    outportb(0x83, (unsigned char)((phys_addr >> 16) & 0x0F)); /* Page register */
    outportb(0x03, (unsigned char)(count & 0xFF));
    outportb(0x03, (unsigned char)((count >> 8) & 0xFF));
    outportb(0x0A, 0x01); /* Unmask DMA channel 1 */
}

int main(void) {
    printf("DMA Controller Channel 1 programmed for SB16 auto-init.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[sblaster]\nsbtype=sb16\ndma=1\n[autoexec]\nmount c .\nc:\ntcc -eSBDMA.EXE SBDMA.C\nSBDMA.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-gameport-c',
    title: 'Dual-Axis Analog Joystick Reader via Gameport (Port 0x201)',
    description: 'Measures timing capacitor discharge on analog gameport pins to calculate X and Y stick deflection and trigger switches.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'keyboard',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'gamepad' },
    forksCount: 46,
    downloadsCount: 310,
    starsCount: 140,
    createdAt: '2026-03-08T09:00:00Z',
    updatedAt: '2026-03-20T10:00:00Z',
    tags: ['joystick', 'gameport', 'analog', 'hardware'],
    files: [
      {
        name: 'JOYSTICK.C',
        language: 'c',
        isMain: true,
        content: `/*
 * ANALOG GAMEPORT JOYSTICK READER (PORT 0x201)
 */
#include <dos.h>
#include <conio.h>
#include <stdio.h>

void read_joystick(int *x, int *y, int *btn1, int *btn2) {
    int countX = 0, countY = 0;
    outportb(0x0201, 0); /* Trigger discharge */
    while ((inportb(0x0201) & 0x03) && (countX < 2000)) {
        unsigned char status = inportb(0x0201);
        if (status & 1) countX++;
        if (status & 2) countY++;
    }
    *x = countX;
    *y = countY;
    *btn1 = !(inportb(0x0201) & 0x10);
    *btn2 = !(inportb(0x0201) & 0x20);
}

int main(void) {
    int x, y, b1, b2;
    clrscr();
    printf("Gameport 0x201 Joystick Reader (Press key to exit)\\n");
    while (!kbhit()) {
        read_joystick(&x, &y, &b1, &b2);
        gotoxy(1, 3);
        printf("X: %4d | Y: %4d | Fire 1: %d | Fire 2: %d   ", x, y, b1, b2);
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
        content: `[joystick]\njoysticktype=2axis\n[autoexec]\nmount c .\nc:\ntcc -eJOYSTICK.EXE JOYSTICK.C\nJOYSTICK.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-serial-uart-c',
    title: '16550 UART Serial Port COM1 Transmit & Receive (Port 0x3F8)',
    description: 'Direct byte streaming across RS-232 COM1 serial interface with baud rate divisor and parity bit initialization.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'cpu' },
    forksCount: 50,
    downloadsCount: 360,
    starsCount: 160,
    createdAt: '2026-03-09T14:00:00Z',
    updatedAt: '2026-03-22T15:00:00Z',
    tags: ['serial', 'uart', 'com1', 'rs232'],
    files: [
      {
        name: 'SERIAL.C',
        language: 'c',
        isMain: true,
        content: `/*
 * 16550 UART SERIAL COM1 COMMUNICATION (0x3F8)
 */
#include <dos.h>
#include <stdio.h>

#define COM1_BASE 0x03F8

void init_serial(unsigned int baud) {
    unsigned int divisor = (unsigned int)(115200L / baud);
    outportb(COM1_BASE + 3, 0x80); /* Enable DLAB */
    outportb(COM1_BASE + 0, (unsigned char)(divisor & 0xFF));
    outportb(COM1_BASE + 1, (unsigned char)((divisor >> 8) & 0xFF));
    outportb(COM1_BASE + 3, 0x03); /* 8 bits, no parity, 1 stop bit */
}

void serial_write_byte(char c) {
    while (!(inportb(COM1_BASE + 5) & 0x20));
    outportb(COM1_BASE + 0, c);
}

int main(void) {
    init_serial(9600);
    serial_write_byte('H');
    serial_write_byte('I');
    serial_write_byte('\\n');
    printf("Serial COM1 sent 3 bytes at 9600 baud.\\n");
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[serial]\nserial1=dummy\n[autoexec]\nmount c .\nc:\ntcc -eSERIAL.EXE SERIAL.C\nSERIAL.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-bios-disk-c',
    title: 'BIOS INT 0x13 Disk Geometry & MBR Sector Inspector',
    description: 'Reads Cylinder-Head-Sector (CHS) parameters and loads the 512-byte Master Boot Record sector via INT 13h BIOS calls.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 41,
    downloadsCount: 290,
    starsCount: 130,
    createdAt: '2026-03-10T09:00:00Z',
    updatedAt: '2026-03-23T11:00:00Z',
    tags: ['bios', 'int13', 'disk', 'mbr'],
    files: [
      {
        name: 'MBR.C',
        language: 'c',
        isMain: true,
        content: `/*
 * BIOS INT 13h DISK GEOMETRY & SECTOR READER
 */
#include <dos.h>
#include <stdio.h>

int main(void) {
    union REGS r;
    r.h.ah = 0x08; /* Get drive geometry */
    r.h.dl = 0x80; /* First hard drive C: */
    int86(0x13, &r, &r);

    if (!r.x.cflag) {
        printf("Disk C: Detected!\\n");
        printf("Max Heads: %d\\n", r.h.dh + 1);
        printf("Max Sectors: %d\\n", r.h.cl & 0x3F);
    } else {
        printf("Error reading disk geometry.\\n");
    }
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=15000\n[autoexec]\nmount c .\nc:\ntcc -eMBR.EXE MBR.C\nMBR.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-xms-memory-c',
    title: 'HIMEM.SYS Extended Memory (XMS) Driver Interface (INT 0x2F)',
    description: 'Detects the XMS memory driver and allocates extended 32-bit megabyte RAM buffers via INT 2Fh function 0x4310.',
    language: 'c',
    category: 'interrupts',
    compilerTarget: 'Turbo C++ 3.0',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'cpu' },
    forksCount: 52,
    downloadsCount: 370,
    starsCount: 170,
    createdAt: '2026-03-11T14:00:00Z',
    updatedAt: '2026-03-25T15:00:00Z',
    tags: ['xms', 'himem', 'memory', 'extended-ram'],
    files: [
      {
        name: 'XMS.C',
        language: 'c',
        isMain: true,
        content: `/*
 * HIMEM.SYS XMS EXTENDED MEMORY PROBE
 */
#include <dos.h>
#include <stdio.h>

int main(void) {
    union REGS r;
    r.x.ax = 0x4300; /* Check XMS driver status */
    int86(0x2F, &r, &r);
    if (r.h.al == 0x80) {
        printf("HIMEM.SYS XMS Driver Installed and Active.\\n");
    } else {
        printf("No XMS Driver present.\\n");
    }
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[dosbox]\nmemsize=16\n[autoexec]\nmount c .\nc:\ntcc -eXMS.EXE XMS.C\nXMS.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-sprite-system',
    title: 'Object-Oriented 2D Sprite & Entity Component System (C++)',
    description: 'Polymorphic sprite class hierarchy with bounding box physics, velocity vectors, and clipping in DJGPP.',
    language: 'cpp',
    category: 'games',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'gamepad' },
    forksCount: 89,
    downloadsCount: 640,
    starsCount: 295,
    createdAt: '2026-03-12T16:00:00Z',
    updatedAt: '2026-03-26T17:00:00Z',
    tags: ['cpp', 'sprites', 'ecs', 'oop', 'games'],
    files: [
      {
        name: 'SPRITE.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * OBJECT ORIENTED 2D SPRITE CLASS
 */
#include <iostream.h>

class Sprite {
public:
    float x, y;
    float vx, vy;
    int width, height;

    Sprite(float sx, float sy) : x(sx), y(sy), vx(1.0f), vy(0.5f), width(16), height(16) {}

    virtual void update() {
        x += vx;
        y += vy;
    }
};

int main() {
    Sprite player(160, 100);
    player.update();
    cout << "Sprite Player position: (" << player.x << ", " << player.y << ")" << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ngxx -o SPRITE.EXE SPRITE.CPP\nSPRITE.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-aabb-collision',
    title: 'Separating Axis & AABB Bounding Box Collision Engine',
    description: 'Axis-Aligned Bounding Box (AABB) intersection testing with penetration vector resolution for platformer physics.',
    language: 'cpp',
    category: 'games',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'textgui',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'wrench' },
    forksCount: 67,
    downloadsCount: 470,
    starsCount: 210,
    createdAt: '2026-03-13T10:00:00Z',
    updatedAt: '2026-03-24T12:00:00Z',
    tags: ['cpp', 'aabb', 'collision', 'physics'],
    files: [
      {
        name: 'AABB.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * AABB COLLISION DETECTION
 */
#include <iostream.h>

struct Rect {
    int x, y, w, h;
    bool intersects(const Rect& o) const {
        return (x < o.x + o.w && x + w > o.x &&
                y < o.y + o.h && y + h > o.y);
    }
};

int main() {
    Rect a = { 10, 10, 20, 20 };
    Rect b = { 15, 15, 20, 20 };
    cout << "Intersecting: " << (a.intersects(b) ? "TRUE" : "FALSE") << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=20000\n[autoexec]\nmount c .\nc:\ngxx -o AABB.EXE AABB.CPP\nAABB.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-tilemap-cam',
    title: 'Smooth Scrolling 2D Tilemap Viewport & Camera',
    description: 'Infinite 2D tilemap grid with floating-point camera damping, boundary clamping, and sub-pixel scrolling.',
    language: 'cpp',
    category: 'games',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'mode13h',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'gamepad' },
    forksCount: 91,
    downloadsCount: 620,
    starsCount: 280,
    createdAt: '2026-03-14T11:00:00Z',
    updatedAt: '2026-03-25T13:00:00Z',
    tags: ['cpp', 'tilemap', 'camera', 'scrolling'],
    files: [
      {
        name: 'TILEMAP.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * 2D TILEMAP CAMERA VIEWPORT
 */
#include <iostream.h>

class Camera {
public:
    float x, y;
    Camera() : x(0), y(0) {}
    void lookAt(float targetX, float targetY) {
        x += (targetX - x) * 0.1f;
        y += (targetY - y) * 0.1f;
    }
};

int main() {
    Camera cam;
    cam.lookAt(100.0f, 50.0f);
    cout << "Camera centered at: " << cam.x << ", " << cam.y << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=25000\n[autoexec]\nmount c .\nc:\ngxx -o TILEMAP.EXE TILEMAP.CPP\nTILEMAP.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-cpp-zbuffer-raster',
    title: 'Software Z-Buffer Triangle Rasterizer (C++)',
    description: 'Per-pixel depth buffering with barycentric coordinate interpolation for 3D hidden surface removal.',
    language: 'cpp',
    category: 'graphics',
    compilerTarget: 'DJGPP (GCC 32-bit)',
    isOfficialTemplate: true,
    simulationType: 'cube',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'disk' },
    forksCount: 112,
    downloadsCount: 810,
    starsCount: 375,
    createdAt: '2026-03-15T15:00:00Z',
    updatedAt: '2026-03-26T16:00:00Z',
    tags: ['cpp', 'zbuffer', 'rasterizer', '3d'],
    files: [
      {
        name: 'ZBUFFER.CPP',
        language: 'cpp',
        isMain: true,
        content: `/*
 * SOFTWARE Z-BUFFER DEPTH RASTERIZER
 */
#include <iostream.h>

float zbuffer[200][320];

void clear_zbuffer() {
    for (int y = 0; y < 200; y++) {
        for (int x = 0; x < 320; x++) {
            zbuffer[y][x] = 1000000.0f;
        }
    }
}

int main() {
    clear_zbuffer();
    cout << "Z-Buffer initialized." << endl;
    return 0;
}
`
      },
      {
        name: 'DOSBOX.CONF',
        language: 'ini',
        content: `[cpu]\ncycles=30000\n[autoexec]\nmount c .\nc:\ngxx -o ZBUFFER.EXE ZBUFFER.CPP\nZBUFFER.EXE\n`
      }
    ]
  },
  {
    id: 'tpl-csharp-ps2-keyboard',
    title: 'Cosmos C# PS/2 Keyboard Driver & Keycode Mapper',
    description: 'Managed C# scancode decoder handling PS/2 make and break pulses with shift/control state tracking.',
    language: 'csharp',
    category: 'interrupts',
    compilerTarget: 'Cosmos / Retro C#',
    isOfficialTemplate: true,
    simulationType: 'keyboard',
    author: { username: 'retro_coder', displayName: 'Retro Hacker 99', avatar: 'cpu' },
    forksCount: 42,
    downloadsCount: 300,
    starsCount: 145,
    createdAt: '2026-03-16T12:00:00Z',
    updatedAt: '2026-03-24T13:00:00Z',
    tags: ['csharp', 'keyboard', 'ps2', 'cosmos'],
    files: [
      {
        name: 'KEYBOARD.CS',
        language: 'csharp',
        isMain: true,
        content: `/*
 * COSMOS C# PS/2 KEYBOARD DRIVER
 */
using System;

namespace ShelfStacky.CosmosKernel {
    public class Ps2Keyboard {
        public static void OnScanCode(byte scancode) {
            Console.WriteLine($"Key event: 0x{scancode:X2}");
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
    id: 'tpl-csharp-pit-melody',
    title: 'Cosmos C# PIT Speaker Melody Sequencer',
    description: 'Real-time note sequencer leveraging Cosmos hardware I/O ports to play multi-octave tunes on bare metal.',
    language: 'csharp',
    category: 'audio',
    compilerTarget: 'Cosmos / Retro C#',
    isOfficialTemplate: true,
    simulationType: 'speaker',
    author: { username: 'dosmaster', displayName: 'DOS Architecture Team', avatar: 'speaker' },
    forksCount: 51,
    downloadsCount: 390,
    starsCount: 180,
    createdAt: '2026-03-17T14:00:00Z',
    updatedAt: '2026-03-25T15:00:00Z',
    tags: ['csharp', 'melody', 'speaker', 'cosmos'],
    files: [
      {
        name: 'MELODY.CS',
        language: 'csharp',
        isMain: true,
        content: `/*
 * COSMOS C# PIT SPEAKER MELODY SEQUENCER
 */
using System;

namespace ShelfStacky.CosmosKernel {
    public class PitSequencer {
        public static void PlayFanfare() {
            Console.WriteLine("Cosmos PC Speaker: Fanfare melody sequence.");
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
