// Telebirr-inspired premium fintech color palette
// Original design - no copyrighted assets copied

export const Colors = {
  // Primary - Telebirr green inspired
  primary: '#00A651',
  primaryLight: '#00C45E',
  primaryDark: '#008C42',
  primaryGradient: ['#00A651', '#008C42'] as [string, string],

  // Brand colors for splash screen
  navy: '#0B2C63',
  gold: '#F4B400',

  // Secondary greens
  secondary: '#E8F5E9',
  secondaryLight: '#F1F8E9',
  secondaryDark: '#C8E6C9',

  // Backgrounds
  background: '#FFFFFF',
  backgroundSecondary: '#F8FAFB',
  backgroundTertiary: '#F0F4F8',

  // Cards
  cardBackground: '#FFFFFF',
  cardBorder: '#E8EDF2',

  // Text
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',

  // Status colors
  success: '#00A651',
  successLight: '#D4EDDA',
  warning: '#FF9500',
  warningLight: '#FFF3CD',
  danger: '#DC3545',
  dangerLight: '#F8D7DA',
  info: '#0DCAF0',
  infoLight: '#D1F2EB',

  // UI elements
  inputBackground: '#F9FAFB',
  inputBorder: '#E5E7EB',
  inputFocusBorder: '#00A651',
  divider: '#E8EDF2',
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Tab bar
  tabActive: '#00A651',
  tabInactive: '#9CA3AF',
  tabBackground: '#FFFFFF',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#00A651',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

export const Typography = {
  fontFamily: undefined as string | undefined,
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 30,
    xxxl: 36,
    huge: 44,
  },
  weights: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
} as const;