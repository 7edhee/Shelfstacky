import { User, Snippet, Collection, SupabaseConfig } from '../types';
import { OFFICIAL_TEMPLATES } from '../data/templates';

const USERS_STORAGE_KEY = 'dosbox_users_v1';
const PASSWORDS_STORAGE_KEY = 'dosbox_auth_v1'; // Simple client hash/store
const CURRENT_USER_KEY = 'dosbox_session_user_v1';
const SNIPPETS_STORAGE_KEY = 'dosbox_community_snippets_v1';
const COLLECTIONS_STORAGE_KEY = 'dosbox_collections_v1';
const SUPABASE_CONFIG_KEY = 'dosbox_supabase_config_v1';

// Seed demo users
const INITIAL_USERS: User[] = [
  {
    id: 'user-dosmaster',
    username: 'dosmaster',
    displayName: 'DOS Architecture Team',
    avatar: 'disk',
    bio: 'Archiving classic x86 real-mode and protected-mode C/C++ graphics routines.',
    createdAt: '2026-01-01T00:00:00Z',
    collections: ['col-classic-mode13h']
  },
  {
    id: 'user-retrodev',
    username: 'retro_coder',
    displayName: 'Retro Hacker 99',
    avatar: 'gamepad',
    bio: 'Writing Turbo C, DJGPP and demoscene effects for retro hardware.',
    createdAt: '2026-01-10T00:00:00Z',
    collections: ['col-demoscene-favorites']
  }
];

const INITIAL_COLLECTIONS: Collection[] = [
  {
    id: 'col-classic-mode13h',
    userId: 'user-dosmaster',
    name: 'VGA Mode 13h Essentials',
    description: 'Foundational graphics memory techniques, double buffering, and palette cycling.',
    icon: 'palette',
    snippetIds: ['tpl-mode13h-starter', 'tpl-plasma-demoscene', 'tpl-starfield-warp'],
    createdAt: '2026-01-15T00:00:00Z'
  },
  {
    id: 'col-demoscene-favorites',
    userId: 'user-retrodev',
    name: 'Demoscene Legends',
    description: 'Classic 90s party effects: 3D wireframe, fire, and raycasters.',
    icon: 'zap',
    snippetIds: ['tpl-3d-cube-c', 'tpl-fire-demoscene', 'tpl-wolfenstein-raycaster'],
    createdAt: '2026-01-20T00:00:00Z'
  }
];

// Helper to hash password simply
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return 'dbx_h_' + Math.abs(hash).toString(36) + '_' + str.length;
}

export class StorageService {
  // --- USERS & AUTHENTICATION (NO EMAIL REQUIRED) ---
  static getUsers(): User[] {
    try {
      const stored = localStorage.getItem(USERS_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
        return INITIAL_USERS;
      }
      return JSON.parse(stored);
    } catch {
      return INITIAL_USERS;
    }
  }

  static getAuthMap(): Record<string, string> {
    try {
      const stored = localStorage.getItem(PASSWORDS_STORAGE_KEY);
      if (!stored) {
        const initialMap: Record<string, string> = {
          'dosmaster': simpleHash('retro123'),
          'retro_coder': simpleHash('turbo123')
        };
        localStorage.setItem(PASSWORDS_STORAGE_KEY, JSON.stringify(initialMap));
        return initialMap;
      }
      return JSON.parse(stored);
    } catch {
      return {};
    }
  }

