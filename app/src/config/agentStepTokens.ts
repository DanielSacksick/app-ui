/**
 * Agent Step Tokens - Tokens spécifiques aux étapes de l'agent
 * 
 * Ce fichier contient les tokens de design spécifiques aux différentes
 * étapes de l'agent (thinking, tool execution, status updates, etc.)
 * 
 * @module agentStepTokens
 */

import { 
  statusColors, 
  spacing, 
  typography, 
  animations,
  borders,
  textColors,
  backgroundColors,
  borderColors,
  shadows,
} from './designTokens';

/**
 * Tokens pour l'indicateur "Thinking"
 */
export const thinkingTokens = {
  container: {
    padding: 'px-3 py-2',
    borderRadius: borders.radius.md,
    background: statusColors.info.bg,
    border: `border ${statusColors.info.border}`,
    spacing: spacing.sectionCompact,
  },
  icon: {
    size: 'h-3 w-3',
    color: statusColors.info.icon,
    animation: animations.spin,
  },
  text: {
    size: typography.sizes.sm,
    color: textColors.secondary,
    weight: typography.weights.normal,
  },
  collapsible: {
    headerPadding: 'px-3 py-2',
    contentPadding: 'px-3 py-2 pt-0',
    chevronSize: 'h-3 w-3',
    transition: animations.transition,
  },
} as const;

/**
 * Tokens pour les status updates
 */
export const statusUpdateTokens = {
  container: {
    display: 'flex items-center',
    gap: spacing.gapSm,
    spacing: spacing.sm,
    animation: animations.fadeSlideIn,
  },
  icon: {
    size: 'h-3 w-3',
    color: statusColors.running.icon,
    animation: animations.spin,
  },
  text: {
    size: typography.sizes.sm,
    color: textColors.tertiary,
    weight: typography.weights.normal,
  },
  timestamp: {
    size: typography.sizes.xs,
    color: textColors.muted,
    marginLeft: 'ml-2',
  },
  badge: {
    padding: 'px-2 py-1',
    borderRadius: borders.radius.sm,
    background: statusColors.info.bg,
    text: statusColors.info.text,
    fontSize: typography.sizes.xs,
  },
} as const;

/**
 * Tokens pour les tool executions
 */
export const toolExecutionTokens = {
  accordion: {
    container: {
      border: `border ${borders.radius.lg}`,
      borderColor: 'border-gray-200',
      background: backgroundColors.secondary,
      spacing: spacing.section,
    },
    header: {
      padding: 'px-4 py-3',
      display: 'flex items-center justify-between',
      cursor: 'cursor-pointer',
      hover: 'hover:bg-gray-100',
      transition: animations.transition,
    },
    content: {
      padding: 'px-4 pb-3',
      borderTop: 'border-t border-gray-200',
    },
  },
  badge: {
    count: {
      background: statusColors.info.bg,
      text: statusColors.info.text,
      padding: 'px-2 py-0.5',
      borderRadius: borders.radius.full,
      fontSize: typography.sizes.xs,
      fontWeight: typography.weights.medium,
    },
    status: {
      success: {
        background: statusColors.success.bg,
        text: statusColors.success.text,
      },
      error: {
        background: statusColors.error.bg,
        text: statusColors.error.text,
      },
      running: {
        background: statusColors.running.bg,
        text: statusColors.running.text,
      },
    },
  },
  toolItem: {
    container: {
      padding: 'py-2',
      borderBottom: 'border-b border-gray-100 last:border-0',
    },
    header: {
      display: 'flex items-center justify-between',
      gap: spacing.gapSm,
      cursor: 'cursor-pointer',
      hover: 'hover:bg-gray-50',
      padding: 'px-2 py-1',
      borderRadius: borders.radius.sm,
      transition: animations.transition,
    },
    name: {
      fontFamily: typography.families.mono,
      fontSize: typography.sizes.sm,
      color: textColors.primary,
      fontWeight: typography.weights.medium,
    },
    duration: {
      fontSize: typography.sizes.xs,
      color: textColors.muted,
      marginLeft: 'ml-2',
    },
  },
  details: {
    container: {
      marginTop: 'mt-2',
      padding: 'p-3',
      background: backgroundColors.primary,
      border: `border ${borders.radius.md}`,
      borderColor: 'border-gray-200',
    },
    section: {
      marginBottom: spacing.sm,
      lastMarginBottom: 'last:mb-0',
    },
    label: {
      fontSize: typography.sizes.xs,
      fontWeight: typography.weights.semibold,
      color: textColors.secondary,
      textTransform: 'uppercase',
      letterSpacing: 'tracking-wide',
      marginBottom: spacing.xs,
    },
    content: {
      fontFamily: typography.families.mono,
      fontSize: typography.sizes.sm,
      background: '#f8f9fa',
      padding: 'p-3',
      borderRadius: borders.radius.md,
      overflowX: 'overflow-x-auto',
      whiteSpace: 'whitespace-pre-wrap',
      wordBreak: 'break-words',
    },
    error: {
      background: statusColors.error.bg,
      text: statusColors.error.text,
      border: `border ${statusColors.error.border}`,
    },
  },
  statusIcon: {
    success: {
      color: statusColors.success.icon,
      size: 'h-4 w-4',
    },
    error: {
      color: statusColors.error.icon,
      size: 'h-4 w-4',
    },
    running: {
      color: statusColors.running.icon,
      size: 'h-4 w-4',
      animation: animations.spin,
    },
  },
} as const;

