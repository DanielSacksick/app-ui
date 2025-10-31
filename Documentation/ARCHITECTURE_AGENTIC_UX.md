# 🏗️ Architecture - Expérience Agentique UX

## 📊 Vue d'Ensemble du Flux

```
┌─────────────────────────────────────────────────────────────┐
│                    UTILISATEUR                              │
│                         ↓                                   │
│              "Analyze sales by region"                      │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                  ChatInterface.tsx                          │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Landing Mode (no messages)                          │  │
│  │  - Large textarea                                    │  │
│  │  - Tools selector                                    │  │
│  │  - Suggestions                                       │  │
│  └──────────────────────────────────────────────────────┘  │
│                         ↓                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Chat Mode (messages exist)                          │  │
│  │  - User message (blue bubble)                        │  │
│  │  - Assistant response (markdown)                     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                   useChatV4 Hook                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  1. Add user message to state                        │  │
│  │  2. Create assistant placeholder                     │  │
│  │  3. Call agent API (SSE streaming)                   │  │
│  │  4. Parse SSE events                                 │  │
│  │  5. Update message state                             │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│              Agent app-v4 (FastAPI)                         │
│                   Port 8003                                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  SSE Events Stream:                                  │  │
│  │  1. thinking → "Analyzing your query..."            │  │
│  │  2. reasoning → "I will check schema first..."      │  │
│  │  3. tool_start → execute_sql                        │  │
│  │  4. tool_result → {...}                             │  │
│  │  5. token → "Here " "is " "the " "result..."        │  │
│  │  6. done → null                                      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────────────┐
│                  UI Components                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  ThinkingIndicator.tsx                               │  │
│  │  ⟳ Analyzing your query... [▶]                      │  │
│  │  (click to expand reasoning)                         │  │
│  └──────────────────────────────────────────────────────┘  │
│                         ↓                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  ToolExecutionsBar                                   │  │
│  │  Tool executions (2) ✓ 2 success [▶]               │  │
│  │  (click to expand details)                           │  │
│  └──────────────────────────────────────────────────────┘  │
│                         ↓                                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  MessageContent.tsx                                  │  │
│  │  # Sales Analysis                                    │  │
│  │                                                      │  │
│  │  Here are the results...                            │  │
│  │                                                      │  │
│  │  ```sql                                             │  │
│  │  SELECT * FROM sales...                             │  │
│  │  ```                                                │  │
│  │                                                      │  │
│  │  | Region | Sales |                                 │  │
│  │  |--------|-------|                                 │  │
│  │  | North  | $1.2M |                                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## 🔄 Cycle de Vie d'un Message

### Phase 1: Envoi du Message Utilisateur

```typescript
// 1. User types and presses Enter
onSubmit() {
  const userMessage = {
    id: nanoid(),
    content: "Analyze sales by region",
    role: 'user',
    timestamp: new Date()
  };
  
  setMessages(prev => [...prev, userMessage]);
  
  // 2. Create assistant placeholder
  const assistantMessage = {
    id: nanoid(),
    content: '',
    role: 'assistant',
    timestamp: new Date(),
    isStreaming: true
  };
  
  setMessages(prev => [...prev, assistantMessage]);
}
```

### Phase 2: Streaming SSE Events

```typescript
// 3. Parse SSE events
while (true) {
  const event = await readSSEEvent();
  
  switch (event.type) {
    case 'thinking':
      // Update message with thinking text
      updateMessage({ thinking: event.data });
      break;
      
    case 'reasoning':
      // Add reasoning details
      updateMessage({ reasoning: event.data });
      break;
      
    case 'tool_start':
      // Add tool to toolCalls array
      const newTool = {
        id: nanoid(),
        name: event.data.tool,
        status: 'running'
      };
      updateMessage({ 
        toolCalls: [...toolCalls, newTool] 
      });
      break;
      
    case 'tool_result':
      // Update tool status
      updateToolStatus(event.data.tool, 'completed', event.data);
      break;
      
    case 'token':
      // Append content token by token
      updateMessage({ 
        content: message.content + event.data 
      });
      break;
      
    case 'done':
      // Finish streaming
      updateMessage({ isStreaming: false });
      break;
  }
}
```

### Phase 3: Rendu UI

```tsx
// 4. Render message with components
<div className="message assistant">
  {/* Thinking indicator if present */}
  {message.thinking && (
    <ThinkingIndicator
      thinkingText={message.thinking}
      reasoning={message.reasoning}
    />
  )}
  
  {/* Tool executions if present */}
  {message.toolCalls?.length > 0 && (
    <ToolExecutionsBar allToolCalls={message.toolCalls} />
  )}
  
  {/* Message content with markdown */}
  {message.content && (
    <MessageContent content={message.content} />
  )}
  
  {/* Sources if present */}
  {message.sources?.length > 0 && (
    <SourcesList sources={message.sources} />
  )}
