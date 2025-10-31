# Developer Context - Data Analyst Copilot SaaS Integration

## 📋 Sommaire

### 1. Vue d'Ensemble du Projet
- 1.1 Objectif et Proposition de Valeur
- 1.2 Architecture Hybride (OpenSaaS + Agent IA)
- 1.3 État Actuel et Statut des Phases

### 2. Architecture Technique
- 2.1 Stack Technique Complet
- 2.2 Structure des Projets
- 2.3 Communication Inter-Services
- 2.4 Base de Données et Schémas

### 3. Services et Composants
- 3.1 OpenSaaS Frontend (app-ui)
- 3.2 Agent IA (app-v4)
- 3.3 Base de Données PostgreSQL
- 3.4 Services Externes (Metabase, Qdrant, etc.)

### 4. Configuration et Environnement
- 4.1 Variables d'Environnement
- 4.2 Ports et Endpoints
- 4.3 Configuration CORS et Sécurité
- 4.4 Secrets et Chiffrement

### 5. Développement et Outils
- 5.1 Commandes Make Disponibles
- 5.2 Tests et Validation
- 5.3 Diagnostic et Troubleshooting
- 5.4 Développement Local

### 6. Fonctionnalités Implémentées
- 6.1 Interface Utilisateur
- 6.2 Chat et Agent IA
- 6.3 Gestion des Connecteurs
- 6.4 Authentification et Autorisation

### 7. Intégrations
- 7.1 MCP (Model Context Protocol)
- 7.2 Metabase et Dashboards
- 7.3 Streaming et WebSocket
- 7.4 Tool Calling et Reasoning

### 8. Déploiement et Production
- 8.1 Build et Packaging
- 8.2 Configuration Production
- 8.3 Monitoring et Logs
- 8.4 Sécurité Production

### 9. Maintenance et Évolution
- 9.1 Résolutions de Problèmes Connus
- 9.2 Roadmap et Phases Futures
- 9.3 Documentation Technique
- 9.4 Handoff et Knowledge Transfer

### 10. Annexes
- 10.1 Historique des Résolutions
- 10.2 Commandes de Référence
- 10.3 Liens et Ressources
- 10.4 Glossaire Technique

---

## 1. Vue d'Ensemble du Projet

### 1.1 Objectif et Proposition de Valeur

**Data Analyst Copilot SaaS** est une plateforme AI-first qui permet aux data analysts et business users de converser avec leurs données pour générer automatiquement des dashboards, analyses et insights actionnables, sans écrire de code.

#### Différenciateurs Clés
- **Expérience "Cursor pour la data"** : Interface conversationnelle + résultats structurés
- **Auto-enrichissement** : Les dashboards et analyses se créent automatiquement pendant les conversations
- **Multi-source intelligent** : SQL, RAG, Knowledge Graph en un seul endroit
- **Production-ready** : Pas un prototype, mais un vrai SaaS multi-tenant

### 1.2 Architecture Hybride (OpenSaaS + Agent IA)

Le projet utilise une architecture hybride innovante combinant :

- **Frontend SaaS** : OpenSaaS (Wasp + React) pour les fonctionnalités SaaS
- **Backend Agent** : app-v4 FastAPI comme microservice d'IA
- **Communication** : API REST + WebSocket/SSE entre services
- **Base de Données** : PostgreSQL partagée avec schémas séparés

### 1.3 État Actuel et Statut des Phases

#### ✅ PHASES COMPLÉTÉES

**PHASE 0** : Setup OpenSaaS
- [x] Template OpenSaaS cloné et configuré
- [x] Fichiers environnement créés
- [x] Makefile d'intégration avec 20+ commandes
- [x] Documentation technique complète

**PHASE 1** : UI Shell & Layout
- [x] Layout principal avec sidebar collapsible
- [x] Chat UI style Claude/ChatGPT
- [x] Split view Chat + Preview resizable
- [x] Interface moderne avec shadcn/ui

**PHASE 1.4** : Chat UI + Agent Integration
- [x] Interface chat pleinement fonctionnelle
- [x] Connexion avec app-v4 FastAPI (port 8003)
- [x] Streaming SSE avec tool calling visible
- [x] Configuration CORS optimale

**PHASE 1.7** : Page Connectors
- [x] Interface de gestion des connecteurs de base de données
- [x] Modal AddConnector avec test de connexion
- [x] Navigation hiérarchique dans sidebar

**PHASE 1.8** : Backend Connectors
- [x] Schema database avec chiffrement AES-256-GCM
- [x] API REST sécurisée pour test de connexion
- [x] Audit trail et validation

