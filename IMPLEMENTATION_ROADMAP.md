# 🗺️ Roadmap d'Implémentation : Timeline Agent Experience

## 📊 Vue d'Ensemble

Ce document consolide les deux plans (v1 et v2) et propose une roadmap pragmatique pour implémenter l'expérience timeline style Windsurf/Cursor.

---

## 🎯 Décision Architecturale : Approche Hybride

Après analyse approfondie, nous recommandons une **approche hybride** combinant le meilleur des deux plans :

### Plan v1 : Timeline View (Pour plus tard)
- Architecture complète avec rail vertical et dots
- Vue séparée avec toggle Chat/Timeline
- **Avantage** : Expérience visuelle distinctive
- **Inconvénient** : Temps de développement long (10-12 sessions)

### Plan v2 : Expanded Steps (Recommandé pour démarrer)
- Extension du design actuel
- Réutilisation des composants existants
- **Avantage** : Rapide, cohérent, zéro régression
- **Inconvénient** : Moins visuel que v1

### ✅ Approche Hybride Recommandée

**Phase 1 (Immédiat)** : Implémenter Plan v2 (Expanded Steps)
- Quick wins en 1h
- 3 sprints en 5-8 sessions
- Fonctionnel et cohérent rapidement

**Phase 2 (Futur)** : Ajouter Plan v1 (Timeline View) comme option
- Une fois v2 stable et validé
- Timeline View comme vue alternative
- Toggle à 3 états : Compact / Expanded / Timeline

---

## 🚀 Phase 1 : Expanded Steps (Priorité Immédiate)

### Objectif
Permettre aux utilisateurs de voir chaque étape de l'agent chronologiquement, en réutilisant le design actuel.

### Sprint 0 : Foundation & Quick Wins (2 heures)

#### Tâche 0.0 : Créer Design Tokens Centralisés (30min)
**Objectif** : Centraliser tous les tokens de design pour garantir la cohérence

```typescript
// /data/local-package-v6/frontend/app-ui/app/src/config/designTokens.ts

export const colors = {
  userMessage: {
    bg: '#f3f6ff',
    border: 'border-blue-100',
    text: 'text-gray-900'
  },
  status: {
    success: { text: 'text-green-600', bg: 'bg-green-50', icon: 'text-green-500' },
    error: { text: 'text-red-600', bg: 'bg-red-50', icon: 'text-red-500' },
    running: { text: 'text-blue-500', bg: 'bg-blue-50', icon: 'text-blue-500' }
  },
  text: {
    primary: 'text-gray-900',
    secondary: 'text-gray-700',
    tertiary: 'text-gray-600',
    muted: 'text-gray-400'
  }
  // ... voir détails complets dans le fichier
};

export const spacing = {
  message: 'mb-6',
  section: 'mb-4',
  compact: 'mb-3',
  gap: 'gap-2'
};

export const typography = {
  sizes: {
    xs: 'text-xs',
    sm: 'text-sm',
    base: 'text-[15px]',
    lg: 'text-lg'
  }
};

export const animations = {
  fadeIn: 'animate-in fade-in slide-in-from-bottom-2 duration-300',
  transition: 'transition-colors duration-200'
};
```

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-ui/app/src/config/designTokens.ts`
- `/data/local-package-v6/frontend/app-ui/app/src/config/agentStepTokens.ts` (tokens spécifiques aux étapes)

**Bénéfices** :
- ✅ Cohérence garantie à 100%
- ✅ Maintenance simplifiée (un seul endroit à modifier)
- ✅ Réutilisation facile dans tous les composants
- ✅ Type-safe avec TypeScript
- ✅ Documentation intégrée

**Utilisation dans les composants** :
```typescript
import { colors, spacing, animations } from '@/config/designTokens';

<div className={`${colors.status.running.bg} ${spacing.compact} ${animations.fadeIn}`}>
  <Loader2 className={colors.status.running.icon} />
</div>
```

---

#### Quick Win 1 : Status Updates Backend (30min)
```python
# /data/local-package-v6/frontend/app-v4/agents/postgres_enhanced/agent.py

async def run(req: RunRequest):
    # Ajouter des status_update events
    yield {"type": "status_update", "data": "Analyzing your request..."}
    yield {"type": "status_update", "data": "Determining which tools to use..."}
    yield {"type": "status_update", "data": "Analyzing query results..."}
    yield {"type": "status_update", "data": "Building Dashboard 'Sales Report'..."}
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-v4/agents/postgres_enhanced/agent.py`

**Test** :
```bash
cd /data/local-package-v6/frontend/app-v4
make dev
# Tester avec curl ou frontend
```

---

#### Quick Win 2 : Afficher Status Updates Frontend (20min)
```typescript
// /data/local-package-v6/frontend/app-ui/app/src/client/hooks/useChatV4.ts

