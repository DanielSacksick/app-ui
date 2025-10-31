# 🎨 Spécification des Design Tokens

## 📋 Vue d'Ensemble

Ce document spécifie la structure complète des design tokens pour garantir une cohérence visuelle parfaite dans toute l'application.

---

## 🎯 Objectifs

1. **Cohérence** : Un seul endroit pour tous les styles
2. **Maintenabilité** : Modifications centralisées
3. **Type-safety** : TypeScript pour éviter les erreurs
4. **Documentation** : Tokens auto-documentés
5. **Réutilisabilité** : Import simple dans tous les composants

---

## 📁 Structure des Fichiers

```
app/src/config/
├── designTokens.ts          # Tokens généraux (couleurs, spacing, typo)
├── agentStepTokens.ts       # Tokens spécifiques aux étapes d'agent
└── index.ts                 # Exports centralisés
```

---

## 🎨 designTokens.ts - Structure Complète

### 1. Couleurs

```typescript
export const colors = {
  // Messages
  userMessage: {
    bg: '#f3f6ff',
    border: 'border-blue-100',
    text: 'text-gray-900',
    hover: 'hover:bg-blue-50'
  },
  
  assistantMessage: {
    bg: 'bg-white',
    text: 'text-gray-800',
    border: 'border-transparent'
  },

  // Composants interactifs
  interactive: {
    hover: 'hover:bg-gray-50',
    active: 'active:bg-gray-100',
    border: 'border-gray-200',
    borderHover: 'hover:border-gray-300',
    bg: 'bg-gray-50/30',
    bgSolid: 'bg-gray-50'
  },

  // Statuts (success, error, warning, info, pending, running)
  status: {
    success: {
      text: 'text-green-600',
      bg: 'bg-green-50',
      border: 'border-green-200',
      icon: 'text-green-500'
    },
    error: {
      text: 'text-red-600',
      bg: 'bg-red-50',
      border: 'border-red-200',
      icon: 'text-red-500'
    },
    warning: {
      text: 'text-yellow-600',
      bg: 'bg-yellow-50',
      border: 'border-yellow-200',
      icon: 'text-yellow-500'
    },
    info: {
      text: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-500'
    },
    pending: {
      text: 'text-blue-600',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-500'
    },
    running: {
      text: 'text-blue-500',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      icon: 'text-blue-500'
    }
  },

  // Hiérarchie de texte
  text: {
    primary: 'text-gray-900',
    secondary: 'text-gray-700',
    tertiary: 'text-gray-600',
    quaternary: 'text-gray-500',
    muted: 'text-gray-400',
    disabled: 'text-gray-300'
  },

  // Backgrounds
  background: {
    primary: 'bg-white',
    secondary: 'bg-gray-50',
    tertiary: 'bg-gray-100',
    elevated: 'bg-white shadow-sm',
    overlay: 'bg-black/50'
  },

  // Bordures
  border: {
    default: 'border-gray-200',
    light: 'border-gray-100',
    medium: 'border-gray-300',
    dark: 'border-gray-400',
    focus: 'border-blue-500',
    error: 'border-red-500'
  },

  // Brand
  brand: {
    primary: '#1d12ad',
    primaryHover: '#1d12ad/90',
    secondary: '#fec312',
    secondaryHover: '#fec312/90'
  }
} as const;
```

### 2. Espacements

```typescript
export const spacing = {
  // Messages et sections
  message: 'mb-6',           // Entre messages
  section: 'mb-4',           // Entre sections d'un message
  compact: 'mb-3',           // Entre éléments compacts
  tight: 'mb-2',             // Entre éléments très proches
  minimal: 'mb-1',           // Espacement minimal

  // Gaps
  gap: {
    xs: 'gap-1',
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
    xl: 'gap-6'
  },

  // Padding
  padding: {
    xs: 'p-1',
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4',
    xl: 'p-6'
  },

  // Padding inline (horizontal)
  paddingX: {
    xs: 'px-1',
    sm: 'px-2',
    md: 'px-4',
    lg: 'px-6',
    xl: 'px-8'
  },

  // Padding block (vertical)
  paddingY: {
    xs: 'py-1',
    sm: 'py-2',
    md: 'py-3',
    lg: 'py-4',
    xl: 'py-6'
  }
} as const;
```

### 3. Typographie

