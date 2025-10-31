## 📋 Plan d'implémentation step-by-step

### 🏗️ PHASE 0 : Setup minimal OpenSaaS (1 session)
**Objectif** : Avoir auth + base de données + déploiement

```bash
# Étapes
1. Cloner OpenSaaS starter https://github.com/wasp-lang/open-saas
2. Configurer .env (DB, auth providers) 
3. Première migration DB
4. Vérifier que l'auth fonctionne
5. Commit initial
```

**Livrables** : Login/Signup fonctionnel, DB prête

---

### 🎨 PHASE 1 : UI Shell & Layout (2-3 sessions)

#### **Step 1.1 : Layout principal avec sidebar**
- [ ] Composant `AppLayout` avec sidebar collapsible (shadcn)
- [ ] Navigation : New Insights / Home / Projects / Team
- [ ] Sections : Dashboards / Analysis / Knowledge
- [ ] Responsive mobile (sidebar collapse)

**Prompt** :
```
Create AppLayout component with collapsible sidebar using shadcn/ui.
Include navigation items: New Insights, Home, Projects, Team.
Add sections: Dashboards, Analysis, Knowledge.
Make it responsive (mobile: drawer, desktop: fixed sidebar).
Use Lucide icons.
```

#### **Step 1.2 : Chat UI principale**
- [ ] Composant `ChatInterface` (inspiré de Claude/ChatGPT)
- [ ] Input avec auto-resize
- [ ] Messages bubbles (user vs assistant)
- [ ] Mock data pour tester le design

**Prompt Windsurf** :
```
Create ChatInterface component with:
- Auto-resizing textarea input at bottom
- Message list (user/assistant bubbles)
- Typing indicator
- Mock streaming effect for testing
Use shadcn/ui components and Tailwind.
```

#### **Step 1.3 : Split view Chat + Preview**
- [ ] Layout 50/50 avec resizable divider
- [ ] Panel gauche : Chat
- [ ] Panel droit : Preview dynamique (Dashboard ou Analysis)

**Prompt Windsurf** :
```
Create split-view layout with resizable divider.
Left: ChatInterface, Right: Preview panel (placeholder).
Use react-resizable-panels or similar.
Add toggle to maximize either panel.
```

---

### 📊 PHASE 2 : Composants "Artifacts" (3-4 sessions)

#### **Step 2.1 : Dashboard Card component**
- [ ] Card pour afficher un dashboard Metabase (iframe ou embed)
- [ ] Actions : Edit, Refresh, Delete, Share
- [ ] État : Loading, Error, Success

**Prompt Windsurf** :
```
Create DashboardCard component:
- Displays Metabase dashboard (iframe with URL prop)
- Header with title, timestamp, actions (edit, refresh, delete)
- Loading skeleton and error state
- Use shadcn Card, DropdownMenu
```

#### **Step 2.2 : Analysis Document component**
- [ ] Rendu Markdown avec syntax highlighting
- [ ] Full page view by default
- [ ] Embedded visualizations (charts inline)
- [ ] Export options (PDF, PPTX)
- [ ] Mode présentation (slides)

**Prompt Windsurf** :
```
Create AnalysisDocument component:
- Render markdown with react-markdown
- Support embedded charts (placeholder for now)
- Export buttons (PDF, PPTX) - UI only
- Toggle presentation mode (fullscreen slides)
Use shadcn Tabs for different views.
```