case 'status_update':
  return {
    ...msg,
    statusUpdates: [
      ...(msg.statusUpdates || []),
      {
        id: nanoid(),
        text: event.data,
        timestamp: new Date()
      }
    ]
  };
```

```typescript
// /data/local-package-v6/frontend/app-ui/app/src/data-analyst/components/ChatInterface.tsx

{/* Après ThinkingIndicator, avant ToolExecutionsBar */}
{message.statusUpdates?.map(status => (
  <div key={status.id} className="flex items-center gap-2 text-sm text-gray-600 mb-2">
    <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
    <span>{status.text}</span>
  </div>
))}
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-ui/app/src/client/hooks/useChatV4.ts`
- `/data/local-package-v6/frontend/app-ui/app/src/data-analyst/components/ChatInterface.tsx`

---

#### Quick Win 3 : Durée des Tool Calls (10min)
```typescript
// Dans ToolRunRow, ajouter affichage de la durée
{toolCall.meta?.duration && (
  <span className="text-xs text-gray-400 ml-2">
    ({toolCall.meta.duration.toFixed(2)}s)
  </span>
)}
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-ui/app/src/data-analyst/components/ChatInterface.tsx` (ligne ~224)

---

### Sprint 1 : Backend Events Enrichis (1-2 sessions)

#### Tâche 1.1 : Structurer les événements SSE
**Objectif** : Format cohérent avec métadonnées complètes

```python
# Format standard pour tous les événements
{
    "type": "status_update" | "thinking" | "tool_start" | "tool_result",
    "data": {...},
    "meta": {
        "timestamp": float,
        "run_id": str,
        "tool": str (optionnel),
        "duration": float (optionnel),
        "artifact_type": str (optionnel),
        "artifact_name": str (optionnel)
    }
}
```

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-v4/services/schemas/events.py`

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-v4/agents/postgres_enhanced/agent.py`

---

#### Tâche 1.2 : Ajouter événements granulaires
**Objectif** : Événement pour chaque action significative

**Événements à ajouter** :
1. Avant analyse de la requête
2. Avant sélection des outils
3. Avant chaque appel d'outil
4. Après chaque résultat d'outil
5. Avant construction d'artefacts
6. Avant génération de la réponse

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-v4/agents/postgres_enhanced/agent.py`

---

#### Tâche 1.3 : Documentation des événements
**Objectif** : Guide de référence pour les développeurs

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-v4/docs/EVENT_FORMAT.md`

**Contenu** :
- Liste complète des types d'événements
- Structure des métadonnées
- Exemples pour chaque type
- Bonnes pratiques

---

### Sprint 2 : Frontend Integration (2-3 sessions)

#### Tâche 2.1 : Étendre ChatMessage interface
```typescript
// /data/local-package-v6/frontend/app-ui/app/src/client/hooks/useChatV4.ts

export interface StatusUpdate {
  id: string;
  text: string;
  timestamp: Date;
  meta?: Record<string, any>;
}

export interface AgentStep {
  id: string;
  type: 'thinking' | 'tool_start' | 'tool_result' | 'status' | 'reasoning';
  timestamp: Date;
  data: any;
  meta?: {
    tool?: string;
    duration?: number;
    status?: 'running' | 'completed' | 'error';
  };
}

export interface ChatMessage {
  // ... existant
  statusUpdates?: StatusUpdate[];
  steps?: AgentStep[];
}
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-ui/app/src/client/hooks/useChatV4.ts`

---

#### Tâche 2.2 : Créer useExpandedSteps hook
```typescript
// /data/local-package-v6/frontend/app-ui/app/src/client/hooks/useExpandedSteps.ts

export const useExpandedSteps = (messages: ChatMessage[]): ChatMessage[] => {
  return messages.map(msg => {
    if (msg.role === 'user') return msg;
    
    const steps: AgentStep[] = [];
    
    // Construire chronologiquement
    if (msg.thinking) steps.push({...});
    if (msg.statusUpdates) msg.statusUpdates.forEach(...);
    if (msg.toolCalls) msg.toolCalls.forEach(...);
    
    steps.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    return { ...msg, steps };
  });
};
```

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-ui/app/src/client/hooks/useExpandedSteps.ts`