</div>
```

## 🎨 Hiérarchie Visuelle

### État Initial (Thinking)

```
┌─────────────────────────────────────┐
│ ⟳ Analyzing your query...          │  ← Discret, grisé
└─────────────────────────────────────┘
```

### Avec Tool Execution

```
┌─────────────────────────────────────┐
│ ⟳ Analyzing your query...          │  ← Thinking
├─────────────────────────────────────┤
│ Tool executions (1) 🔄 1 running   │  ← Collapsible
└─────────────────────────────────────┘
```

### Avec Contenu Streaming

```
┌─────────────────────────────────────┐
│ Tool executions (2) ✓ 2 success    │  ← Fermé
├─────────────────────────────────────┤
│ # Sales Analysis                    │  ← Markdown
│                                     │
│ Here are the results for Q4...     │
│                                     │
│ ```sql                              │
│ SELECT * FROM sales...              │
│ ```                                 │
└─────────────────────────────────────┘
```

### État Final (Complet)

```
┌─────────────────────────────────────┐
│ Tool executions (3) ✓ 3 success    │  ← Collapsible
├─────────────────────────────────────┤
│ # Sales Analysis                    │
│                                     │
│ Here are the results for Q4 2024:  │
│                                     │
│ ## Key Findings                     │
│                                     │
│ - Revenue: $5.2M (+15%)            │
│ - Top region: **North**            │
│                                     │
│ ### SQL Query Used                  │
│                                     │
│ ```sql                              │
│ SELECT region, SUM(revenue)         │
│ FROM sales                          │
│ WHERE quarter = 'Q4'                │
│ GROUP BY region;                    │
│ ```                                 │
│                                     │
│ | Region | Revenue |                │
│ |--------|---------|                │
│ | North  | $1.8M   |                │
│ | South  | $1.5M   |                │
│ | East   | $1.2M   |                │
│ | West   | $700K   |                │
│                                     │
│ > Note: Data includes all channels │
├─────────────────────────────────────┤
│ 🌐 Sources (2)                      │  ← Si présent
│ - Sales Database                    │
│ - Q4 Report 2024                    │
└─────────────────────────────────────┘
```

## 🔌 Points d'Intégration

### 1. ChatInterface.tsx → useChatV4

```typescript
const { messages, sendMessage, isLoading } = useChatV4({
  initialMessages: [],
  onError: (error) => console.error(error),
  agentId: 'postgres_enhanced'
});
```

### 2. useChatV4 → Agent API

```typescript
const response = await fetch(`${agentApiUrl}/chat/run/stream`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream',
  },
  body: JSON.stringify({
    agent_id: 'postgres_enhanced',
    messages: [...],
    files: [],
    options: {},
    conversation_id: "default"
  })
});
```

### 3. Agent API → Services

```python
# Dans app-v4/api/main.py
async def chat_stream():
    # 1. Thinking
    yield sse_event('thinking', 'Analyzing your query...')
    
    # 2. Reasoning (optionnel)
    yield sse_event('reasoning', 'I will check schema first...')
    
    # 3. Tool execution
    yield sse_event('tool_start', {'tool': 'execute_sql'})
    result = await execute_sql(query)
    yield sse_event('tool_result', result)
    
    # 4. Content streaming
    async for token in llm.stream(prompt):
        yield sse_event('token', token)
    
    # 5. Done
    yield sse_event('done', None)
```

## 📦 Structure des Composants

```
app/src/
├── components/ui/
│   ├── MessageContent.tsx          ← Rendu Markdown
│   ├── ThinkingIndicator.tsx       ← Indicateur thinking
│   ├── button.tsx                  ← shadcn/ui
│   ├── badge.tsx                   ← shadcn/ui
│   └── ...
├── data-analyst/components/
│   └── ChatInterface.tsx           ← Composant principal
└── client/hooks/
    └── useChatV4.ts                ← Hook de gestion chat
```

## 🎯 Décisions de Design

### Pourquoi pas d'avatar?

- **Minimalisme**: Focus sur le contenu, pas sur les décorations
- **Inspiration**: ChatGPT, Claude, Cursor n'utilisent pas d'avatars
- **Espace**: Plus d'espace pour le contenu

### Pourquoi thinking indicator discret?

- **Non-intrusif**: Ne distrait pas de la lecture
- **Collapsible**: Détails disponibles si nécessaire
- **Performance**: Pas de re-render inutiles

### Pourquoi tool executions collapsibles?

- **Transparence**: L'utilisateur peut voir ce que fait l'agent
- **Discrétion**: Fermé par défaut pour ne pas encombrer
- **Debug**: Utile pour comprendre les erreurs

### Pourquoi markdown?

- **Lisibilité**: Meilleure structure visuelle
- **Richesse**: Code, tableaux, listes, etc.
- **Standard**: Format universel et familier

## 🚀 Performance

### Optimisations Implémentées

1. **Streaming token par token**: Pas d'attente de la réponse complète
2. **useMemo dans MessageContent**: Évite re-renders inutiles
3. **Lazy rendering**: Tool details montés uniquement à l'ouverture
4. **Debouncing**: Scroll automatique optimisé

### Métriques Cibles

- **Time to First Token**: < 500ms
- **Token Streaming Rate**: > 50 tokens/sec
- **UI Responsiveness**: 60 FPS
- **Memory Usage**: < 100MB pour 50 messages

## 🔐 Sécurité

### Sanitization

- **Markdown**: react-markdown sanitize automatiquement
- **Code blocks**: Pas d'exécution, seulement affichage
- **Liens**: `target="_blank" rel="noopener noreferrer"`

### Privacy

- **Tool outputs**: Masquage optionnel des données sensibles
- **Logs**: Pas de logging du contenu utilisateur
- **CORS**: Configuration stricte

---

**Dernière mise à jour**: 30/10/2025  
**Version**: 1.0  
**Auteur**: Cascade AI
