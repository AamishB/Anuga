import { MD3LightTheme } from 'react-native-paper';

// Indian artisan-inspired color palette
export const AnugaColors = {
  // Primary colors inspired by Indian traditional crafts
  saffron: '#FF9933',          // Saffron orange - warmth and prosperity
  deepSaffron: '#E6841A',      // Deeper saffron
  terracotta: '#CD853F',       // Terracotta clay
  deepTerracotta: '#A0522D',   // Deeper terracotta
  
  // Secondary colors from traditional Indian textiles
  indigo: '#4B0082',           // Deep indigo
  lightIndigo: '#6A5ACD',      // Lighter indigo
  crimson: '#DC143C',          // Traditional red
  deepCrimson: '#B91C3C',      // Deeper red
  
  // Accent colors from natural materials
  gold: '#FFD700',             // Gold accents
  brass: '#B5651D',            // Brass tones
  silver: '#C0C0C0',           // Silver accents
  copper: '#B87333',           // Copper tones
  
  // Neutral colors inspired by natural materials
  sandalwood: '#F4E4BC',       // Light sandalwood
  bamboo: '#E6D690',           // Bamboo color
  linen: '#FAF0E6',            // Natural linen
  stone: '#808080',            // Stone grey
  charcoal: '#36454F',         // Charcoal
  
  // Background colors
  cream: '#FFFDD0',            // Warm cream background
  offWhite: '#FFF8F0',         // Off-white with warm tint
  lightSand: '#F5F5DC',        // Light sand
  
  // Status colors
  success: '#28A745',          // Green for success
  warning: '#FFC107',          // Amber for warnings
  error: '#DC3545',            // Red for errors
  info: '#17A2B8',             // Blue for info
  
  // Text colors
  primaryText: '#2C3E50',      // Dark grey for primary text
  secondaryText: '#7F8C8D',    // Medium grey for secondary text
  mutedText: '#BDC3C7',        // Light grey for muted text
  whiteText: '#FFFFFF',        // White text for dark backgrounds
};

// Typography inspired by traditional Indian scripts
export const AnugaTypography = {
  // Font sizes
  sizes: {
    xs: 10,
    sm: 12,
    base: 14,
    lg: 16,
    xl: 18,
    '2xl': 20,
    '3xl': 24,
    '4xl': 28,
    '5xl': 32,
    '6xl': 36,
  },
  
  // Font weights
  weights: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  // Line heights
  lineHeights: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// Spacing system following traditional proportions
export const AnugaSpacing = {
  xs: 4,
  sm: 8,
  base: 16,
  lg: 24,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
  '4xl': 64,
};

// Border radius inspired by traditional crafts
export const AnugaBorderRadius = {
  none: 0,
  sm: 4,
  base: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
};

// Shadows for depth (subtle and warm)
export const AnugaShadows = {
  none: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowColor: AnugaColors.charcoal,
    elevation: 2,
  },
  base: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowColor: AnugaColors.charcoal,
    elevation: 4,
  },
  lg: {
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowColor: AnugaColors.charcoal,
    elevation: 8,
  },
  xl: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowColor: AnugaColors.charcoal,
    elevation: 12,
  },
};

// Custom Paper theme for Anuga
export const AnugaTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: AnugaColors.saffron,
    primaryContainer: AnugaColors.sandalwood,
    secondary: AnugaColors.indigo,
    secondaryContainer: AnugaColors.lightIndigo,
    tertiary: AnugaColors.terracotta,
    tertiaryContainer: AnugaColors.bamboo,
    surface: AnugaColors.offWhite,
    surfaceVariant: AnugaColors.linen,
    background: AnugaColors.cream,
    error: AnugaColors.error,
    errorContainer: '#FFEBEE',
    onPrimary: AnugaColors.whiteText,
    onSecondary: AnugaColors.whiteText,
    onTertiary: AnugaColors.whiteText,
    onSurface: AnugaColors.primaryText,
    onSurfaceVariant: AnugaColors.secondaryText,
    onBackground: AnugaColors.primaryText,
    outline: AnugaColors.stone,
    outlineVariant: AnugaColors.mutedText,
    // Custom colors for specific use cases
    success: AnugaColors.success,
    warning: AnugaColors.warning,
    info: AnugaColors.info,
  },
  // Custom properties for our theme
  anuga: {
    colors: AnugaColors,
    typography: AnugaTypography,
    spacing: AnugaSpacing,
    borderRadius: AnugaBorderRadius,
    shadows: AnugaShadows,
  },
};