---

#### Tâche 2.3 : Support status_update dans useChatV4
**Objectif** : Capturer et stocker les status updates

```typescript
case 'status_update':
  return {
    ...msg,
    statusUpdates: [
      ...(msg.statusUpdates || []),
      {
        id: nanoid(),
        text: event.data,
        timestamp: new Date(),
        meta: event.meta
      }
    ]
  };
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-ui/app/src/client/hooks/useChatV4.ts` (ligne ~156)

---

#### Tâche 2.4 : Créer StatusUpdateBadge component
```typescript
// /data/local-package-v6/frontend/app-ui/app/src/components/ui/StatusUpdateBadge.tsx

interface StatusUpdateBadgeProps {
  text: string;
  timestamp?: Date;
  className?: string;
}

export const StatusUpdateBadge: React.FC<StatusUpdateBadgeProps> = ({ 
  text, 
  timestamp, 
  className 
}) => {
  return (
    <div className={`flex items-center gap-2 text-sm text-gray-600 ${className}`}>
      <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
      <span>{text}</span>
      {timestamp && (
        <span className="text-xs text-gray-400">
          {formatRelativeTime(timestamp)}
        </span>
      )}
    </div>
  );
};
```

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-ui/app/src/components/ui/StatusUpdateBadge.tsx`

---

### Sprint 3 : Expanded Steps UI (2-3 sessions)

#### Tâche 3.1 : Créer ExpandedStepsView component
```typescript
// /data/local-package-v6/frontend/app-ui/app/src/components/ui/ExpandedStepsView.tsx

interface ExpandedStepsViewProps {
  message: ChatMessage;
  className?: string;
}

export const ExpandedStepsView: React.FC<ExpandedStepsViewProps> = ({ 
  message, 
  className 
}) => {
  if (!message.steps || message.steps.length === 0) {
    return <MessageContent content={message.content} />;
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {message.steps.map((step) => (
        <div key={step.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
          {/* Rendu selon le type */}
        </div>
      ))}
      
      {/* Message final */}
      {message.content && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <MessageContent content={message.content} />
        </div>
      )}
    </div>
  );
};
```

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-ui/app/src/components/ui/ExpandedStepsView.tsx`

---

#### Tâche 3.2 : Ajouter toggle dans ChatInterface
```typescript
const [showExpandedSteps, setShowExpandedSteps] = useState(false);
const messagesWithSteps = useExpandedSteps(messages);

// Bouton toggle (dans le header ou au-dessus des messages)
<Button
  variant="ghost"
  size="sm"
  onClick={() => setShowExpandedSteps(!showExpandedSteps)}
  className="mb-4"
>
  {showExpandedSteps ? (
    <>
      <MessageSquare className="h-4 w-4 mr-2" />
      Compact View
    </>
  ) : (
    <>
      <List className="h-4 w-4 mr-2" />
      Expanded Steps
    </>
  )}
</Button>
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-ui/app/src/data-analyst/components/ChatInterface.tsx`

---

#### Tâche 3.3 : Intégrer dans le rendu des messages
```typescript
{message.role === 'assistant' && (
  <div className="max-w-full">
    {showExpandedSteps && message.steps ? (
      <ExpandedStepsView message={message} />
    ) : (
      <>
        {/* Rendu actuel */}
        {message.thinking && <ThinkingIndicator ... />}
        {message.toolCalls && <ToolExecutionsBar ... />}
        {message.content && <MessageContent ... />}
        {message.sources && <SourcesSection ... />}
      </>
    )}
  </div>
)}
```

**Fichiers à modifier** :
- `/data/local-package-v6/frontend/app-ui/app/src/data-analyst/components/ChatInterface.tsx` (ligne ~640)

---

#### Tâche 3.4 : Créer StepsSummary component (optionnel)
```typescript
// /data/local-package-v6/frontend/app-ui/app/src/components/ui/StepsSummary.tsx

interface StepsSummaryProps {
  steps: AgentStep[];
  onToggle: () => void;
  isExpanded: boolean;
}

export const StepsSummary: React.FC<StepsSummaryProps> = ({ 
  steps, 
  onToggle, 
  isExpanded 
}) => {
  const stats = {
    thinking: steps.filter(s => s.type === 'thinking').length,
    tools: steps.filter(s => s.type === 'tool_result').length,
    status: steps.filter(s => s.type === 'status').length,
  };

  return (
    <div 
      className="flex items-center gap-2 text-xs text-gray-500 cursor-pointer hover:text-gray-700 mb-2"
      onClick={onToggle}
    >
      {isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
      <span>
        {stats.thinking > 0 && `${stats.thinking} thinking • `}
        {stats.tools > 0 && `${stats.tools} tools • `}
        {stats.status > 0 && `${stats.status} steps`}
      </span>
    </div>
  );
};
```

