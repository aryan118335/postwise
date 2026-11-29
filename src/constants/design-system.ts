
/**
 * PostWise Design System
 * Premium Light Theme
 * Central source of truth for application styling.
 */

export const colors = {
  // Brand
  primary: '#102B46',
  primaryBlue: '#1769AA',
  primaryLight: '#EAF3FB',

  // Accent
  accent: '#16856A',
  accentLight: '#E8F5F0',

  // Backgrounds
  background: '#F5F8FC',
  surface: '#FFFFFF',
  surfaceSecondary: '#F0F4F8',

  // Text
  textPrimary: '#172B3A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  textOnPrimary: '#FFFFFF',

  // Borders
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',

  // Status
  success: '#16856A',
  successLight: '#E8F5F0',
  warning: '#A66A12',
  warningLight: '#FFF5E5',
  error: '#C83E4D',
  errorLight: '#FCEDEF',

  // Utility
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const spacing = {
  none: 0,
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
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 999,
} as const;

export const typography = {
  size: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
  },

  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

export const layout = {
  screenPadding: 20,
  maxContentWidth: 480,
  buttonHeight: 52,
  inputHeight: 54,
  minimumTouchTarget: 44,
  bottomTabHeight: 64,
} as const;

export const shadows = {
  card: {
    shadowColor: '#102B46',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;