  static getCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem(CURRENT_USER_KEY);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }

  static register(username: string, password: string, displayName?: string, avatar: string = 'disk'): { success: boolean; user?: User; error?: string } {
    const cleanUsername = username.trim().toLowerCase();
    if (!cleanUsername || cleanUsername.length < 3) {
      return { success: false, error: 'Username must be at least 3 characters.' };
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(cleanUsername)) {
      return { success: false, error: 'Username can only contain letters, numbers, underscores and hyphens.' };
    }
    if (!password || password.length < 4) {
      return { success: false, error: 'Password must be at least 4 characters long.' };
    }

    const users = this.getUsers();
    const existing = users.find(u => u.username.toLowerCase() === cleanUsername);
    if (existing) {
      return { success: false, error: 'Username already taken. Please choose another or sign in.' };
    }

    const newUser: User = {
      id: 'usr_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      username: cleanUsername,
      displayName: displayName?.trim() || cleanUsername,
      avatar: avatar || 'disk',
      bio: 'DOS enthusiast and retro code craftsman.',
      createdAt: new Date().toISOString(),
      collections: []
    };

    // Save user
    users.push(newUser);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

    // Save auth hash
    const authMap = this.getAuthMap();
    authMap[cleanUsername] = simpleHash(password);
    localStorage.setItem(PASSWORDS_STORAGE_KEY, JSON.stringify(authMap));

    // Auto-create default collection for user
    const defaultCollection: Collection = {
      id: 'col_' + Date.now(),
      userId: newUser.id,
      name: 'Quick Access',
      description: 'My starred snippets and frequently retrieved DOS templates.',
      icon: 'star',
      snippetIds: ['tpl-mode13h-starter', 'tpl-3d-cube-c'],
      createdAt: new Date().toISOString()
    };
    this.saveCollection(defaultCollection);
    newUser.collections.push(defaultCollection.id);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));

    // Set active session
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));

    return { success: true, user: newUser };
  }

  static login(username: string, password: string): { success: boolean; user?: User; error?: string } {
    const cleanUsername = username.trim().toLowerCase();
    const authMap = this.getAuthMap();
    const expectedHash = authMap[cleanUsername];

    if (!expectedHash) {
      return { success: false, error: 'User not found. Check username or create a new account.' };
    }

    if (simpleHash(password) !== expectedHash) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }

    const users = this.getUsers();
    const user = users.find(u => u.username.toLowerCase() === cleanUsername);
    if (!user) {
      return { success: false, error: 'User record missing.' };
    }

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    return { success: true, user };
  }

  static logout(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  static updateUserProfile(user: User): void {
    const users = this.getUsers().map(u => u.id === user.id ? user : u);
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  }

  // --- SNIPPETS & TEMPLATES ---
  static getAllSnippets(): Snippet[] {
    try {
      const stored = localStorage.getItem(SNIPPETS_STORAGE_KEY);
      let userSnippets: Snippet[] = [];
      if (stored) {
        userSnippets = JSON.parse(stored);
      }
      return [...OFFICIAL_TEMPLATES, ...userSnippets];
    } catch {
      return OFFICIAL_TEMPLATES;
    }
  }

  static getSnippetById(id: string): Snippet | undefined {
    const all = this.getAllSnippets();
    return all.find(s => s.id === id);
  }

  static saveCustomSnippet(snippet: Snippet): void {
    const stored = localStorage.getItem(SNIPPETS_STORAGE_KEY);
    let userSnippets: Snippet[] = stored ? JSON.parse(stored) : [];
    const index = userSnippets.findIndex(s => s.id === snippet.id);
    if (index >= 0) {
      userSnippets[index] = snippet;
    } else {
      userSnippets.unshift(snippet);
    }
    localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(userSnippets));
  }

  static forkSnippet(originalId: string, currentUser: User): Snippet | null {
    const original = this.getSnippetById(originalId);
    if (!original) return null;

    // Increment fork count on original
    original.forksCount = (original.forksCount || 0) + 1;
    this.updateSnippetStats(original);

    const forked: Snippet = {
      id: 'snip_fork_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      title: `${original.title} (Fork)`,
      description: `Forked from @${original.author.username}. ${original.description}`,
      language: original.language,
      category: original.category,
      compilerTarget: original.compilerTarget,
      simulationType: original.simulationType,
      author: {
        username: currentUser.username,
        displayName: currentUser.displayName,
        avatar: currentUser.avatar
      },
      files: JSON.parse(JSON.stringify(original.files)),
      tags: [...original.tags, 'fork'],
      forksCount: 0,
      downloadsCount: 0,
      starsCount: 1,
      forkedFrom: {
        id: original.id,
        title: original.title,
        author: original.author.username
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isOfficialTemplate: false
    };

    this.saveCustomSnippet(forked);
    return forked;
  }

  static incrementDownloadCount(id: string): void {
    const snippet = this.getSnippetById(id);
    if (snippet) {
      snippet.downloadsCount = (snippet.downloadsCount || 0) + 1;
      this.updateSnippetStats(snippet);
    }
  }

  static toggleStar(id: string): number {
    const snippet = this.getSnippetById(id);
    if (snippet) {
      snippet.starsCount = (snippet.starsCount || 0) + 1;
      this.updateSnippetStats(snippet);
      return snippet.starsCount;
    }
    return 0;
  }

  private static updateSnippetStats(snippet: Snippet): void {
    const stored = localStorage.getItem(SNIPPETS_STORAGE_KEY);
    let userSnippets: Snippet[] = stored ? JSON.parse(stored) : [];
    const index = userSnippets.findIndex(s => s.id === snippet.id);
    if (index >= 0) {
      userSnippets[index] = snippet;
      localStorage.setItem(SNIPPETS_STORAGE_KEY, JSON.stringify(userSnippets));
    }
  }

  // --- PERSONAL SCRIPT COLLECTIONS ---
  static getCollections(userId?: string): Collection[] {
    try {
      const stored = localStorage.getItem(COLLECTIONS_STORAGE_KEY);
      let list: Collection[] = stored ? JSON.parse(stored) : INITIAL_COLLECTIONS;
      if (userId) {
        list = list.filter(c => c.userId === userId);
      }
      return list;
    } catch {
      return INITIAL_COLLECTIONS;
    }
  }

  static saveCollection(collection: Collection): void {
    const list = this.getCollections();
    const index = list.findIndex(c => c.id === collection.id);
    if (index >= 0) {
      list[index] = collection;
    } else {
      list.push(collection);
    }
    localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(list));
  }

  static deleteCollection(id: string): void {
    const list = this.getCollections().filter(c => c.id !== id);
    localStorage.setItem(COLLECTIONS_STORAGE_KEY, JSON.stringify(list));
  }

  static toggleSnippetInCollection(collectionId: string, snippetId: string): boolean {
    const list = this.getCollections();
    const col = list.find(c => c.id === collectionId);
    if (!col) return false;

    const idx = col.snippetIds.indexOf(snippetId);
    if (idx >= 0) {
      col.snippetIds.splice(idx, 1);
    } else {
      col.snippetIds.push(snippetId);
    }
    this.saveCollection(col);
    return idx < 0; // true if added
  }

  // --- SUPABASE INTEGRATION CONFIG & SYNC ---
  static getSupabaseConfig(): SupabaseConfig {
    try {
      const stored = localStorage.getItem(SUPABASE_CONFIG_KEY);
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return {
      url: '',
      anonKey: '',
      connected: false,
      tableName: 'dosbox_snippets'
    };
  }

  static saveSupabaseConfig(config: SupabaseConfig): void {
    localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(config));
  }
}