#### **Step 2.3 : Liste dynamique Dashboards/Analysis**
- [ ] Sidebar list avec thumbnails
- [ ] Filtres : Date, Type, Tags
- [ ] Création automatique lors du chat (mock pour l'instant)

**Prompt Windsurf** :
```
Create DashboardList sidebar component:
- Displays list of dashboard cards with thumbnails
- Filter by date, type, tags (shadcn Select)
- Click to open in preview panel
- Add "Creating..." state for new dashboards
Use shadcn ScrollArea.
```

---

### 🔌 PHASE 3 : Connexion avec votre Agent (4-5 sessions)

#### **Step 3.1 : API Routes pour l'agent**
- [ ] POST `/api/chat` : Envoie message, reçoit streaming response
- [ ] GET `/api/dashboards` : Liste des dashboards
- [ ] POST `/api/dashboards/:id/update` : Update dashboard

**Prompt Windsurf** :
```
Create API routes in OpenSaaS:
- POST /api/chat (accepts message, returns streaming SSE)
- GET /api/dashboards (returns user's dashboards)
- POST /api/dashboards/:id/update
Add authentication middleware.
Use mock data for now.
```

#### **Step 3.2 : Intégration agent Chainlit → API custom**
- [ ] Migrer logique agent de Chainlit vers endpoints custom
- [ ] WebSocket ou SSE pour streaming responses
- [ ] Gestion des "artifacts" (dashboards, analyses créés)

**Prompt Windsurf** :
```
Create WebSocket service to connect chat UI to AI agent:
- Send user messages
- Receive streaming responses
- Parse "artifacts" (dashboard/analysis metadata)
- Update UI state accordingly
Handle reconnection and errors.
```

#### **Step 3.3 : Metabase MCP integration**
- [ ] Wrapper autour de votre MCP Metabase
- [ ] Création dashboard → retourne embed URL
- [ ] Update dashboard existant

**Prompt Windsurf** :
```
Create MetabaseService class:
- createDashboard(config) → returns embedUrl
- updateDashboard(id, config)
- getDashboardEmbed(id)
Use your existing MCP Metabase code.
Add error handling and retries.
```

---

### 💾 PHASE 4 : Data Model & Persistence (2-3 sessions)

#### **Step 4.1 : Schema DB**
```sql
-- Ajouter à OpenSaaS migrations
- conversations (user_id, title, created_at)
- messages (conversation_id, role, content, artifacts)
- dashboards (conversation_id, metabase_id, config, embed_url)
- analyses (conversation_id, markdown_content, visualizations)
- knowledge_sources (user_id, type, connection_string)
```

#### **Step 4.2 : CRUD operations**
- [ ] Sauvegarder conversations + messages
- [ ] Persister dashboards/analyses générés
- [ ] Récupérer historique utilisateur

**Prompt Windsurf** :
```
Add Prisma schema for:
- Conversation, Message, Dashboard, Analysis models
- Relations: User -> Conversations -> Messages/Dashboards/Analyses
Generate migration and CRUD functions.
```

---

### 🎛️ PHASE 5 : Knowledge Management (3-4 sessions)

#### **Step 5.1 : UI Connectors**
- [ ] Page "Knowledge" avec liste de sources
- [ ] Formulaires pour ajouter : DB, Excel, API, Documents
- [ ] États : Connected, Error, Syncing

**Prompt Windsurf** :
```
Create KnowledgeSourcesPage:
- List connected sources (DB, files, APIs)
- Add new source dialog (forms for each type)
- Connection status badges
- Test connection button
Use shadcn Dialog, Form, Badge components.
```

#### **Step 5.2 : Intégration RAG/Knowledge Graph**
- [ ] Endpoints pour query Qdrant
- [ ] Endpoints pour query Knowledge Graph
- [ ] Agent utilise ces sources lors des réponses

---

### 🚢 PHASE 6 : Features SaaS (3-4 sessions)

#### **Step 6.1 : Multi-tenant & Permissions**
- [ ] Isolation des données par organization
- [ ] Rôles : Admin, Analyst, Viewer
- [ ] Partage de dashboards/analyses

#### **Step 6.2 : Billing (Stripe via OpenSaaS)**
- [ ] Plans : Free, Pro, Enterprise
- [ ] Limites : Nb de queries, dashboards, storage

#### **Step 6.3 : Settings & Admin**
- [ ] Page settings utilisateur
- [ ] Team management
- [ ] Usage dashboard

---

## 🎯 Résumé : Ordre recommandé

1. ✅ **OpenSaaS setup minimal** (auth + DB) → 1 session
2. ✅ **UI Shell** (layout + chat) → 2-3 sessions
3. ✅ **Artifacts components** (dashboards, analyses) → 3-4 sessions
4. ✅ **Connexion agent** (API + streaming) → 4-5 sessions
5. ✅ **Persistence** (DB models + CRUD) → 2-3 sessions
6. ✅ **Knowledge sources** (UI + intégration) → 3-4 sessions
7. ✅ **Features SaaS** (multi-tenant, billing) → 3-4 sessions

**Total estimé : ~20-25 sessions Windsurf**

---

## 💡 Conseils pour Windsurf

1. **Un composant = une session** : Ne pas tout faire d'un coup
2. **Mock data d'abord** : Validez l'UI avant de connecter le vrai backend
3. **Commits fréquents** : Chaque step validé = commit
4. **Testez en local** : Vérifiez que chaque ajout fonctionne avant de continuer

Vous voulez que je vous prépare le premier prompt Windsurf pour démarrer ? (Step 0 : Setup OpenSaaS ou Step 1.1 : Layout principal ?)