**Fichiers à créer** :
- `/data/local-package-v6/frontend/app-ui/app/src/components/ui/StepsSummary.tsx`

---

## 📅 Timeline Détaillée

### Semaine 1 : Foundation

| Jour | Tâches | Durée | Fichiers |
|------|--------|-------|----------|
| **Lundi** | Tâche 0.0 : Design Tokens | 30min | `designTokens.ts`, `agentStepTokens.ts` |
| **Lundi** | Quick Win 1-3 | 1h30 | `agent.py`, `useChatV4.ts`, `ChatInterface.tsx` |
| **Lundi** | Sprint 1.1 | 2h | `events.py`, `agent.py` |
| **Mardi** | Sprint 1.2-1.3 | 2h | `agent.py`, `EVENT_FORMAT.md` |
| **Mercredi** | Sprint 2.1-2.2 | 3h | `useChatV4.ts`, `useExpandedSteps.ts` |

### Semaine 2 : Integration

| Jour | Tâches | Durée | Fichiers |
|------|--------|-------|----------|
| **Lundi** | Sprint 2.3-2.4 | 2h | `useChatV4.ts`, `StatusUpdateBadge.tsx` |
| **Mardi** | Sprint 3.1-3.2 | 3h | `ExpandedStepsView.tsx`, `ChatInterface.tsx` |
| **Mercredi** | Sprint 3.3-3.4 | 2h | `ChatInterface.tsx`, `StepsSummary.tsx` |
| **Jeudi** | Tests & Polish | 2h | Tests unitaires et E2E |

**Total** : ~17.5h sur 2 semaines (incluant Design Tokens)

---

## 🎯 Phase 2 : Timeline View (Futur)

