/**
 * Connector Styles - Design tokens pour la page Connectors
 * 
 * Centralise tous les styles utilisés dans la page Connectors et ses composants
 * pour garantir une cohérence visuelle et faciliter la maintenance.
 */

import { designTokens } from './designTokens';

/**
 * Couleurs pour les stats cards
 */
export const statsCardColors = {
  postgres: {
    bg: 'bg-green-100',
    icon: 'text-green-600',
    iconBg: 'bg-green-100',
  },
  total: {
    bg: 'bg-blue-100',
    icon: 'text-blue-600',
    iconBg: 'bg-blue-100',
  },
  recent: {
    bg: 'bg-purple-100',
    icon: 'text-purple-600',
    iconBg: 'bg-purple-100',
  },
} as const;

/**
 * Couleurs pour les badges de statut
 */
export const connectorStatusColors = {
  saved: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  connected: {
    bg: 'bg-green-100',
    text: 'text-green-800',
    border: 'border-green-200',
  },
  error: {
    bg: 'bg-red-100',
    text: 'text-red-800',
    border: 'border-red-200',
  },
  testing: {
    bg: 'bg-blue-100',
    text: 'text-blue-800',
    border: 'border-blue-200',
  },
} as const;

/**
 * Styles pour le modal AddConnector
 */
export const modalStyles = {
  overlay: 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4',
  container: 'bg-card border rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto',
  header: {
    container: 'flex items-center justify-between p-6 border-b',
    iconBg: 'p-2 bg-blue-100 rounded-lg',
    icon: 'h-5 w-5 text-blue-600',
    title: 'text-lg font-semibold',
    subtitle: 'text-sm text-muted-foreground',
  },
  form: {
    container: 'p-6 space-y-4',
    label: 'block text-sm font-medium mb-2',
    required: 'text-red-500',
    input: 'w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary',
    error: 'text-red-500 text-xs mt-1',
    hint: 'text-xs text-muted-foreground mt-1',
  },
  testResult: {
    container: 'mt-3 p-3 rounded-lg flex items-center gap-2',
    success: 'bg-green-50 text-green-800 border border-green-200',
    error: 'bg-red-50 text-red-800 border border-red-200',
    testing: 'bg-blue-50 text-blue-800 border border-blue-200',
    icon: 'h-4 w-4',
    text: 'text-sm font-medium',
    latency: 'text-xs opacity-75',
  },
  footer: 'flex justify-end gap-3 p-6 border-t bg-muted/25',
} as const;

/**
 * Styles pour la table des connecteurs
 */
export const tableStyles = {
  container: 'bg-card border rounded-lg',
  header: 'p-6 border-b',
  title: 'text-xl font-semibold',
  table: 'w-full',
  thead: 'border-b bg-muted/50',
  th: 'text-left p-4 font-medium',
  tbody: '',
  tr: 'border-b hover:bg-muted/25',
  td: 'p-4',
  tdName: 'font-medium',
  tdMono: 'font-mono text-sm',
  tdMuted: 'text-sm text-muted-foreground',
  emptyState: {
    container: 'text-center p-8 text-muted-foreground',
    icon: 'h-12 w-12 mx-auto mb-4 opacity-50',
    title: 'text-lg font-medium mb-2',
    subtitle: '',
  },
} as const;

/**
 * Styles pour les boutons d'action
 */
export const actionButtonStyles = {
  test: 'gap-1',
  edit: 'gap-1',
  delete: 'gap-1 text-red-600 hover:text-red-700',
  icon: 'h-3 w-3',
} as const;

/**
 * Export groupé de tous les styles
 */
export const connectorStyles = {
  statsCard: statsCardColors,
  status: connectorStatusColors,
  modal: modalStyles,
  table: tableStyles,
  actions: actionButtonStyles,
} as const;

export default connectorStyles;
