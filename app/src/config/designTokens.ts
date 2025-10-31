/**
 * Design Tokens - Système de design centralisé
 * 
 * Ce fichier contient tous les tokens de design utilisés dans l'application
 * pour garantir une cohérence visuelle à 100% et faciliter la maintenance.
 * 
 * @module designTokens
 */

/**
 * Palette de couleurs pour les messages utilisateur
 */
export const userMessageColors = {
  bg: '#f3f6ff',
  bgClass: 'bg-[#f3f6ff]',
  border: 'border-blue-100',
  text: 'text-gray-900',
} as const;

/**
 * Palette de couleurs pour les messages assistant
 */
export const assistantMessageColors = {
  bg: '#ffffff',
  bgClass: 'bg-white',
  border: 'border-gray-100',
  text: 'text-gray-900',
} as const;

/**
 * Couleurs de statut pour les différents états
 */
export const statusColors = {
  success: {
    text: 'text-green-600',
    bg: 'bg-green-50',
    bgHover: 'hover:bg-green-100',
    icon: 'text-green-500',
    border: 'border-green-200',
  },
  error: {
    text: 'text-red-600',
    bg: 'bg-red-50',
    bgHover: 'hover:bg-red-100',
    icon: 'text-red-500',
    border: 'border-red-200',
  },
  warning: {
    text: 'text-yellow-600',
    bg: 'bg-yellow-50',
    bgHover: 'hover:bg-yellow-100',
    icon: 'text-yellow-500',
    border: 'border-yellow-200',
  },
  info: {
    text: 'text-blue-600',
    bg: 'bg-blue-50',
    bgHover: 'hover:bg-blue-100',
    icon: 'text-blue-500',
    border: 'border-blue-200',
  },
  running: {
    text: 'text-blue-500',
    bg: 'bg-blue-50',
    bgHover: 'hover:bg-blue-100',
    icon: 'text-blue-500',
    border: 'border-blue-200',
  },
  pending: {
    text: 'text-gray-500',
    bg: 'bg-gray-50',
    bgHover: 'hover:bg-gray-100',
    icon: 'text-gray-400',
    border: 'border-gray-200',
  },
} as const;

/**
 * Hiérarchie de couleurs pour les textes
 */
export const textColors = {
  primary: 'text-gray-900',
  secondary: 'text-gray-700',
  tertiary: 'text-gray-600',
  muted: 'text-gray-500',
  disabled: 'text-gray-400',
  placeholder: 'text-gray-400',
  inverse: 'text-white',
} as const;

/**
 * Couleurs de fond
 */
export const backgroundColors = {
  primary: 'bg-white',
  secondary: 'bg-gray-50',
  tertiary: 'bg-gray-100',
  hover: 'hover:bg-gray-50',
  active: 'bg-gray-100',
  disabled: 'bg-gray-100',
  overlay: 'bg-black/50',
} as const;

/**
 * Couleurs de bordure
 */
export const borderColors = {
  default: 'border-gray-200',
  light: 'border-gray-100',
  medium: 'border-gray-300',
  dark: 'border-gray-400',
  focus: 'border-blue-500',
  error: 'border-red-500',
} as const;

/**
 * Couleurs de la marque
 */
export const brandColors = {
  primary: 'text-blue-600',
  primaryBg: 'bg-blue-600',
  primaryHover: 'hover:bg-blue-700',
  secondary: 'text-gray-600',
  secondaryBg: 'bg-gray-600',
  accent: 'text-purple-600',
  accentBg: 'bg-purple-600',
} as const;

/**
 * Espacements standards
 */
export const spacing = {
  // Espacements entre messages
  message: 'mb-6',
  messageCompact: 'mb-4',
  
  // Espacements entre sections
  section: 'mb-4',
  sectionCompact: 'mb-3',
  
  // Espacements génériques
  xs: 'mb-1',
  sm: 'mb-2',
  md: 'mb-3',
  lg: 'mb-4',
  xl: 'mb-6',
  xxl: 'mb-8',
  
  // Gaps (pour flexbox/grid)
  gapXs: 'gap-1',
  gapSm: 'gap-2',
  gapMd: 'gap-3',
  gapLg: 'gap-4',
  gapXl: 'gap-6',
  
  // Padding
  paddingXs: 'p-1',
  paddingSm: 'p-2',
  paddingMd: 'p-3',
  paddingLg: 'p-4',
  paddingXl: 'p-6',
} as const;

