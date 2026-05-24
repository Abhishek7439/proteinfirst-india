export const Colors = {
  primary: '#F97316',
  primaryLight: '#FB923C',
  primaryDark: '#EA580C',
  
  background: '#000000', // Pure black
  card: '#161618', // Very dark matte gray
  cardLight: '#1C1C1E',
  surface: '#1A1A1A',
  
  success: '#22C55E',
  successLight: '#4ADE80',
  error: '#EF4444',
  warning: '#F59E0B',
  
  text: '#FFFFFF', // High contrast white
  textSecondary: '#A1A1AA', // Muted gray
  textMuted: '#71717A',
  
  border: '#27272A', // Extremely subtle border
  
  white: '#FFFFFF',
  black: '#000000',
  
  vegGreen: '#22C55E',
  nonVegRed: '#EF4444',
};

export const Fonts = {
  heading: 'Nunito',
  body: 'Inter',
  sizes: {
    xs: 10,
    sm: 12,
    md: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
    '5xl': 48,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 16,
  xl: 20,
  full: 9999,
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  button: {
    shadowColor: '#F97316',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
};

export const TAGLINE = "Indians are protein deficient. You don't have to be.";
export const CREDITS = "Inspired by Figuring Out Podcast FO501 — Raj Shamani × Prashant Desai (Stanford School of Medicine)";