```typescript
export const typography = {
  // Tailles
  sizes: {
    xs: 'text-xs',           // 12px
    sm: 'text-sm',           // 14px
    base: 'text-[15px]',     // 15px (ChatGPT style)
    md: 'text-base',         // 16px
    lg: 'text-lg',           // 18px
    xl: 'text-xl',           // 20px
    '2xl': 'text-2xl'        // 24px
  },

  // Poids
  weights: {
    normal: 'font-normal',
    medium: 'font-medium',
    semibold: 'font-semibold',
    bold: 'font-bold'
  },

  // Leading (line-height)
  leading: {
    tight: 'leading-tight',
    normal: 'leading-normal',
    relaxed: 'leading-relaxed'
  },

  // Familles
  families: {
    sans: 'font-sans',
    mono: 'font-mono'
  }
} as const;
```

### 4. Animations

```typescript
export const animations = {
  // Entrées
  fadeIn: 'animate-in fade-in slide-in-from-bottom-2 duration-300',
  slideIn: 'animate-in slide-in-from-left duration-200',
  
  // Transitions
  transition: 'transition-colors duration-200',
  transitionAll: 'transition-all duration-200',
  transitionFast: 'transition-colors duration-150',
  
  // Spinners
  spin: 'animate-spin',
  pulse: 'animate-pulse',
  
  // Hover
  hoverScale: 'hover:scale-105 transition-transform duration-200'
} as const;
```

### 5. Bordures et Coins

```typescript
export const borders = {
  // Radius
  radius: {
    none: 'rounded-none',
    sm: 'rounded',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-2xl',
    full: 'rounded-full'
  },

  // Width
  width: {
    default: 'border',
    thin: 'border',
    medium: 'border-2',
    thick: 'border-4'
  }
} as const;
```

### 6. Shadows

```typescript
export const shadows = {
  none: 'shadow-none',
  sm: 'shadow-sm',
  md: 'shadow',
  lg: 'shadow-lg',
  xl: 'shadow-xl'
} as const;
```

---

## 🤖 agentStepTokens.ts - Tokens Spécifiques

```typescript
import { colors, spacing, typography, animations } from './designTokens';

export const agentStepTokens = {
  // Thinking indicator
  thinking: {
    container: `flex items-center ${spacing.gap.sm} ${typography.sizes.sm} ${colors.text.tertiary}`,
    icon: `h-3.5 w-3.5 ${animations.spin} ${colors.status.running.icon}`,
    text: 'italic'
  },

  // Status update
  statusUpdate: {
    container: `flex items-center ${spacing.gap.sm} ${typography.sizes.sm} ${colors.text.tertiary}`,
    icon: `h-3 w-3 ${animations.spin} ${colors.status.running.icon}`,
    timestamp: `${typography.sizes.xs} ${colors.text.muted}`
  },

  // Tool execution
  toolExecution: {
    container: `border ${colors.border.default} rounded-lg ${colors.interactive.bg}`,
    header: `flex items-center justify-between ${spacing.paddingY.md} ${spacing.paddingX.md} cursor-pointer ${colors.interactive.hover} ${animations.transition} rounded-t-lg`,
    badge: `inline-flex items-center ${spacing.paddingX.sm} py-0.5 ${typography.sizes.xs} rounded-full ${colors.background.primary} border ${colors.border.default} ${colors.text.tertiary}`,
    list: `border-t ${colors.border.default} ${colors.background.primary} rounded-b-lg`
  },

  // Tool run row
  toolRunRow: {
    container: `grid grid-cols-[auto_1fr_auto] ${spacing.gap.md} items-center ${spacing.paddingY.sm} ${spacing.paddingX.md} ${colors.interactive.hover} cursor-pointer ${animations.transition}`,
    statusDot: {
      running: `h-3 w-3 rounded-full ${colors.status.running.icon}`,
      completed: `h-3 w-3 rounded-full bg-green-500`,
      error: `h-3 w-3 rounded-full bg-red-500`
    },
    toolName: `${typography.families.mono} ${typography.sizes.sm} ${colors.text.tertiary} truncate`,
    badge: {
      success: `${typography.sizes.xs} border-green-500 text-green-700 bg-green-50`,
      error: `${typography.sizes.xs} border-red-500 text-red-700 bg-red-50`
    }
  },

  // Tool run details
  toolRunDetails: {
    container: `${spacing.compact} ml-6 space-y-2`,
    section: `${typography.sizes.sm} ${typography.weights.medium} ${colors.text.secondary} py-1`,
    codeBlock: `${spacing.compact} rounded-md ${colors.interactive.bgSolid} border ${colors.border.default} ${spacing.padding.sm} ${typography.families.mono} ${typography.sizes.xs} overflow-auto max-h-48`,
    errorBlock: `${spacing.compact} rounded-md ${colors.status.error.bg} border ${colors.status.error.border} ${spacing.padding.sm}`
  },

  // Expanded steps view
  expandedSteps: {
    container: 'space-y-3',
    step: `${animations.fadeIn}`,
    separator: `mt-4 pt-4 border-t ${colors.border.light}`
  }
} as const;
```

