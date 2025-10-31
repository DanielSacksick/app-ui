# Plan de Refactoring - Conformité Architecture Wasp

## 🎯 Objectif
Restructurer le code pour respecter les conventions Wasp et maximiser l'utilisation des fonctionnalités natives d'OpenSaaS.

## 📋 Actions Requises

### Phase 1 : Restructuration des Dossiers

#### 1.1 Créer la structure feature Data Analyst
```bash
mkdir -p src/data-analyst/{pages,components,operations}
```

#### 1.2 Déplacer les pages
```bash
# Déplacer les pages
mv src/client/pages/DataAnalystPage.tsx src/data-analyst/pages/
mv src/client/pages/ConnectorsPage.tsx src/data-analyst/pages/

# Déplacer les composants spécifiques
mv src/components/ui/ChatInterface_v4.tsx src/data-analyst/components/ChatInterface.tsx
mv src/components/ui/AddConnectorModal.tsx src/data-analyst/components/
mv src/components/layout/DataAnalystSidebar.tsx src/data-analyst/components/
```

#### 1.3 Centraliser les operations
```bash
# Créer operations centralisé
cp src/server/connectors/operations-simple.ts src/data-analyst/operations.ts
# Puis supprimer l'ancien
rm -rf src/server/connectors/
```

### Phase 2 : Correction des Imports

#### 2.1 Mettre à jour main.wasp
- Ajouter régions #region DataAnalyst
- Corriger les imports vers @src/data-analyst/
- Regrouper toutes les déclarations Data Analyst

#### 2.2 Corriger les imports dans les composants
- Remplacer les imports relatifs profonds
- Utiliser les imports Wasp appropriés
- Respecter les conventions d'import

### Phase 3 : Optimisation OpenSaaS

#### 3.1 Utiliser les composants OpenSaaS natifs
- Réutiliser les layouts existants
- Intégrer avec le système d'auth
- Utiliser les hooks Wasp existants

#### 3.2 Intégration avec les features existantes
- Réutiliser les patterns de User management
- Intégrer avec le système de File Upload
- Utiliser les Analytics existantes

## 🔧 Structure Cible

```
src/
├── data-analyst/                    # Feature principale
│   ├── pages/
│   │   ├── DataAnalystPage.tsx     # Page insights
│   │   └── ConnectorsPage.tsx      # Page connectors
│   ├── components/
│   │   ├── ChatInterface.tsx       # Interface chat
│   │   ├── ConnectorModal.tsx      # Modal ajout connecteur
│   │   ├── Sidebar.tsx            # Sidebar spécifique
│   │   └── DashboardCard.tsx      # Card dashboard
│   ├── operations.ts              # Toutes les operations centralisées
│   ├── types.ts                   # Types TypeScript
│   └── hooks.ts                   # Hooks personnalisés
├── components/ui/                  # Composants UI génériques seulement
├── components/layout/              # Layouts génériques seulement
└── [autres features]/             # Features existantes intactes
```

## 📝 Checklist de Conformité

### Wasp Config (main.wasp)
- [ ] Utilisation de régions #region pour organiser
- [ ] Imports avec @src/ pour le config
- [ ] Regroupement des déclarations par feature

### Structure des Dossiers
- [ ] Code groupé par feature dans src/{featureName}/
- [ ] Operations centralisées dans operations.ts
- [ ] Types centralisés dans types.ts

### Imports
- [ ] Imports Wasp avec wasp/... (pas @wasp/...)
- [ ] Imports relatifs courts dans .ts/.tsx
- [ ] Pas d'imports @src/ dans les fichiers .ts/.tsx

### OpenSaaS Integration
- [ ] Réutilisation maximale des composants existants
- [ ] Intégration avec l'auth Wasp
- [ ] Utilisation des patterns établis

## 🎯 Bénéfices Attendus

1. **Maintenabilité** : Code organisé et prévisible
2. **Réutilisabilité** : Composants et patterns cohérents
3. **Performance** : Optimisations Wasp natives
4. **Évolutivité** : Structure extensible pour nouvelles features
5. **Conformité** : Respect des best practices Wasp/OpenSaaS
