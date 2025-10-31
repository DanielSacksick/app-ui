/**
 * Status Update Styles - Design tokens pour StatusUpdateBadge
 * 
 * Centralise tous les styles utilisés dans le composant StatusUpdateBadge
 * pour garantir une cohérence visuelle avec le reste de l'application.
 */

import { designTokens } from './designTokens';

/**
 * Couleurs des icônes selon le statut
 */
export const statusIconColors = {
  completed: 'text-green-600',
  error: 'text-red-600',
  running: 'text-blue-600',
  pending: 'text-gray-400',
} as const;

/**
 * Tailles des icônes
 */
export const iconSizes = {
  sm: 'h-3 w-3',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
} as const;

/**
 * Styles du badge principal
 */
export const badgeStyles = {
  container: 'py-2',
  mainLine: {
    base: 'flex items-center gap-2 text-base font-medium text-gray-700',
    clickable: 'cursor-pointer hover:text-gray-900',
  },
  text: 'text-gray-800',
  duration: 'text-xs text-gray-400',
  timestamp: 'text-xs text-gray-400',
  chevron: {
    base: 'h-4 w-4 ml-auto text-gray-500',
  },
} as const;

/**
 * Styles pour les détails expandables
 */
export const detailsStyles = {
  container: 'mt-2 ml-6 pl-4 border-l-2 border-gray-200 space-y-2',
  section: {
    title: 'text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1',
    content: 'text-sm text-gray-700',
  },
  codeBlock: {
    container: 'bg-gray-50 rounded-md p-3 overflow-x-auto',
    pre: 'text-xs font-mono text-gray-800',
  },
  error: {
    container: 'bg-red-50 border border-red-200 rounded-md p-3',
    text: 'text-sm text-red-800',
  },
} as const;

/**
 * Export groupé de tous les styles
 */
export const statusUpdateStyles = {
  icons: {
    colors: statusIconColors,
    sizes: iconSizes,
  },
  badge: badgeStyles,
  details: detailsStyles,
} as const;

export default statusUpdateStyles;