---

## 📦 index.ts - Exports Centralisés

```typescript
// app/src/config/index.ts

export * from './designTokens';
export * from './agentStepTokens';

// Helper functions
export const cn = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(' ');
};

// Type helpers
export type ColorToken = typeof colors;
export type SpacingToken = typeof spacing;
export type TypographyToken = typeof typography;
export type AnimationToken = typeof animations;
export type AgentStepToken = typeof agentStepTokens;
```

---

## 💡 Exemples d'Utilisation

### Exemple 1 : StatusUpdateBadge

```typescript
import { colors, spacing, typography, animations } from '@/config';

export const StatusUpdateBadge: React.FC<Props> = ({ text, timestamp }) => {
  return (
    <div className={`flex items-center ${spacing.gap.sm} ${typography.sizes.sm} ${colors.text.tertiary}`}>
      <Loader2 className={`h-3 w-3 ${animations.spin} ${colors.status.running.icon}`} />
      <span>{text}</span>
      {timestamp && (
        <span className={`${typography.sizes.xs} ${colors.text.muted}`}>
          {formatRelativeTime(timestamp)}
        </span>
      )}
    </div>
  );
};
```

### Exemple 2 : ToolExecutionsBar

```typescript
import { agentStepTokens, colors, spacing } from '@/config';

export const ToolExecutionsBar: React.FC<Props> = ({ toolCalls }) => {
  return (
    <div className={agentStepTokens.toolExecution.container}>
      <div className={agentStepTokens.toolExecution.header}>
        <div className={`flex items-center ${spacing.gap.md}`}>
          <span className={`${typography.sizes.sm} ${typography.weights.medium} ${colors.text.secondary}`}>
            Tool executions
          </span>
          <Badge className={agentStepTokens.toolExecution.badge}>
            {toolCalls.length}
          </Badge>
        </div>
      </div>
    </div>
  );
};
```

### Exemple 3 : Avec Helper cn()

```typescript
import { cn, colors, spacing, animations } from '@/config';

export const Component: React.FC<Props> = ({ isActive, className }) => {
  return (
    <div className={cn(
      colors.background.primary,
      spacing.padding.md,
      animations.transition,
      isActive && colors.interactive.hover,
      className
    )}>
      Content
    </div>
  );
};
```

---

## ✅ Checklist d'Implémentation

### Phase 1 : Création (30min)
- [ ] Créer `app/src/config/designTokens.ts`
- [ ] Créer `app/src/config/agentStepTokens.ts`
- [ ] Créer `app/src/config/index.ts`
- [ ] Ajouter helper `cn()` pour combiner classes
- [ ] Configurer path alias `@/config` dans tsconfig

### Phase 2 : Documentation (15min)
- [ ] Créer `docs/DESIGN_TOKENS.md`
- [ ] Documenter chaque catégorie de tokens
- [ ] Ajouter exemples d'utilisation
- [ ] Créer guide de migration

### Phase 3 : Migration (Progressive)
- [ ] Migrer StatusUpdateBadge (nouveau composant)
- [ ] Migrer ExpandedStepsView (nouveau composant)
- [ ] Migrer ThinkingIndicator (existant)
- [ ] Migrer ToolExecutionsBar (existant)
- [ ] Migrer MessageContent (existant)

---

## 🎯 Bénéfices Attendus

1. **Cohérence** : 100% des styles centralisés
2. **Maintenabilité** : Changement en un seul endroit
3. **Type-safety** : Erreurs détectées à la compilation
4. **Performance** : Pas de duplication de classes
5. **Documentation** : Tokens auto-documentés
6. **Collaboration** : Designers et développeurs parlent le même langage

---

## 📚 Ressources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Design Tokens W3C Specification](https://design-tokens.github.io/community-group/format/)
- [shadcn/ui Theming](https://ui.shadcn.com/docs/theming)

---

**Status** : Spécification complète prête pour implémentation  
**Prochaine étape** : Créer les fichiers dans `app/src/config/`
