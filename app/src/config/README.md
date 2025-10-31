# Configuration & Design Tokens

Ce dossier contient tous les tokens de design et configurations centralisées de l'application.

## 📁 Structure

```
config/
├── designTokens.ts          # Tokens de design globaux
├── agentStepTokens.ts       # Tokens pour les étapes de l'agent
├── connectorStyles.ts       # Styles pour la page Connectors
├── statusUpdateStyles.ts    # Styles pour StatusUpdateBadge
├── agent.ts                 # Configuration de l'agent
├── index.ts                 # Exports centralisés
└── README.md               # Ce fichier
```

## 🎨 Design Tokens

### Utilisation des tokens globaux

```typescript
import { designTokens } from '@src/config';

// Couleurs
const className = designTokens.colors.text.primary; // 'text-gray-900'

// Espacements
const spacing = designTokens.spacing.md; // 'mb-3'

// Typographie
const fontSize = designTokens.typography.sizes.base; // 'text-[15px]'

// Animations
const transition = designTokens.animations.transition; // 'transition-colors duration-200'
```

### Utilisation des styles de composants

```typescript
import { connectorStyles, statusUpdateStyles } from '@src/config';

// Styles pour Connectors
const cardColor = connectorStyles.statsCard.postgres.bg; // 'bg-green-100'

// Styles pour Status Updates
const iconColor = statusUpdateStyles.icons.colors.completed; // 'text-green-600'
```

## 📋 Catégories de Tokens

### 1. Couleurs (`designTokens.colors`)

- **userMessage** : Couleurs pour les messages utilisateur
- **assistantMessage** : Couleurs pour les messages assistant
- **status** : Couleurs de statut (success, error, warning, info, running, pending)
- **text** : Hiérarchie de couleurs de texte
- **background** : Couleurs de fond
- **border** : Couleurs de bordure
- **brand** : Couleurs de la marque

### 2. Espacements (`designTokens.spacing`)

- **message** : Espacements entre messages
- **section** : Espacements entre sections
- **xs, sm, md, lg, xl, xxl** : Espacements génériques
- **gap** : Espacements pour flexbox/grid
- **padding** : Padding standards

### 3. Typographie (`designTokens.typography`)

- **sizes** : Tailles de police (xs à 2xl)
- **weights** : Poids de police (normal, medium, semibold, bold)
- **lineHeights** : Hauteurs de ligne
- **families** : Familles de police (sans, mono)

### 4. Animations (`designTokens.animations`)

- **fadeIn, slideIn, fadeSlideIn** : Animations d'entrée
- **transition** : Transitions standards
- **spin, pulse, bounce** : Animations de chargement

### 5. Bordures (`designTokens.borders`)

- **radius** : Coins arrondis (none à full)
- **width** : Épaisseurs de bordure

### 6. Ombres (`designTokens.shadows`)

- **none, sm, md, lg, xl** : Niveaux d'ombre

### 7. Layout (`designTokens.layout`)

- **container** : Conteneur responsive
- **flexCenter, flexBetween, etc.** : Utilitaires flexbox
- **grid** : Utilitaires grid

### 8. Z-Index (`designTokens.zIndex`)

- **base, dropdown, sticky, fixed, modal, popover, tooltip** : Couches d'empilement

## 🔧 Styles Spécifiques

### Connector Styles (`connectorStyles`)

Styles pour la page Connectors et ses composants :

```typescript
import { connectorStyles } from '@src/config';

// Stats cards
connectorStyles.statsCard.postgres.bg;    // 'bg-green-100'
connectorStyles.statsCard.total.icon;     // 'text-blue-600'

// Status badges
connectorStyles.status.saved.bg;          // 'bg-green-100'
connectorStyles.status.error.text;        // 'text-red-800'

// Modal
connectorStyles.modal.overlay;            // Classes pour l'overlay
connectorStyles.modal.header.title;       // Classes pour le titre

// Table
connectorStyles.table.container;          // Classes pour le conteneur
connectorStyles.table.tr;                 // Classes pour les lignes
```

### Status Update Styles (`statusUpdateStyles`)

Styles pour le composant StatusUpdateBadge :

```typescript
import { statusUpdateStyles } from '@src/config';

// Icônes
statusUpdateStyles.icons.colors.completed;  // 'text-green-600'
statusUpdateStyles.icons.sizes.md;          // 'h-4 w-4'

// Badge
statusUpdateStyles.badge.container;         // 'py-2'
statusUpdateStyles.badge.text;              // 'text-gray-800'

// Détails
statusUpdateStyles.details.container;       // Classes pour les détails
statusUpdateStyles.details.error.text;      // Classes pour les erreurs
```

## 🎯 Bonnes Pratiques

### ✅ À FAIRE

1. **Toujours utiliser les tokens** au lieu de classes hardcodées
   ```typescript
   // ✅ Bon
   import { designTokens } from '@src/config';
   const className = designTokens.colors.text.primary;
   
   // ❌ Mauvais
   const className = 'text-gray-900';
   ```

2. **Créer de nouveaux tokens** pour les nouveaux composants
   ```typescript
   // Créer un fichier myComponentStyles.ts
   export const myComponentStyles = {
     header: 'text-xl font-bold',
     body: 'text-base text-gray-700',
   } as const;
   ```

3. **Exporter les nouveaux tokens** dans `index.ts`
   ```typescript
   export * from './myComponentStyles';
   ```

### ❌ À ÉVITER

1. **Ne pas hardcoder les classes** directement dans les composants
2. **Ne pas dupliquer les styles** entre composants
3. **Ne pas créer de styles inline** sauf cas exceptionnels

## 🔄 Migration des Composants Existants

Pour migrer un composant existant :

1. Identifier les classes CSS utilisées
2. Trouver les tokens correspondants dans `designTokens.ts`
3. Si aucun token n'existe, créer un nouveau fichier de styles
4. Remplacer les classes hardcodées par les tokens
5. Tester que le rendu visuel est identique

## 📚 Ressources

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Design Tokens Specification](https://design-tokens.github.io/community-group/format/)
- [shadcn/ui Components](https://ui.shadcn.com/)

## 🤝 Contribution

Lors de l'ajout de nouveaux composants :

1. Vérifier si des tokens existants peuvent être réutilisés
2. Créer de nouveaux tokens si nécessaire
3. Documenter les nouveaux tokens dans ce README
4. Maintenir la cohérence avec les tokens existants