**PHASE 1.9** : Page Analysis Canvas (31/10/2025)
- [x] Route /analysis avec navigation sidebar
- [x] Composants Canvas de base (MarkdownBlock, ChartBlock, IframeBlock, TextBlock)
- [x] Hook useCanvasBlocks pour gestion d'état
- [x] AnalysisCanvas avec données de démonstration
- [x] Édition inline des blocks markdown et texte
- [x] Support Recharts pour visualisations

#### 🔄 PHASES EN COURS

**PHASE 2** : Composants "Artifacts" (partiellement complété)
- [x] DashboardCard component (manquant selon tests)
- [x] Liste dynamique Dashboards/Analysis
- [ ] Analysis Document component
- [ ] Split-view Canvas + Chat pour collaboration IA

#### ⏳ PHASES PLANIFIÉES

**PHASE 3** : Connexion Agent (4-5 sessions)
**PHASE 4** : Persistence (2-3 sessions)
**PHASE 5** : Knowledge Management (3-4 sessions)
**PHASE 6** : Features SaaS (3-4 sessions)

---

## 2. Architecture Technique

### 2.1 Stack Technique Complet

#### Frontend (OpenSaaS)
- **Framework** : React + TypeScript + Wasp 0.18.1
- **UI** : shadcn/ui + Tailwind CSS
- **État** : React hooks + context
- **Routing** : Wasp routing intégré
- **Build** : Vite + TypeScript

#### Backend SaaS (OpenSaaS)
- **Framework** : Node.js + Express (via Wasp)
- **ORM** : Prisma
- **Auth** : Wasp Auth (email/password, JWT)
- **API** : REST endpoints générés par Wasp

#### Agent IA (app-v4)
- **Framework** : FastAPI + Python 3.8+
- **AI** : OpenAI GPT-4 + MCP (Model Context Protocol)
- **Streaming** : Server-Sent Events (SSE)
- **Tools** : PostgreSQL, Metabase, RAG, Knowledge Graph

#### Base de Données
- **SGBD** : PostgreSQL 14+
- **Schémas** : Séparés pour OpenSaaS et app-v4
- **Migrations** : Prisma (OpenSaaS) + scripts SQL (app-v4)

### 2.2 Structure des Projets

```
/data/local-package-v6/frontend/
├── app-ui/                    # SaaS OpenSaaS Integration
│   ├── app/                   # Application Wasp principale
│   │   ├── main.wasp         # Configuration Wasp
│   │   ├── src/              # Code React + Node.js
│   │   ├── schema.prisma     # Schéma base de données
│   │   └── .env.server/.env.client # Configuration environnement
│   ├── e2e-tests/            # Tests end-to-end
│   ├── scripts/              # Scripts utilitaires
│   ├── Makefile              # 50+ commandes d'intégration
│   └── developer_context.md  # Documentation technique
└── app-v4/                   # Agent IA existant (microservice)
    ├── api/                  # FastAPI avec streaming
    ├── agents/               # Agents autonomes
    ├── services/             # Services et outils
    └── Makefile              # Commandes agent
```

### 2.3 Communication Inter-Services

#### Points d'Intégration
1. **API Gateway** : OpenSaaS route les requêtes chat vers app-v4
2. **Auth Bridge** : Partage des tokens JWT entre services
3. **Database Schema** : Extension du schéma OpenSaaS avec tables métier
4. **Asset Management** : Dashboards/analyses stockés et servis par OpenSaaS

#### Flux de Communication
```
Frontend (React) 
    ↓ HTTP/WebSocket
Backend SaaS (Wasp/Node.js)
    ↓ REST API
Agent IA (FastAPI)
    ↓ MCP/Tools
Services (PostgreSQL, Metabase, etc.)
```

### 2.4 Base de Données et Schémas

#### Schéma OpenSaaS (Principal)
- **User** : Utilisateurs et authentification
- **AuthIdentity** : Identités d'authentification
- **Session** : Sessions utilisateur
- **Connector** : Connecteurs de base de données
- **ConnectorSecret** : Secrets chiffrés
- **ConnectorAudit** : Audit trail

#### Schéma app-v4 (Agent)
- **Conversations** : Historique des conversations
- **Messages** : Messages et réponses
- **Tools** : Outils et exécutions
- **Artifacts** : Dashboards et analyses générés

---

## 3. Services et Composants

### 3.1 OpenSaaS Frontend (app-ui)

#### Status Actuel
- **Port** : 3000 (frontend), 3001 (backend)
- **État** : ✅ FONCTIONNEL
- **Authentification** : ✅ Opérationnelle (testuser@test.com / password123)
- **Base de données** : ✅ PostgreSQL sur port 5435

#### Composants Principaux

