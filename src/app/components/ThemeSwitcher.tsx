'use client';

import { themes, ThemeName, themeOrder } from '@/lib/themes';

interface ThemeSwitcherProps {
  currentTheme: ThemeName;
  onCycleTheme: () => void;
}

export default function ThemeSwitcher({ currentTheme, onCycleTheme }: ThemeSwitcherProps) {
  const theme = themes[currentTheme];
  
  return (
    <button
      onClick={onCycleTheme}
      className="group relative flex items-center gap-2 px-4 py-2 rounded-full 
                 transition-all duration-300 hover:scale-105 active:scale-95"
      style={{
        background: theme.colors.surface,
        border: `1px solid ${theme.colors.border}`,
      }}
      title={`Current: ${theme.label}. Click to change theme.`}
    >
      {/* Theme indicator dots */}
      <div className="flex gap-1">
        {themeOrder.map((t) => (
          <span
            key={t}
            className="w-2 h-2 rounded-full transition-all duration-300"
            style={{
              background: t === currentTheme ? theme.colors.primary : theme.colors.textMuted,
              boxShadow: t === currentTheme ? theme.colors.primaryGlow : 'none',
              transform: t === currentTheme ? 'scale(1.2)' : 'scale(1)',
            }}
          />
        ))}
      </div>
      
      {/* Theme name */}
      <span 
        className="text-sm font-medium transition-colors duration-300"
        style={{ color: theme.colors.text }}
      >
        {theme.label}
      </span>
      
      {/* Glow effect on hover */}
      <div 
        className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10"
        style={{
          boxShadow: theme.colors.primaryGlow,
        }}
      />
    </button>
  );
}