Une fois Phase 1 stable et validée (après 2-3 semaines d'utilisation), implémenter le Plan v1 comme vue alternative.

### Objectifs Phase 2
- Rail vertical avec dots
- Vue timeline distincte
- Toggle à 3 états : Compact / Expanded / Timeline
- Animations et transitions avancées

### Estimation
- 4 sprints supplémentaires
- 10-12 sessions
- 3-4 semaines

---

## ✅ Checklist de Validation

### Phase 1 (Expanded Steps)

#### Sprint 0 : Foundation & Quick Wins
- [ ] Design Tokens centralisés créés (`designTokens.ts`, `agentStepTokens.ts`)
- [ ] Exports TypeScript type-safe configurés
- [ ] Status updates apparaissent dans le backend (logs)
- [ ] Status updates visibles dans le frontend
- [ ] Durée des tool calls affichée

#### Sprint 1 : Backend Events
- [ ] Format d'événements standardisé
- [ ] Événements granulaires pour chaque action
- [ ] Documentation EVENT_FORMAT.md complète
- [ ] Tests backend passent

#### Sprint 2 : Frontend Integration
- [ ] ChatMessage étendu avec statusUpdates et steps
- [ ] useExpandedSteps hook fonctionnel
- [ ] Support status_update dans useChatV4
- [ ] StatusUpdateBadge component créé
- [ ] Tests unitaires passent

#### Sprint 3 : Expanded Steps UI
- [ ] ExpandedStepsView component créé
- [ ] Toggle Compact/Expanded fonctionnel
- [ ] Intégration dans ChatInterface
- [ ] StepsSummary component (optionnel)
- [ ] Tests E2E passent
- [ ] Zéro régression sur vue compacte

---

## 🔧 Commandes Make à Ajouter

```makefile
# Makefile dans /data/local-package-v6/frontend/app-ui/

# Tests
test-expanded-steps:
	cd app && npm test -- useExpandedSteps

test-status-updates:
	cd app && npm test -- StatusUpdateBadge

# Développement
dev-with-agent:
	make dev-frontend & cd ../app-v4 && make dev

# Validation
validate-events:
	cd ../app-v4 && python -m pytest tests/test_events.py

# Documentation
docs-events:
	cd ../app-v4 && cat docs/EVENT_FORMAT.md
```

---

## 📚 Documentation à Créer

### 1. DESIGN_TOKENS.md
**Location** : `/data/local-package-v6/frontend/app-ui/docs/DESIGN_TOKENS.md`

**Contenu** :
- Guide d'utilisation des design tokens
- Palette de couleurs complète
- Espacements standards
- Typographie et tailles
- Animations et transitions
- Exemples d'utilisation dans les composants
- Bonnes pratiques de cohérence

**Structure des tokens** :
```typescript
// Exemple de structure
export const designTokens = {
  colors: {
    userMessage: {...},
    assistantMessage: {...},
    status: {...},
    text: {...},
    background: {...},
    border: {...},
    brand: {...}
  },
  spacing: {...},
  typography: {...},
  animations: {...},
  components: {
    message: {...},
    toolExecution: {...},
    statusUpdate: {...},
    thinking: {...}
  }
};
```

---

### 2. EVENT_FORMAT.md
**Location** : `/data/local-package-v6/frontend/app-v4/docs/EVENT_FORMAT.md`

**Contenu** :
- Types d'événements SSE
- Structure des métadonnées
- Exemples pour chaque type
- Bonnes pratiques

### 3. EXPANDED_STEPS_GUIDE.md
**Location** : `/data/local-package-v6/frontend/app-ui/docs/EXPANDED_STEPS_GUIDE.md`

**Contenu** :
- Architecture des composants
- Comment ajouter de nouveaux types d'étapes
- Guide de personnalisation
- Exemples d'utilisation

### 4. DESIGN_SYSTEM_MIGRATION.md
**Location** : `/data/local-package-v6/frontend/app-ui/docs/DESIGN_SYSTEM_MIGRATION.md`

**Contenu** :
- Guide de migration des composants existants vers les design tokens
- Checklist de migration
- Exemples avant/après
- Patterns de refactoring

---

## 🎯 Critères de Succès Globaux

### Fonctionnels
- ✅ Chaque étape de l'agent est visible chronologiquement
- ✅ Format "Thinking... → Status... → Tool... → Result" respecté
- ✅ Toggle fluide entre vue compacte et expanded
- ✅ Chaque étape est expandable pour voir les détails
- ✅ Zéro régression sur l'expérience actuelle

### Design
- ✅ Design Tokens centralisés utilisés dans tous les nouveaux composants
- ✅ Palette de couleurs identique à l'existant (via tokens)
- ✅ Espacements cohérents (mb-6, mb-4, mb-3, gap-2) (via tokens)
- ✅ Composants réutilisés (pas de duplication)
- ✅ Animations identiques (fade-in, slide-in) (via tokens)
- ✅ Patterns d'interaction identiques (chevrons, hover, keyboard)
- ✅ Type-safety complet sur les tokens

### Techniques
- ✅ Code modulaire (SOLID, DRY)
- ✅ Types TypeScript complets
- ✅ Hooks optimisés (pas de re-renders inutiles)
- ✅ Accessibilité clavier complète
- ✅ Tests unitaires et E2E passent
- ✅ Performance maintenue (< 100ms render time)

### UX
- ✅ Feedback visuel immédiat sur chaque action
- ✅ Responsive mobile/desktop
- ✅ Pas de flickering ou sauts visuels
- ✅ Transitions smooth
- ✅ États de chargement clairs

---

## 🚀 Prochaine Action Immédiate

**Commencer par Sprint 0 : Foundation & Quick Wins (2 heures)**

### Étape 0 : Design Tokens (30min - PRIORITÉ)
1. **Créer** `/data/local-package-v6/frontend/app-ui/app/src/config/designTokens.ts`
2. **Créer** `/data/local-package-v6/frontend/app-ui/app/src/config/agentStepTokens.ts`
3. **Documenter** les tokens dans `docs/DESIGN_TOKENS.md`

### Étape 1 : Quick Wins (1h30)
1. **Backend** : Ajouter 3-4 `status_update` events dans `agent.py`
2. **Frontend** : Afficher les status updates dans `ChatInterface.tsx` (utiliser les tokens)
3. **Polish** : Ajouter durée aux tool calls

**Commande pour démarrer** :
```bash
cd /data/local-package-v6/frontend/app-v4
# Éditer agents/postgres_enhanced/agent.py
# Ajouter les status_update events

cd /data/local-package-v6/frontend/app-ui
# Éditer app/src/client/hooks/useChatV4.ts
# Ajouter support status_update

# Tester
make dev-with-agent
```

---

**Status** : Roadmap complète prête pour implémentation  
**Dernière mise à jour** : 30/10/2025  
**Prochaine révision** : Après Sprint 1 (validation des événements backend)