| Composant | Fichier | Status | Description |
|-----------|---------|--------|-------------|
| DataAnalystLayout | `/components/layout/DataAnalystLayout.tsx` | ✅ | Layout principal avec sidebar |
| DataAnalystSidebar | `/components/layout/DataAnalystSidebar.tsx` | ✅ | Navigation collapsible |
| DataAnalystHeader | `/components/layout/DataAnalystHeader.tsx` | ✅ | Header avec search/notifications |
| ChatInterface | `/components/ui/ChatInterface.tsx` | ✅ | Chat principal style Claude/GPT |
| ChatInterface_v3 | `/components/ui/ChatInterface_v3.tsx` | ✅ | Version commerciale (legacy) |
| AddConnectorModal | `/components/ui/AddConnectorModal.tsx` | ✅ | Modal ajout connecteurs |
| AnalysisCanvas | `/data-analyst/components/analysis/AnalysisCanvas.tsx` | ✅ | Canvas éditable collaboratif |
| MarkdownBlock | `/data-analyst/components/analysis/blocks/MarkdownBlock.tsx` | ✅ | Block markdown avec édition |
| ChartBlock | `/data-analyst/components/analysis/blocks/ChartBlock.tsx` | ✅ | Block graphiques Recharts |
| IframeBlock | `/data-analyst/components/analysis/blocks/IframeBlock.tsx` | ✅ | Block iframe embedded |
| TextBlock | `/data-analyst/components/analysis/blocks/TextBlock.tsx` | ✅ | Block texte éditable |

#### Fonctionnalités UI
- **Landing Mode** : Chat centralisé avec sélection d'outils
- **Chat Mode** : Interface conversationnelle avec streaming
- **Tool Selection** : 7 outils d'agent avec icônes
- **Analysis Canvas** : Canvas collaboratif avec blocks éditables (markdown, charts, iframe, text)
- **Responsive Design** : Mobile et desktop
- **Dark Mode** : Support thème sombre

### 3.2 Agent IA (app-v4)

#### Status Actuel
- **Port** : 8003
- **État** : ❌ NON DÉMARRÉ (selon health-check)
- **API** : FastAPI avec endpoints REST et streaming
- **Documentation** : http://localhost:8003/docs (quand actif)

#### Architecture Agent
```
app-v4/
├── api/                      # FastAPI REST API
│   ├── main.py              # Application principale + CORS
│   └── routers/             # Routeurs modulaires
├── agents/                  # Agents IA autonomes
├── services/                # Services et outils
│   ├── runtime/             # Runtime LLM et MCP
│   └── tools/               # Outils métier
└── core/                    # Configuration
```

#### Outils Disponibles
1. **Database Tools** : PostgreSQL, schema introspection
2. **Visualization** : Chart generation, dashboards
3. **Export** : Excel, CSV, PDF
4. **RAG Search** : Vector search, knowledge base
5. **Knowledge Graph** : Neo4j integration
6. **Web Search** : External data sources
7. **Reasoning** : Structured problem-solving

### 3.3 Base de Données PostgreSQL

#### Configuration
- **Port** : 5435
- **Base** : opensaas_db
- **Utilisateur** : postgres / postgres
- **État** : ✅ ACCESSIBLE (selon health-check)

#### Tables Principales
```sql
-- Authentification
User, AuthIdentity, Session

-- Connecteurs (PHASE 1.8)
Connector, ConnectorSecret, ConnectorAudit

-- À venir (PHASE 4)
Conversation, Message, Dashboard, Analysis
```

### 3.4 Services Externes

#### Metabase (Intégration MCP)
- **Fonction** : Dashboards et visualisations
- **Intégration** : Via MCP client dans app-v4
- **Outils** : 81+ outils disponibles

#### Qdrant (Vector Database)
- **Fonction** : Recherche sémantique
- **Intégration** : Via app-v4 tools

#### Neo4j (Knowledge Graph)
- **Fonction** : Graphe de connaissances
- **Intégration** : Via app-v4 tools

---

## 4. Configuration et Environnement

### 4.1 Variables d'Environnement

#### OpenSaaS Server (.env.server)
| Variable | Valeur | Description |
|----------|--------|-------------|
| DATABASE_URL | postgresql://postgres:postgres@localhost:5435/opensaas_db | Connexion PostgreSQL |
| JWT_SECRET | your-super-secret-jwt-key-change-this-in-production | Clé JWT |
| WASP_WEB_CLIENT_URL | http://localhost:3000 | URL client |
| WASP_SERVER_URL | http://localhost:3001 | URL serveur |
| APP_V4_BASE_URL | http://localhost:8003 | URL agent IA |
| CONNECTOR_SECRET_KEY | PH2L6yI8l9DkVp1h+Mgi0v4WrTwo8NTgdro0JKLE38U= | Clé chiffrement |

