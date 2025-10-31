# PHASE 1: UI Shell & Layout - Guide d'Implémentation

## 🎯 Objectif Phase 1
Créer l'interface utilisateur de base avec layout moderne, sidebar et chat interface pour le Data Analyst Copilot.

## 📋 Tasks à Compléter

### ✅ PHASE 1.1: Layout principal avec sidebar
**Durée estimée**: 1-2 sessions  
**Status**: Ready to start

#### Composants à Créer
1. **AppLayout** - Layout principal de l'application
2. **Sidebar** - Navigation collapsible avec sections
3. **Header** - Barre de navigation supérieure
4. **MainContent** - Zone de contenu principal

#### Spécifications Techniques
```typescript
// src/components/layout/AppLayout.tsx
interface AppLayoutProps {
  children: React.ReactNode;
  sidebarCollapsed?: boolean;
  onSidebarToggle?: () => void;
}

// Navigation Items
const navigationItems = [
  { id: 'new-insights', label: 'New Insights', icon: 'Plus', href: '/insights/new' },
  { id: 'home', label: 'Home', icon: 'Home', href: '/' },
  { id: 'projects', label: 'Projects', icon: 'FolderOpen', href: '/projects' },
  { id: 'team', label: 'Team', icon: 'Users', href: '/team' },
];

// Sections
const sections = [
  { id: 'dashboards', label: 'Dashboards', icon: 'BarChart3' },
  { id: 'analysis', label: 'Analysis', icon: 'FileText' },
  { id: 'knowledge', label: 'Knowledge', icon: 'Database' },
];
```

#### Dépendances Requises
```bash
# shadcn/ui components
npx shadcn-ui@latest add button
npx shadcn-ui@latest add sheet
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add scroll-area

# Icons
npm install lucide-react
```

#### Responsive Design
- **Desktop** (>= 1024px): Sidebar fixe à gauche
- **Tablet** (768px - 1023px): Sidebar collapsible
- **Mobile** (< 768px): Sidebar en drawer/sheet

---

### ⏳ PHASE 1.2: Chat UI principale
**Durée estimée**: 1-2 sessions  
**Dépendance**: PHASE 1.1 complétée

#### Composants à Créer
1. **ChatInterface** - Interface de chat principale
2. **MessageList** - Liste des messages
3. **MessageBubble** - Bulle de message individuelle
4. **ChatInput** - Zone de saisie avec auto-resize
5. **TypingIndicator** - Indicateur de frappe

#### Spécifications Techniques
```typescript
// src/components/chat/ChatInterface.tsx
interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  artifacts?: Artifact[];
}

interface Artifact {
  id: string;
  type: 'dashboard' | 'analysis' | 'chart';
  title: string;
  data: any;
}

// src/components/chat/ChatInput.tsx
interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
}
```

#### Features à Implémenter
- **Auto-resize textarea** : Expansion automatique jusqu'à 5 lignes
- **Send on Enter** : Envoyer avec Entrée, nouvelle ligne avec Shift+Entrée
- **Message History** : Navigation avec flèches haut/bas
- **Typing Indicator** : Animation pendant que l'agent "réfléchit"
- **Mock Streaming** : Simulation de streaming pour tester l'UI

---

### ⏳ PHASE 1.3: Split view Chat + Preview
**Durée estimée**: 1 session  
**Dépendance**: PHASE 1.2 complétée

#### Composants à Créer
1. **SplitLayout** - Layout avec divider resizable
2. **PreviewPanel** - Panel de prévisualisation
3. **ResizeHandle** - Poignée de redimensionnement

#### Spécifications Techniques
```typescript
// src/components/layout/SplitLayout.tsx
interface SplitLayoutProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  defaultSplit?: number; // 50 par défaut
  minLeftWidth?: number; // 300px par défaut
  minRightWidth?: number; // 300px par défaut
}
```

#### Dépendances
```bash
npm install react-resizable-panels
```

#### Features
- **Resizable Divider** : Redimensionnement horizontal
- **Panel Toggle** : Boutons pour maximiser chaque panel
- **Responsive** : Collapse automatique sur mobile
- **Persistence** : Sauvegarder la taille préférée en localStorage

---

## 🛠️ Setup Technique

### 1. Préparation Environnement
```bash
# Démarrer depuis app-ui/
cd /data/local-package-v6/frontend/app-ui

# Vérifier que Wasp fonctionne
cd app && wasp --version

# Installer les dépendances shadcn/ui
npx shadcn-ui@latest init
```

