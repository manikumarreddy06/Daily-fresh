// ============================================================
// FreshCart — Design System: Colors, Typography, Spacing
// ============================================================

export const Colors = {
  primary: '#2E7D32',       // Fresh green
  primaryLight: '#4CAF50',
  primaryDark: '#1B5E20',
  primarySurface: '#E8F5E9',

  accent: '#FF6F00',        // Warm orange for CTAs
  accentLight: '#FFA000',
  accentSurface: '#FFF3E0',

  success: '#388E3C',
  successSurface: '#E8F5E9',
  warning: '#F57C00',
  warningSurface: '#FFF3E0',
  error: '#C62828',
  errorSurface: '#FFEBEE',
  info: '#0288D1',
  infoSurface: '#E1F5FE',

  // Neutrals
  white: '#FFFFFF',
  background: '#F7F9F7',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F1',
  border: '#E0E7E0',
  borderStrong: '#BDBDBD',

  textPrimary: '#1A2E1A',
  textSecondary: '#4E6B4E',
  textTertiary: '#7A937A',
  textDisabled: '#BDBDBD',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#FFFFFF',

  // Category chip colours
  chipBg: '#E8F5E9',
  chipText: '#2E7D32',
  chipActiveBg: '#2E7D32',
  chipActiveText: '#FFFFFF',

  // Campaign progress
  progressTrack: '#E0E7E0',
  progressFill: '#4CAF50',
  progressFillReached: '#FF6F00',
};

export const Typography = {
  fontSizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 30,
    xxxl: 36,
  },
  fontWeights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  lineHeights: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  section: 64,
};

export const Radius = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
  },
};