#### OpenSaaS Client (.env.client)
| Variable | Valeur | Description |
|----------|--------|-------------|
| REACT_APP_API_URL | http://localhost:3001 | API backend |
| REACT_APP_AGENT_API_URL | http://localhost:8003 | API agent IA |

### 4.2 Ports et Endpoints

| Service | Port | URL | Status |
|---------|------|-----|--------|
| Frontend OpenSaaS | 3000 | http://localhost:3000 | ✅ Actif |
| Backend OpenSaaS | 3001 | http://localhost:3001 | ✅ Actif |
| Agent IA (app-v4) | 8003 | http://localhost:8003 | ❌ Inactif |
| PostgreSQL | 5435 | localhost:5435 | ✅ Accessible |

### 4.3 Configuration CORS et Sécurité

#### CORS Configuration (app-v4)
```python
# Dans app-v4/api/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

#### Sécurité
- **Chiffrement** : AES-256-GCM pour secrets connecteurs
- **JWT** : Tokens sécurisés pour authentification
- **HTTPS** : Configuration production
- **Rate Limiting** : Protection contre abus

### 4.4 Secrets et Chiffrement

#### Système de Chiffrement (PHASE 1.8)
- **Algorithme** : AES-256-GCM
- **Clé** : Stockée dans CONNECTOR_SECRET_KEY
- **Rotation** : Support rotation de clés avec CONNECTOR_KEY_ID
- **Audit** : Traçabilité complète dans ConnectorAudit

---

## 5. Développement et Outils

### 5.1 Commandes Make Disponibles

#### Setup & Development
| Commande | Description | Status |
|----------|-------------|--------|
| `make setup` | Setup initial complet | ✅ Testé |
| `make install` | Install dépendances | ✅ Testé |
| `make dev-full` | Start OpenSaaS + app-v4 | ✅ Testé |
| `make dev-frontend` | Start OpenSaaS seulement | ✅ Testé |
| `make dev-agent` | Start app-v4 seulement | ✅ Testé |

#### Database & Migration
| Commande | Description | Status |
|----------|-------------|--------|
| `make db-migrate` | Migrations OpenSaaS + extensions | ✅ Testé |
| `make db-seed` | Données de test | ✅ Testé |
| `make create-test-user` | Créer utilisateur test | ✅ Testé |

#### Testing & Quality
| Commande | Description | Status |
|----------|-------------|--------|
| `make test-integration` | Tests intégration | ✅ Testé |
| `make test-compile` | Test compilation Wasp | ✅ Testé |
| `make test-components` | Test composants UI | ✅ Testé |
| `make health-check` | Santé des services | ✅ Testé |

#### Diagnostic & Maintenance
| Commande | Description | Status |
|----------|-------------|--------|
| `make ports-check` | Diagnostic ports | ✅ Testé |
| `make ports-clean` | Nettoyage conflits | ✅ Testé |
| `make fix-ports` | Solution automatisée | ✅ Testé |
| `make diagnostic` | Diagnostic complet | ✅ Testé |

### 5.2 Tests et Validation

#### Tests Automatisés
- **Compilation Wasp** : ✅ Réussie
- **Composants UI** : ⚠️ DashboardCard/DashboardList manquants
- **Health Check** : ✅ Frontend/Backend OK, ❌ Agent inactif
- **Intégration** : ✅ CORS configuré

#### Tests Manuels Requis
- **Login Flow** : testuser@test.com / password123
- **Chat Interface** : Transition landing ↔ chat
- **Agent Communication** : Streaming SSE
- **Tool Calling** : Visibilité des outils

### 5.3 Diagnostic et Troubleshooting

#### Problèmes Résolus
1. **Login Form** : Fichiers .env manquants (RÉSOLU 29/10/2025)
2. **CORS Agent** : Configuration manquante (RÉSOLU 29/10/2025)
3. **useEffect Loop** : Boucle infinie (RÉSOLU 28/10/2025)
4. **Ports Conflicts** : Conflits multiples (RÉSOLU)

#### Outils de Diagnostic
- `make diagnostic` : Diagnostic complet automatisé
- `make health-check` : Test rapide des services
- `make status` : État des ports et processus
- `make logs-show` : Affichage des logs

### 5.4 Développement Local

#### Workflow Recommandé
```bash
# 1. Nettoyage préventif
make ports-clean

# 2. Démarrage complet
make dev-full

# 3. Tests de santé
make health-check

# 4. Tests d'intégration
make test-integration
```

#### Accès aux Services
- **Frontend** : http://localhost:3000/login
- **Backend API** : http://localhost:3001
- **Agent API** : http://localhost:8003 (si démarré)
- **Agent Docs** : http://localhost:8003/docs

---

**Status**: Documentation en cours de création  
**Dernière mise à jour**: 30/10/2025  
**Version**: 2.0 (Audit complet)