### 2. Configuration shadcn/ui
```bash
# Installer les composants de base
npx shadcn-ui@latest add button
npx shadcn-ui@latest add input
npx shadcn-ui@latest add sheet
npx shadcn-ui@latest add separator
npx shadcn-ui@latest add scroll-area
npx shadcn-ui@latest add textarea
npx shadcn-ui@latest add avatar

# Installer Lucide Icons
npm install lucide-react
```

### 3. Structure des Fichiers
```
app/src/
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── SplitLayout.tsx
│   ├── chat/
│   │   ├── ChatInterface.tsx
│   │   ├── MessageList.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── ChatInput.tsx
│   │   └── TypingIndicator.tsx
│   └── ui/ (shadcn components)
├── hooks/
│   ├── useChat.ts
│   ├── useLocalStorage.ts
│   └── useResizePanel.ts
├── types/
│   ├── chat.ts
│   └── layout.ts
└── pages/
    ├── MainPage.tsx (page principale avec chat)
    └── ...
```

## 🎨 Design System

### Couleurs (Tailwind)
```css
/* Theme Data Analyst Copilot */
:root {
  --primary: #2563eb; /* Blue-600 */
  --primary-foreground: #ffffff;
  --secondary: #f1f5f9; /* Slate-100 */
  --accent: #0ea5e9; /* Sky-500 */
  --muted: #64748b; /* Slate-500 */
  --border: #e2e8f0; /* Slate-200 */
}
```

### Typography
- **Headings**: Inter font family
- **Body**: Inter font family
- **Code**: JetBrains Mono

### Spacing
- **Sidebar Width**: 280px (expanded), 64px (collapsed)
- **Chat Padding**: 16px
- **Message Spacing**: 12px
- **Border Radius**: 8px (components), 12px (cards)

## 🧪 Testing Strategy

### 1. Component Testing
```typescript
// tests/components/ChatInterface.test.tsx
describe('ChatInterface', () => {
  it('should send message on Enter key', () => {});
  it('should expand textarea on content', () => {});
  it('should show typing indicator', () => {});
});
```

### 2. Integration Testing
```typescript
// tests/integration/Layout.test.tsx
describe('Layout Integration', () => {
  it('should toggle sidebar on mobile', () => {});
  it('should resize split panels', () => {});
  it('should persist panel sizes', () => {});
});
```

### 3. Visual Testing
- **Storybook** : Composants isolés
- **Chromatic** : Visual regression testing
- **Responsive** : Tests sur différentes tailles d'écran

## 📝 Prompts Windsurf Recommandés

### Pour PHASE 1.1
```
Create AppLayout component with collapsible sidebar using shadcn/ui.
Include navigation items: New Insights, Home, Projects, Team.
Add sections: Dashboards, Analysis, Knowledge.
Make it responsive (mobile: drawer, desktop: fixed sidebar).
Use Lucide icons and follow modern SaaS design patterns.
```

### Pour PHASE 1.2
```
Create ChatInterface component with:
- Auto-resizing textarea input at bottom
- Message list (user/assistant bubbles)
- Typing indicator with animation
- Mock streaming effect for testing
Use shadcn/ui components and Tailwind CSS.
Follow Claude/ChatGPT design patterns.
```

### Pour PHASE 1.3
```
Create split-view layout with resizable divider using react-resizable-panels.
Left: ChatInterface, Right: Preview panel (placeholder).
Add toggle buttons to maximize either panel.
Make it responsive with mobile collapse.
Persist panel sizes in localStorage.
```

## ✅ Definition of Done

### PHASE 1.1 ✅
- [ ] AppLayout component créé et fonctionnel
- [ ] Sidebar avec navigation et sections
- [ ] Responsive design (desktop/tablet/mobile)
- [ ] Tests unitaires passent
- [ ] Storybook stories créées

### PHASE 1.2 ✅
- [ ] ChatInterface avec messages bubbles
- [ ] Auto-resize textarea
- [ ] Typing indicator animé
- [ ] Mock streaming fonctionnel
- [ ] Tests d'interaction passent

### PHASE 1.3 ✅
- [ ] Split layout avec resizable divider
- [ ] Panel toggle fonctionnel
- [ ] Responsive behavior correct
- [ ] Persistence localStorage
- [ ] Tests d'intégration passent

## 🚀 Commandes Utiles

```bash
# Développement
make dev-frontend          # Start Wasp dev server
cd app && wasp start      # Alternative directe

# Tests
npm test                  # Run tests
npm run storybook        # Start Storybook

# Build
cd app && wasp build     # Production build

# Validation
make validate            # Validate setup
```

---

**Ready to start PHASE 1.1!** 🎯  
**Next**: Créer le composant AppLayout avec sidebar collapsible
