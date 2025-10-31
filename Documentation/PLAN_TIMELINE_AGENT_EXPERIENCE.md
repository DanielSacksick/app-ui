# 🎯 Plan d'Amélioration : Timeline Agent Experience (Style Windsurf/Cursor)

## 📊 Analyse de l'État Actuel

### ✅ Ce qui fonctionne parfaitement
1. **Markdown rendering** : MessageContent.tsx avec react-markdown + syntax highlighting
2. **Tool executions accordion** : ToolExecutionsBar avec statistiques et détails expandables
3. **Thinking indicator** : ThinkingIndicator.tsx discret et collapsible
4. **Streaming SSE** : useChatV4.ts gère correctement les événements (token, thinking, tool_start, tool_result)
5. **Style visuel** : Design harmonisé avec ChatGPT/Claude (pas d'avatars, bulles propres)

### ❌ Ce qui manque pour l'expérience Timeline
1. **Ordre chronologique des événements** : Actuellement tout est groupé par message, pas par étape temporelle
2. **Granularité des étapes** : Chaque action de l'agent devrait être une étape visible et expandable
3. **Format visuel timeline** : Pas de rail vertical avec dots pour montrer la progression
4. **Événements intermédiaires** : Les étapes "Analyzing results...", "Building Dashboard..." ne sont pas visibles
5. **Contexte de chaque étape** : Manque de métadonnées (durée, timestamp, statut)

---

## 🏗️ Architecture Proposée : Système d'Événements Timeline

### 1. **Nouveau Type : TimelineEvent**

```typescript
// app/src/client/hooks/useTimelineEvents.ts

export type TimelineEventType = 
  | 'user_message'
  | 'thinking'
  | 'reasoning'
  | 'tool_start'
  | 'tool_result'
  | 'tool_error'
  | 'status_update'
  | 'token_stream'
  | 'assistant_message'
  | 'done';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  timestamp: Date;
  data: any;
  meta?: {
    tool?: string;
    duration?: number;
    status?: 'running' | 'completed' | 'error';
    runId?: string;
  };
  isExpandable: boolean;
  isExpanded?: boolean;
  parentMessageId?: string;
}

export interface TimelineMessage extends ChatMessage {
  events: TimelineEvent[];
}
```

### 2. **Hook : useTimelineEvents**

Transforme les messages SSE en événements timeline chronologiques :

```typescript
// app/src/client/hooks/useTimelineEvents.ts

export const useTimelineEvents = (messages: ChatMessage[]) => {
  const [timelineMessages, setTimelineMessages] = useState<TimelineMessage[]>([]);

  useEffect(() => {
    const transformed = messages.map(msg => {
      const events: TimelineEvent[] = [];
      
      if (msg.role === 'user') {
        events.push({
          id: nanoid(),
          type: 'user_message',
          timestamp: msg.timestamp,
          data: msg.content,
          isExpandable: false,
        });
      } else {
        // Thinking event
        if (msg.thinking) {
          events.push({
            id: nanoid(),
            type: 'thinking',
            timestamp: msg.timestamp,
            data: msg.thinking,
            meta: { status: 'running' },
            isExpandable: !!msg.reasoning,
          });
        }

        // Tool calls as separate events
        if (msg.toolCalls) {
          msg.toolCalls.forEach(tool => {
            events.push({
              id: tool.id,
              type: tool.status === 'error' ? 'tool_error' : 'tool_result',
              timestamp: msg.timestamp,
              data: tool,
              meta: {
                tool: tool.name,
                status: tool.status,
              },
              isExpandable: true,
            });
          });
        }

        // Assistant message content
        if (msg.content) {
          events.push({
            id: nanoid(),
            type: 'assistant_message',
            timestamp: msg.timestamp,
            data: msg.content,
            isExpandable: false,
          });
        }
      }

      return {
        ...msg,
        events,
      };
    });

    setTimelineMessages(transformed);
  }, [messages]);

  return timelineMessages;
};
```

### 3. **Composant : TimelineView**

Affichage chronologique avec rail vertical et dots :

```typescript
// app/src/components/ui/TimelineView.tsx

interface TimelineViewProps {
  messages: TimelineMessage[];
  className?: string;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ messages, className }) => {
  return (
    <div className={`relative ${className}`}>
      {/* Rail vertical */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200" />

      {messages.map((message, msgIndex) => (
        <div key={message.id} className="relative">
          {message.events.map((event, eventIndex) => (
            <TimelineEventItem
              key={event.id}
              event={event}
              isLast={msgIndex === messages.length - 1 && eventIndex === message.events.length - 1}
            />
          ))}
        </div>
      ))}
    </div>
  );
};
```

### 4. **Composant : TimelineEventItem**

Chaque étape individuelle avec dot, label et détails expandables :

```typescript
// app/src/components/ui/TimelineEventItem.tsx

interface TimelineEventItemProps {
  event: TimelineEvent;
  isLast: boolean;
}

export const TimelineEventItem: React.FC<TimelineEventItemProps> = ({ event, isLast }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getEventIcon = () => {
    switch (event.type) {
      case 'thinking':
        return <Loader2 className="h-3 w-3 animate-spin text-blue-500" />;
      case 'tool_start':
        return <Zap className="h-3 w-3 text-yellow-500" />;
      case 'tool_result':
        return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'tool_error':
        return <XCircle className="h-3 w-3 text-red-500" />;
      default:
        return <div className="w-3 h-3 rounded-full bg-gray-400" />;
    }
  };

  const getEventLabel = () => {
    switch (event.type) {
      case 'thinking':
        return 'Thinking...';
      case 'tool_start':
        return `Using "${event.meta?.tool}" tool`;
      case 'tool_result':
        return `Completed "${event.meta?.tool}"`;
      case 'tool_error':
        return `Error in "${event.meta?.tool}"`;
      case 'assistant_message':
        return 'Response';
      default:
        return event.type;
    }
  };

  return (
    <div className="relative pl-12 pb-6">
      {/* Dot sur le rail */}
      <div className="absolute left-[13px] top-1 z-10 bg-white p-0.5">
        {getEventIcon()}
      </div>

      {/* Contenu de l'événement */}
      <div className="space-y-2">
        {/* Label principal */}
        <div
          className={`flex items-center gap-2 text-sm font-medium text-gray-700 ${
            event.isExpandable ? 'cursor-pointer hover:text-gray-900' : ''
          }`}
          onClick={() => event.isExpandable && setIsExpanded(!isExpanded)}
        >
          <span>{getEventLabel()}</span>
          {event.isExpandable && (
            isExpanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />
          )}
          {event.meta?.duration && (
            <span className="text-xs text-gray-400">
              ({event.meta.duration.toFixed(2)}s)
            </span>
          )}
        </div>

        {/* Détails expandables */}
        {isExpanded && event.isExpandable && (
          <div className="mt-2 p-3 bg-gray-50 border border-gray-200 rounded-lg">
            {event.type === 'tool_result' && (
              <ToolRunDetails toolCall={event.data} />
            )}
            {event.type === 'thinking' && event.data.reasoning && (
              <div className="text-sm text-gray-700 whitespace-pre-wrap">
                {event.data.reasoning}
              </div>
            )}
          </div>
        )}

        {/* Contenu du message assistant */}
        {event.type === 'assistant_message' && (
          <MessageContent content={event.data} />
        )}
      </div>
    </div>
  );
};
```

---

## 🔧 Modifications Nécessaires

### Phase 1 : Backend (app-v4) - Enrichir les Événements SSE

**Fichier : `/data/local-package-v6/frontend/app-v4/api/routers/chat.py`**

```python
# Ajouter des événements intermédiaires plus granulaires

async def run_agent_with_timeline(req: RunRequest):
    """Agent runner avec événements timeline détaillés"""
    run_id = str(uuid.uuid4())
    
    # Événement : Début de réflexion
    yield {
        "type": "thinking",
        "data": "Analyzing your request...",
        "meta": {
            "run_id": run_id,
            "timestamp": time.time()
        }
    }
    
    # Événement : Début d'utilisation d'un outil
    yield {
        "type": "tool_start",
        "data": {
            "tool": "execute_sql",
            "description": "Querying database..."
        },
        "meta": {
            "run_id": run_id,
            "tool": "execute_sql",
            "timestamp": time.time()
        }
    }
    
    # Exécution de l'outil
    tool_start = time.time()
    result = await execute_tool(...)
    tool_duration = time.time() - tool_start
    
    # Événement : Résultat de l'outil
    yield {
        "type": "tool_result",
        "data": {
            "tool": "execute_sql",
            "result": result
        },
        "meta": {
            "run_id": run_id,
            "tool": "execute_sql",
            "duration": tool_duration,
            "timestamp": time.time()
        }
    }
    
    # Événement : Analyse des résultats
    yield {
        "type": "status_update",
        "data": "Analyzing results...",
        "meta": {
            "run_id": run_id,
            "timestamp": time.time()
        }
    }
    
    # Événement : Construction d'artefact
    yield {
        "type": "status_update",
        "data": "Building Dashboard 'Sales Report'...",
        "meta": {
            "run_id": run_id,
            "artifact_type": "dashboard",
            "artifact_name": "Sales Report",
            "timestamp": time.time()
        }
    }
```

### Phase 2 : Frontend - Intégrer useTimelineEvents dans useChatV4

**Fichier : `app/src/client/hooks/useChatV4.ts`**

```typescript
// Ajouter support pour status_update events

case 'status_update':
  // Créer un événement timeline pour chaque status update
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

### Phase 3 : ChatInterface - Toggle Chat/Timeline

**Fichier : `app/src/data-analyst/components/ChatInterface.tsx`**

```typescript
const [viewMode, setViewMode] = useState<'chat' | 'timeline'>('chat');
const timelineMessages = useTimelineEvents(messages);

// Dans le header
<Button
  variant="ghost"
  size="sm"
  onClick={() => setViewMode(viewMode === 'chat' ? 'timeline' : 'chat')}
  className="ml-auto"
>
  {viewMode === 'chat' ? <List className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
  <span className="ml-2">{viewMode === 'chat' ? 'Timeline' : 'Chat'}</span>
</Button>

// Dans le corps
{viewMode === 'timeline' ? (
  <TimelineView messages={timelineMessages} />
) : (
  // Rendu chat actuel
)}
```

---

## 🎨 Améliorations UX Supplémentaires

### 1. **Timestamps Relatifs**
```typescript
// app/src/utils/timeUtils.ts
export const getRelativeTime = (timestamp: Date) => {
  const now = new Date();
  const diff = now.getTime() - timestamp.getTime();
  
  if (diff < 1000) return 'just now';
  if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  return `${Math.floor(diff / 3600000)}h ago`;
};
```

### 2. **Durée des Outils**
Afficher la durée d'exécution de chaque outil dans le badge :
```typescript
<Badge variant="outline" className="text-xs">
  {tool.name} • {tool.duration?.toFixed(2)}s
</Badge>
```

### 3. **Filtres Timeline**
Permettre de filtrer les événements par type :
```typescript
const [eventFilter, setEventFilter] = useState<TimelineEventType[]>([]);

// Filtrer les événements
const filteredEvents = events.filter(e => 
  eventFilter.length === 0 || eventFilter.includes(e.type)
);
```

### 4. **Animations Smooth**
```css
/* app/src/styles/timeline.css */
.timeline-event {
  animation: slideInLeft 0.3s ease-out;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
```

---

## 📋 Roadmap d'Implémentation

### Sprint 1 : Backend Events (2-3 sessions)
- [ ] Enrichir `chat.py` avec événements `status_update`
- [ ] Ajouter métadonnées (duration, timestamps) à tous les événements
- [ ] Tester streaming avec événements granulaires
- [ ] Documenter format des événements

### Sprint 2 : Frontend Timeline Core (3-4 sessions)
- [ ] Créer `useTimelineEvents.ts` hook
- [ ] Implémenter `TimelineView.tsx` component
- [ ] Implémenter `TimelineEventItem.tsx` component
- [ ] Intégrer dans `ChatInterface.tsx` avec toggle

### Sprint 3 : UX Polish (2-3 sessions)
- [ ] Ajouter timestamps relatifs
- [ ] Implémenter filtres d'événements
- [ ] Animations et transitions smooth
- [ ] Tests utilisateurs et ajustements

### Sprint 4 : Multi-Agent Support (2-3 sessions)
- [ ] Adapter pour plusieurs agents simultanés
- [ ] Grouper événements par agent
- [ ] Couleurs distinctes par agent
- [ ] Tests d'intégration

---

## 🔍 Critères de Succès

### Fonctionnels
- ✅ Chaque étape de l'agent est visible chronologiquement
- ✅ Format "Thinking... → Used tool → Analyzing... → Building..." respecté
- ✅ Chaque étape est expandable pour voir les détails
- ✅ Toggle fluide entre vue Chat et Timeline
- ✅ Zéro régression sur l'expérience Chat actuelle

### Techniques
- ✅ Code modulaire (SOLID, DRY)
- ✅ Types TypeScript complets
- ✅ Performance optimale (pas de re-renders inutiles)
- ✅ Accessibilité clavier complète
- ✅ Tests unitaires pour hooks et composants

### UX
- ✅ Design cohérent avec l'existant
- ✅ Animations smooth et non-intrusives
- ✅ Responsive mobile/desktop
- ✅ Feedback visuel immédiat sur chaque action

---

## 🚀 Quick Wins Immédiats

### 1. Ajouter `status_update` events dans l'agent actuel
**Impact** : Haute | **Effort** : Faible (1h)

```python
# Dans agents/postgres_enhanced/agent.py
yield {
    "type": "status_update",
    "data": "Analyzing query structure...",
    "meta": {"timestamp": time.time()}
}
```

### 2. Créer composant `TimelineEventBadge`
**Impact** : Moyenne | **Effort** : Faible (30min)

```typescript
// Afficher chaque événement comme un badge dans le chat actuel
<div className="flex flex-wrap gap-2 mb-2">
  {message.statusUpdates?.map(status => (
    <Badge key={status.id} variant="secondary">
      {status.text}
    </Badge>
  ))}
</div>
```

### 3. Ajouter durée aux tool calls
**Impact** : Moyenne | **Effort** : Faible (30min)

Calculer et afficher la durée d'exécution de chaque outil.

---

## 📚 Ressources et Références

### Inspiration Design
- **Cursor IDE** : Timeline avec dots et rail vertical
- **Windsurf** : Événements expandables avec métadonnées
- **GitHub Actions** : Logs structurés avec timestamps

### Librairies Utiles
- `date-fns` : Manipulation de dates et timestamps relatifs
- `framer-motion` : Animations React performantes
- `react-virtualized` : Optimisation pour longues timelines

### Documentation
- [SSE Specification](https://html.spec.whatwg.org/multipage/server-sent-events.html)
- [React Performance Optimization](https://react.dev/learn/render-and-commit)
- [Accessibility Guidelines](https://www.w3.org/WAI/ARIA/apg/)

---

## ✅ Validation et Tests

### Tests Unitaires
```typescript
// __tests__/useTimelineEvents.test.ts
describe('useTimelineEvents', () => {
  it('should transform chat messages into timeline events', () => {
    const messages = [/* mock messages */];
    const { result } = renderHook(() => useTimelineEvents(messages));
    
    expect(result.current).toHaveLength(messages.length);
    expect(result.current[0].events).toBeDefined();
  });
});
```

### Tests d'Intégration
```typescript
// __tests__/TimelineView.integration.test.tsx
describe('TimelineView Integration', () => {
  it('should display all events in chronological order', () => {
    render(<TimelineView messages={mockTimelineMessages} />);
    
    const events = screen.getAllByRole('listitem');
    expect(events).toHaveLength(expectedEventCount);
  });
});
```

### Tests E2E
```typescript
// e2e/timeline.spec.ts
test('should toggle between chat and timeline views', async ({ page }) => {
  await page.goto('/insights');
  await page.click('[data-testid="toggle-timeline"]');
  
  await expect(page.locator('.timeline-view')).toBeVisible();
});
```

---

## 🎯 Conclusion

Cette architecture permet de :

1. **Préserver l'existant** : Zéro régression sur le chat actuel
2. **Ajouter la timeline** : Vue chronologique granulaire des actions de l'agent
3. **Rester modulaire** : Composants réutilisables et testables
4. **Être extensible** : Support multi-agents et nouveaux types d'événements
5. **Optimiser la performance** : Hooks optimisés et virtualisation si nécessaire

**Prochaine étape recommandée** : Commencer par Sprint 1 (Backend Events) pour enrichir les événements SSE avec les métadonnées nécessaires.
