// Yuzora Emulator Launcher - Design Tokens
// Colors inspired by icon: Green (#5EE836) + Orange (#FF6B2B)

export type ThemeMode = 'light' | 'dark' | 'auto';

// ─── Dark Theme ───────────────────────────────────────────────────────────────
export const DarkColors = {
  // Base
  background: '#0A0A0A',
  surface: '#121212',
  surfaceElevated: '#1A1A1A',
  surfaceCard: '#161616',
  border: '#2A2A2A',
  borderAccent: '#1A3A10',

  // Brand — Green primary, Orange accent
  primary: '#5EE836',
  primaryDim: '#2A7A10',
  primaryMuted: 'rgba(94,232,54,0.15)',
  primaryGlow: 'rgba(94,232,54,0.08)',

  // Orange accent
  accent: '#FF6B2B',
  accentDim: 'rgba(255,107,43,0.15)',
  accentSecondary: '#00D4FF',
  accentSecondaryDim: 'rgba(0,212,255,0.15)',

  warning: '#FFB800',
  error: '#FF4444',
  success: '#5EE836',

  // Text
  textPrimary: '#F0F0F0',
  textSecondary: '#888888',
  textMuted: '#555555',
  textOnPrimary: '#0A0A0A',
  textOnAccent: '#FFFFFF',

  // Compatibility badges
  perfect: '#5EE836',
  great: '#00D4FF',
  good: '#FFB800',
  ingame: '#FF8C00',
  bad: '#FF4444',
  nothing: '#555555',
};

// ─── Light Theme ──────────────────────────────────────────────────────────────
export const LightColors = {
  // Base
  background: '#F2F4F5',
  surface: '#FFFFFF',
  surfaceElevated: '#EAEDF0',
  surfaceCard: '#FFFFFF',
  border: '#D8DCE0',
  borderAccent: '#C5E8B5',

  // Brand
  primary: '#3DB81A',
  primaryDim: '#2A8A10',
  primaryMuted: 'rgba(61,184,26,0.12)',
  primaryGlow: 'rgba(61,184,26,0.06)',

  // Orange accent
  accent: '#E85A1A',
  accentDim: 'rgba(232,90,26,0.10)',
  accentSecondary: '#0099CC',
  accentSecondaryDim: 'rgba(0,153,204,0.12)',

  warning: '#D4830A',
  error: '#D42222',
  success: '#3DB81A',

  // Text
  textPrimary: '#1A1A1A',
  textSecondary: '#555555',
  textMuted: '#999999',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#FFFFFF',

  // Compatibility badges
  perfect: '#3DB81A',
  great: '#0099CC',
  good: '#D4830A',
  ingame: '#CC6600',
  bad: '#D42222',
  nothing: '#999999',
};

// Default export (dark — for static imports that don't use dynamic theme yet)
export const Colors = DarkColors;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 999,
};

export const Shadow = {
  card: {
    shadowColor: '#5EE836',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  glow: {
    shadowColor: '#5EE836',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
};
