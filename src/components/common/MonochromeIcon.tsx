import React from 'react';
import {
  HardDrive,
  Gamepad2,
  Castle,
  Flame,
  Volume2,
  Waves,
  Sparkles,
  Zap,
  Bot,
  Cpu,
  Monitor,
  Wand2,
  Folder,
  Star,
  Palette,
  Box,
  Eye,
  Rocket,
  Wrench,
  Dna,
  Bookmark,
  Shield,
  ShieldCheck,
  User as UserIcon,
  Terminal,
  FileCode,
  Layers,
  Archive,
  Globe,
  Radio,
  Sliders,
  Check,
  Lock,
  LucideProps
} from 'lucide-react';

export type IconIdentifier =
  | 'disk'
  | 'gamepad'
  | 'castle'
  | 'flame'
  | 'speaker'
  | 'plasma'
  | 'sparkles'
  | 'zap'
  | 'bot'
  | 'cpu'
  | 'monitor'
  | 'wand'
  | 'folder'
  | 'star'
  | 'palette'
  | 'box'
  | 'eye'
  | 'rocket'
  | 'wrench'
  | 'dna'
  | 'bookmark'
  | 'shield'
  | 'shield-check'
  | 'user'
  | 'terminal'
  | 'code'
  | 'layers'
  | 'archive'
  | 'globe'
  | 'radio'
  | 'sliders'
  | 'check'
  | 'lock'
  | string;

interface MonochromeIconProps extends LucideProps {
  name: IconIdentifier;
  className?: string;
}

// Map names and any legacy stored emoji strings to clean, crisp monochrome SVGs
export const MonochromeIcon: React.FC<MonochromeIconProps> = ({
  name,
  className = 'w-4 h-4',
  ...rest
}) => {
  const normalized = (name || '').trim().toLowerCase();

  switch (normalized) {
    // Disk / Storage
    case 'disk':
    case 'floppy':
    case 'harddrive':
    case '💾':
      return <HardDrive className={className} {...rest} />;

    // Gamepad
    case 'gamepad':
    case 'controller':
    case 'games':
    case '🕹️':
    case '🎮':
      return <Gamepad2 className={className} {...rest} />;

    // Castle / Walls / Wolfenstein
    case 'castle':
    case 'fortress':
    case '🏰':
      return <Castle className={className} {...rest} />;

    // Flame / Fire demoscene
    case 'flame':
    case 'fire':
    case '🔥':
      return <Flame className={className} {...rest} />;

    // Audio / Speaker
    case 'speaker':
    case 'audio':
    case 'sound':
    case 'volume':
    case 'pit':
    case '🔊':
      return <Volume2 className={className} {...rest} />;

    // Plasma / Waves
    case 'plasma':
    case 'wave':
    case 'waves':
    case 'vortex':
    case '🌀':
      return <Waves className={className} {...rest} />;

    // Sparkles
    case 'sparkles':
    case 'sparkle':
    case 'magic':
    case '✨':
      return <Sparkles className={className} {...rest} />;

    // Zap / Electricity
    case 'zap':
    case 'lightning':
    case 'fast':
    case 'csharp':
    case '⚡':
      return <Zap className={className} {...rest} />;

    // Bot
    case 'bot':
    case 'robot':
    case 'ai':
    case '🤖':
      return <Bot className={className} {...rest} />;

    // CPU / Microchip / Invader
    case 'cpu':
    case 'chip':
    case 'x86':
    case '👾':
      return <Cpu className={className} {...rest} />;

    // Monitor / Terminal screen
    case 'monitor':
    case 'pc':
    case 'screen':
    case 'computer':
    case '💻':
    case '📟':
      return <Monitor className={className} {...rest} />;

    // Wand / Wizard
    case 'wand':
    case 'wizard':
    case 'magic-wand':
    case '🧙':
      return <Wand2 className={className} {...rest} />;

    // Folder
    case 'folder':
    case 'collection':
    case 'dir':
    case '📁':
    case '📂':
      return <Folder className={className} {...rest} />;

    // Star
    case 'star':
    case 'fav':
    case 'favorite':
    case '⭐':
    case '★':
      return <Star className={className} {...rest} />;

    // Palette / VGA Graphics
    case 'palette':
    case 'vga':
    case 'colors':
    case 'mode13h':
    case '🎨':
      return <Palette className={className} {...rest} />;

    // 3D Cube / Wireframe
    case 'box':
    case 'cube':
    case '3d':
    case '📦':
      return <Box className={className} {...rest} />;

    // Eye / Raycaster
    case 'eye':
    case 'vision':
    case 'raycaster':
    case '👁️':
      return <Eye className={className} {...rest} />;

    // Rocket
    case 'rocket':
    case 'launch':
    case 'boost':
    case '🚀':
      return <Rocket className={className} {...rest} />;

    // Wrench / Tools
    case 'wrench':
    case 'tools':
    case 'config':
    case '🛠️':
    case '🔧':
      return <Wrench className={className} {...rest} />;

    // DNA / Cellular Automata / Life
    case 'dna':
    case 'life':
    case 'bio':
    case '🧬':
      return <Dna className={className} {...rest} />;

    // Bookmark
    case 'bookmark':
    case 'tag':
    case 'saved':
    case '🔖':
      return <Bookmark className={className} {...rest} />;

    // Lock / Security
    case 'lock':
    case 'secure':
    case '🔒':
      return <Lock className={className} {...rest} />;

    case 'shield':
      return <Shield className={className} {...rest} />;

    case 'shield-check':
      return <ShieldCheck className={className} {...rest} />;

    case 'user':
    case 'profile':
    case 'author':
    case '👤':
      return <UserIcon className={className} {...rest} />;

    case 'terminal':
      return <Terminal className={className} {...rest} />;

    case 'code':
      return <FileCode className={className} {...rest} />;

    case 'layers':
      return <Layers className={className} {...rest} />;

    case 'archive':
      return <Archive className={className} {...rest} />;

    case 'globe':
      return <Globe className={className} {...rest} />;

    case 'radio':
      return <Radio className={className} {...rest} />;

    case 'sliders':
      return <Sliders className={className} {...rest} />;

    case 'check':
      return <Check className={className} {...rest} />;

    default:
      return <FileCode className={className} {...rest} />;
  }
};