/**
 * Tailles de typographie
 */
export const typography = {
  sizes: {
    xs: 'text-xs',      // 12px
    sm: 'text-sm',      // 14px
    base: 'text-[15px]', // 15px
    md: 'text-base',    // 16px
    lg: 'text-lg',      // 18px
    xl: 'text-xl',      // 20px
    '2xl': 'text-2xl',  // 24px
  },
  weights: {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold',
  },
  lineHeights: {
    tight: 'leading-tight',
    normal: 'leading-normal',
    relaxed: 'leading-relaxed',
  },
  families: {
    sans: 'font-sans',
    mono: 'font-mono',
  },
} as const;

/**
 * Animations et transitions
 */
export const animations = {
  // Animations d'entrée
  fadeIn: 'animate-in fade-in duration-300',
  slideIn: 'animate-in slide-in-from-bottom-2 duration-300',
  fadeSlideIn: 'animate-in fade-in slide-in-from-bottom-2 duration-300',
  
  // Transitions
  transition: 'transition-colors duration-200',
  transitionAll: 'transition-all duration-200',
  transitionFast: 'transition-colors duration-150',
  transitionSlow: 'transition-colors duration-300',
  
  // Spinners
  spin: 'animate-spin',
  pulse: 'animate-pulse',
  bounce: 'animate-bounce',
} as const;

/**
 * Bordures et coins arrondis
 */
export const borders = {
  radius: {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  },
  width: {
    default: 'border',
    thin: 'border',
    medium: 'border-2',
    thick: 'border-4',
  },
} as const;

/**
 * Ombres
 */
export const shadows = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
  xl: 'shadow-xl',
} as const;

/**
 * Tokens pour composants spécifiques
 */
export const components = {
  message: {
    padding: 'p-4',
    borderRadius: borders.radius.lg,
    spacing: spacing.message,
  },
  card: {
    padding: 'p-4',
    borderRadius: borders.radius.lg,
    border: borderColors.default,
    shadow: shadows.sm,
  },
  button: {
    padding: 'px-4 py-2',
    borderRadius: borders.radius.md,
    transition: animations.transition,
  },
  input: {
    padding: 'px-3 py-2',
    borderRadius: borders.radius.md,
    border: borderColors.default,
    focusBorder: borderColors.focus,
  },
  badge: {
    padding: 'px-2 py-1',
    borderRadius: borders.radius.md,
    fontSize: typography.sizes.xs,
  },
} as const;

/**
 * Utilitaires de layout
 */
export const layout = {
  container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  flexCenter: 'flex items-center justify-center',
  flexBetween: 'flex items-center justify-between',
  flexStart: 'flex items-center justify-start',
  flexEnd: 'flex items-center justify-end',
  flexCol: 'flex flex-col',
  grid: 'grid',
  hidden: 'hidden',
  visible: 'visible',
} as const;

/**
 * Breakpoints responsive
 */
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

/**
 * Z-index layers
 */
export const zIndex = {
  base: 'z-0',
  dropdown: 'z-10',
  sticky: 'z-20',
  fixed: 'z-30',
  modalBackdrop: 'z-40',
  modal: 'z-50',
  popover: 'z-60',
  tooltip: 'z-70',
} as const;

/**
 * Export groupé de tous les tokens
 */
export const designTokens = {
  colors: {
    userMessage: userMessageColors,
    assistantMessage: assistantMessageColors,
    status: statusColors,
    text: textColors,
    background: backgroundColors,
    border: borderColors,
    brand: brandColors,
  },
  spacing,
  typography,
  animations,
  borders,
  shadows,
  components,
  layout,
  breakpoints,
  zIndex,
} as const;

/**
 * Type helper pour extraire les valeurs des tokens
 */
export type DesignTokens = typeof designTokens;
export type ColorTokens = typeof designTokens.colors;
export type SpacingTokens = typeof spacing;
export type TypographyTokens = typeof typography;
export type AnimationTokens = typeof animations;

export default designTokens;