/**
 * Tokens pour les expanded steps
 */
export const expandedStepsTokens = {
  container: {
    spacing: 'space-y-3',
    animation: animations.fadeIn,
  },
  step: {
    container: {
      padding: 'p-3',
      border: `border ${borders.radius.md}`,
      borderColor: 'border-gray-200',
      background: backgroundColors.primary,
      spacing: spacing.sm,
      animation: animations.fadeSlideIn,
      hover: 'hover:shadow-sm',
      transition: animations.transitionAll,
    },
    header: {
      display: 'flex items-center justify-between',
      marginBottom: spacing.sm,
    },
    icon: {
      size: 'h-4 w-4',
      marginRight: 'mr-2',
    },
    title: {
      fontSize: typography.sizes.sm,
      fontWeight: typography.weights.medium,
      color: textColors.primary,
    },
    timestamp: {
      fontSize: typography.sizes.xs,
      color: textColors.muted,
    },
    content: {
      fontSize: typography.sizes.sm,
      color: textColors.secondary,
      lineHeight: typography.lineHeights.relaxed,
    },
  },
  divider: {
    marginY: 'my-4',
    border: 'border-t',
    borderColor: 'border-gray-100',
  },
  finalMessage: {
    marginTop: 'mt-4',
    paddingTop: 'pt-4',
    borderTop: 'border-t border-gray-100',
  },
} as const;

/**
 * Tokens pour le toggle view (Compact/Expanded)
 */
export const viewToggleTokens = {
  button: {
    padding: 'px-3 py-1.5',
    borderRadius: borders.radius.md,
    border: `border ${borderColors.default}`,
    background: backgroundColors.primary,
    hover: backgroundColors.hover,
    transition: animations.transition,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    gap: spacing.gapSm,
  },
  icon: {
    size: 'h-4 w-4',
  },
  container: {
    marginBottom: spacing.section,
    display: 'flex items-center justify-end',
  },
} as const;

/**
 * Tokens pour le steps summary
 */
export const stepsSummaryTokens = {
  container: {
    display: 'flex items-center',
    gap: spacing.gapSm,
    fontSize: typography.sizes.xs,
    color: textColors.muted,
    cursor: 'cursor-pointer',
    hover: 'hover:text-gray-700',
    marginBottom: spacing.sm,
    transition: animations.transition,
  },
  chevron: {
    size: 'h-3 w-3',
    transition: animations.transition,
  },
  stats: {
    display: 'flex items-center',
    gap: spacing.gapXs,
  },
  badge: {
    padding: 'px-1.5 py-0.5',
    borderRadius: borders.radius.sm,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
} as const;

/**
 * Tokens pour les artifacts (dashboards, analyses)
 */
export const artifactTokens = {
  container: {
    padding: 'p-4',
    border: `border ${borders.radius.lg}`,
    borderColor: 'border-gray-200',
    background: backgroundColors.primary,
    spacing: spacing.section,
    shadow: shadows.sm,
    hover: 'hover:shadow-md',
    transition: animations.transitionAll,
  },
  header: {
    display: 'flex items-center justify-between',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.semibold,
    color: textColors.primary,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: textColors.tertiary,
    marginTop: spacing.xs,
  },
  actions: {
    display: 'flex items-center',
    gap: spacing.gapSm,
  },
  badge: {
    padding: 'px-2 py-1',
    borderRadius: borders.radius.md,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.medium,
  },
} as const;

/**
 * Tokens pour les sources/citations
 */
export const sourceTokens = {
  container: {
    marginTop: spacing.section,
    padding: 'p-3',
    background: backgroundColors.secondary,
    border: `border ${borders.radius.md}`,
    borderColor: 'border-gray-200',
  },
  header: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.semibold,
    color: textColors.secondary,
    textTransform: 'uppercase',
    letterSpacing: 'tracking-wide',
    marginBottom: spacing.sm,
  },
  list: {
    display: 'flex flex-col',
    gap: spacing.gapSm,
  },
  item: {
    padding: 'p-2',
    background: backgroundColors.primary,
    border: `border ${borders.radius.sm}`,
    borderColor: 'border-gray-200',
    hover: 'hover:bg-gray-50',
    transition: animations.transition,
    cursor: 'cursor-pointer',
  },
  link: {
    fontSize: typography.sizes.sm,
    color: statusColors.info.text,
    hover: 'hover:underline',
    fontWeight: typography.weights.medium,
  },
} as const;

/**
 * Export groupé de tous les tokens d'agent steps
 */
export const agentStepTokens = {
  thinking: thinkingTokens,
  statusUpdate: statusUpdateTokens,
  toolExecution: toolExecutionTokens,
  expandedSteps: expandedStepsTokens,
  viewToggle: viewToggleTokens,
  stepsSummary: stepsSummaryTokens,
  artifact: artifactTokens,
  source: sourceTokens,
} as const;

/**
 * Type helpers
 */
export type AgentStepTokens = typeof agentStepTokens;
export type ThinkingTokens = typeof thinkingTokens;
export type StatusUpdateTokens = typeof statusUpdateTokens;
export type ToolExecutionTokens = typeof toolExecutionTokens;

export default agentStepTokens;