// Common component styles
export const AnugaCommonStyles = {
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: AnugaBorderRadius.lg,
    padding: AnugaSpacing.base + 4, // Extra padding for text
    marginBottom: AnugaSpacing.lg,
    minHeight: 60, // Minimum height for text content
    ...AnugaShadows.base,
  },
  
  button: {
    borderRadius: AnugaBorderRadius.base,
    paddingVertical: AnugaSpacing.sm + 2,
    paddingHorizontal: AnugaSpacing.lg,
  },
  
  input: {
    borderRadius: AnugaBorderRadius.base,
    backgroundColor: AnugaColors.linen,
    borderColor: AnugaColors.stone,
    borderWidth: 1,
  },
  
  headerCard: {
    backgroundColor: AnugaColors.saffron,
    borderRadius: AnugaBorderRadius.xl,
    padding: AnugaSpacing.lg,
    marginBottom: AnugaSpacing.base,
    ...AnugaShadows.lg,
  },
  
  actionButton: {
    backgroundColor: AnugaColors.indigo,
    borderRadius: AnugaBorderRadius.base,
    paddingVertical: AnugaSpacing.sm + 4,
    paddingHorizontal: AnugaSpacing.base,
    ...AnugaShadows.sm,
  },
  
  container: {
    flex: 1,
    backgroundColor: AnugaColors.cream,
    padding: AnugaSpacing.base,
  },
  
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: AnugaSpacing.base,
    paddingBottom: AnugaSpacing.xl,
  },
  
  // Traditional Indian border patterns (using CSS-like approach)
  decorativeBorder: {
    borderWidth: 2,
    borderColor: AnugaColors.gold,
    borderStyle: 'solid',
  },
  
  // Gradient definitions for traditional look
  gradients: {
    saffronGradient: [AnugaColors.saffron, AnugaColors.deepSaffron],
    indigoGradient: [AnugaColors.indigo, AnugaColors.lightIndigo],
    terracottaGradient: [AnugaColors.terracotta, AnugaColors.deepTerracotta],
    warmGradient: [AnugaColors.cream, AnugaColors.sandalwood],
    goldGradient: [AnugaColors.gold, AnugaColors.brass],
  },
};

// Animation configurations for smooth transitions
export const AnugaAnimations = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  
  easing: {
    easeInOut: 'ease-in-out',
    easeIn: 'ease-in',
    easeOut: 'ease-out',
    linear: 'linear',
  },
};

// Screen specific configurations
export const ScreenConfigs = {
  auth: {
    background: AnugaCommonStyles.gradients.warmGradient,
    cardBackground: AnugaColors.offWhite,
    primaryColor: AnugaColors.saffron,
  },
  
  home: {
    background: AnugaColors.cream,
    cardBackground: AnugaColors.offWhite,
    accentColor: AnugaColors.indigo,
  },
  
  businessGuru: {
    background: AnugaColors.cream,
    headerBackground: AnugaCommonStyles.gradients.saffronGradient,
    cardBackground: AnugaColors.offWhite,
  },
  
  voiceAssistant: {
    background: AnugaCommonStyles.gradients.indigoGradient,
    buttonColor: AnugaColors.saffron,
  },
  
  digitalDukaan: {
    background: AnugaColors.cream,
    accentColor: AnugaColors.terracotta,
  },
  
  settings: {
    background: AnugaColors.cream,
    sectionBackground: AnugaColors.offWhite,
  },
};

// Hindi/Devanagari text styling
export const DevanagariStyles = {
  fontSize: AnugaTypography.sizes.base,
  lineHeight: AnugaTypography.sizes.base * 1.8, // Much more space for Devanagari
  color: AnugaColors.primaryText,
  textAlign: 'left' as const,
  includeFontPadding: false,
  textAlignVertical: 'center' as const,
  paddingVertical: 4, // Extra padding for proper rendering
};

// Common text fix for Hindi/Devanagari rendering issues
export const TextFix = {
  includeFontPadding: false,
  textAlignVertical: 'center' as const,
  paddingVertical: 2,
};

// Export default theme
export default AnugaTheme;