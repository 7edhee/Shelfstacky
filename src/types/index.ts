export type Language = 'c' | 'cpp' | 'csharp';

export type Category = 
  | 'graphics' 
  | 'games' 
  | 'audio' 
  | 'demoscene' 
  | 'interrupts' 
  | 'textmode' 
  | 'math';

export type CompilerTarget = 
  | 'Turbo C++ 3.0' 
  | 'DJGPP (GCC 32-bit)' 
  | 'Open Watcom 11.0' 
  | 'Borland C++ 3.1' 
  | 'Cosmos / Retro C#';

export interface SnippetFile {
  name: string;
  language: Language | 'makefile' | 'ini' | 'bat' | 'text';
  content: string;
  isMain?: boolean;
}

export interface Snippet {
  id: string;
  title: string;
  description: string;
  language: Language;
  category: Category;
  compilerTarget: CompilerTarget;
  author: {
    username: string;
    displayName: string;
    avatar: string;
  };
  files: SnippetFile[];
  tags: string[];
  forksCount: number;
  forkedFrom?: {
    id: string;
    title: string;
    author: string;
  };
  downloadsCount: number;
  starsCount: number;
  createdAt: string;
  updatedAt: string;
  isOfficialTemplate?: boolean;
  simulationType?: 'cube' | 'fire' | 'plasma' | 'raycaster' | 'speaker' | 'starfield' | 'textgui' | 'life' | 'mode13h' | 'keyboard';
}

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  createdAt: string;
  collections: string[]; // collection IDs
}

export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string;
  icon: string;
  snippetIds: string[];
  createdAt: string;
}

export interface DosboxSettings {
  cycles: string; // 'max', '3000', '10000', 'auto'
  cpuCore: string; // 'normal', 'simple', 'dynamic'
  cputype: string; // 'auto', '386', '486', 'pentium'
  memsize: number; // 16, 32, 64 MB
  scaler: string; // 'normal2x', 'hq2x', 'scan2x', 'advmame2x'
  sbtype: string; // 'sb16', 'sbpro2', 'sb2', 'none'
  oplmode: string; // 'auto', 'opl2', 'opl3'
  fullscreen: boolean;
  autoexec: string[];
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  connected: boolean;
  tableName: string;
}
