export type ThemeName = 'midnight' | 'sunset' | 'forest' | 'ocean' | 'minimal';

export interface Theme {
  name: ThemeName;
  label: string;
  colors: {
    background: string;
    backgroundGradient: string;
    surface: string;
    surfaceHover: string;
    primary: string;
    primaryGlow: string;
    secondary: string;
    text: string;
    textMuted: string;
    accent: string;
    border: string;
  };
}

export const themes: Record<ThemeName, Theme> = {
  midnight: {
    name: 'midnight',
    label: 'Midnight',
    colors: {
      background: '#0a0a0f',
      backgroundGradient: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #0a0a0f 100%)',
      surface: 'rgba(20, 20, 35, 0.8)',
      surfaceHover: 'rgba(30, 30, 50, 0.9)',
      primary: '#00d4ff',
      primaryGlow: '0 0 30px rgba(0, 212, 255, 0.5)',
      secondary: '#7c3aed',
      text: '#f0f0f5',
      textMuted: '#8888a0',
      accent: '#00d4ff',
      border: 'rgba(0, 212, 255, 0.2)',
    },
  },
  sunset: {
    name: 'sunset',
    label: 'Sunset',
    colors: {
      background: '#1a0a0a',
      backgroundGradient: 'linear-gradient(135deg, #1a0a0a 0%, #2d1810 30%, #1a0a0a 100%)',
      surface: 'rgba(45, 20, 20, 0.8)',
      surfaceHover: 'rgba(60, 30, 30, 0.9)',
      primary: '#ff6b35',
      primaryGlow: '0 0 30px rgba(255, 107, 53, 0.5)',
      secondary: '#f72585',
      text: '#fff5f0',
      textMuted: '#b08080',
      accent: '#ffd166',
      border: 'rgba(255, 107, 53, 0.2)',
    },
  },
  forest: {
    name: 'forest',
    label: 'Forest',
    colors: {
      background: '#050a05',
      backgroundGradient: 'linear-gradient(135deg, #050a05 0%, #0d1f0d 50%, #050a05 100%)',
      surface: 'rgba(15, 35, 15, 0.8)',
      surfaceHover: 'rgba(25, 50, 25, 0.9)',
      primary: '#00ff88',
      primaryGlow: '0 0 30px rgba(0, 255, 136, 0.5)',
      secondary: '#22c55e',
      text: '#e8f5e0',
      textMuted: '#70a070',
      accent: '#a3e635',
      border: 'rgba(0, 255, 136, 0.2)',
    },
  },
  ocean: {
    name: 'ocean',
    label: 'Ocean',
    colors: {
      background: '#050810',
      backgroundGradient: 'linear-gradient(135deg, #050810 0%, #0c1929 50%, #050810 100%)',
      surface: 'rgba(10, 25, 45, 0.8)',
      surfaceHover: 'rgba(15, 35, 60, 0.9)',
      primary: '#38bdf8',
      primaryGlow: '0 0 30px rgba(56, 189, 248, 0.5)',
      secondary: '#0ea5e9',
      text: '#e0f2fe',
      textMuted: '#6090b0',
      accent: '#22d3ee',
      border: 'rgba(56, 189, 248, 0.2)',
    },
  },
  minimal: {
    name: 'minimal',
    label: 'Light',
    colors: {
      background: '#fafafa',
      backgroundGradient: 'linear-gradient(135deg, #fafafa 0%, #f0f0f5 50%, #fafafa 100%)',
      surface: 'rgba(255, 255, 255, 0.9)',
      surfaceHover: 'rgba(245, 245, 250, 1)',
      primary: '#3b82f6',
      primaryGlow: '0 0 20px rgba(59, 130, 246, 0.3)',
      secondary: '#6366f1',
      text: '#1a1a2e',
      textMuted: '#6b7280',
      accent: '#8b5cf6',
      border: 'rgba(0, 0, 0, 0.1)',
    },
  },
};

export const themeOrder: ThemeName[] = ['midnight', 'sunset', 'forest', 'ocean', 'minimal'];

export function getNextTheme(current: ThemeName): ThemeName {
  const currentIndex = themeOrder.indexOf(current);
  const nextIndex = (currentIndex + 1) % themeOrder.length;
  return themeOrder[nextIndex];
}
