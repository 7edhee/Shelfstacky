import React from 'react';
import { Language } from '../../types';

interface LanguageIconProps {
  language: Language | string;
  className?: string;
}

export const LanguageIcon: React.FC<LanguageIconProps> = ({ language, className = 'w-4 h-4' }) => {
  const lang = language.toLowerCase();

  if (lang === 'csharp' || lang === 'cs') {
    return (
      <svg 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2.2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
        aria-label="C# Language"
      >
        {/* Stylized C */}
        <path d="M9.5 7.5A5.5 5.5 0 1 0 9.5 16.5" />
        {/* Hash symbol # */}
        <path d="M15 9v6" />
        <path d="M18.5 9v6" />
        <path d="M13.5 11h6.5" />
        <path d="M13.5 14h6.5" />
      </svg>
    );
  }

  if (lang === 'cpp' || lang === 'c++') {
    return (
      <svg 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2.2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
        aria-label="C++ Language"
      >
        {/* Stylized C */}
        <path d="M8.5 7A5.5 5.5 0 1 0 8.5 17" />
        {/* First Plus + */}
        <path d="M12.5 12h3" />
        <path d="M14 10.5v3" />
        {/* Second Plus + */}
        <path d="M17.5 12h3" />
        <path d="M19 10.5v3" />
      </svg>
    );
  }

  // Default C Language Icon
  return (
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.4" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      aria-label="C Language"
    >
      {/* Bold retro C glyph */}
      <path d="M15 6.5A6.5 6.5 0 1 0 15 17.5" />
      <circle cx="15" cy="6.5" r="0.75" fill="currentColor" />
      <circle cx="15" cy="17.5" r="0.75" fill="currentColor" />
    </svg>
  );
};
