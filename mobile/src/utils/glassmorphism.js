/**
 * Function 7.2: Shared glassmorphism style helpers for React Native.
 *
 * Centralizes all blur/glass-look styles so components stay consistent.
 * Used by GlassmorphismCard, CustomInput, screen backgrounds.
 */

export const COLORS = {
  // Surface
  dark900: '#0f172a',
  dark800: '#1e293b',
  dark700: '#334155',

  // Brand
  primary: '#0ea5e9',
  primaryDim: 'rgba(14,165,233,0.15)',
  primaryBorder: 'rgba(14,165,233,0.3)',

  accent: '#6366f1',
  accentDim: 'rgba(99,102,241,0.15)',

  // Status
  success: '#22c55e',
  successDim: 'rgba(34,197,94,0.15)',
  warning: '#f59e0b',
  danger: '#ef4444',
  dangerDim: 'rgba(239,68,68,0.15)',

  // Text
  textPrimary: '#ffffff',
  textSecondary: 'rgba(255,255,255,0.6)',
  textMuted: 'rgba(255,255,255,0.35)',
  textDisabled: 'rgba(255,255,255,0.2)',

  // Glass
  glassBg: 'rgba(255,255,255,0.06)',
  glassBorder: 'rgba(255,255,255,0.12)',
  glassBorderFocused: 'rgba(14,165,233,0.5)',
};

/**
 * Pre-built glassmorphism style objects.
 * Usage: <View style={[glassmorphism.card, { margin: 16 }]} />
 */
export const glassmorphism = {
  card: {
    backgroundColor: COLORS.glassBg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 20,
  },

  cardSm: {
    backgroundColor: COLORS.glassBg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 14,
  },

  input: {
    backgroundColor: COLORS.glassBg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: COLORS.textPrimary,
    fontSize: 15,
  },

  inputFocused: {
    borderColor: COLORS.glassBorderFocused,
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: COLORS.glassBg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
};

/**
 * Typography helpers.
 */
export const typography = {
  title: { fontSize: 28, fontWeight: '700', color: COLORS.textPrimary, letterSpacing: -0.5 },
  h2:    { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary },
  h3:    { fontSize: 18, fontWeight: '600', color: COLORS.textPrimary },
  body:  { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22 },
  label: { fontSize: 13, fontWeight: '500', color: COLORS.textSecondary },
  small: { fontSize: 12, color: COLORS.textMuted },
  micro: { fontSize: 11, color: COLORS.textDisabled },
};

/**
 * Common spacing scale.
 */
export const spacing = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32,
};
