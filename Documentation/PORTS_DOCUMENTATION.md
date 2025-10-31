# Documentation des Ports et Configuration Réseau

## 🚨 PROBLÈME RÉCURRENT RÉSOLU
**PROBLÈME IDENTIFIÉ** : Conflits de ports constants entre Wasp (3000/3001) et autres services
**SOLUTION IMPLÉMENTÉE** : Commandes automatisées de diagnostic et nettoyage

## 🔧 SOLUTION RAPIDE
```bash
# Diagnostic du problème
make ports-check

# Nettoyage automatique
make fix-ports

# Ou étape par étape :
make ports-clean    # Nettoyage
make wasp-restart   # Redémarrage sécurisé
```

## 📊 Ports Occupés (État Actuel)

### Ports Web/HTTP
- **80** : Caddy (reverse proxy principal)
- **443** : Caddy HTTPS
- **3000** : Open WebUI (0.0.0.0:3000->8080/tcp)
- **3001** : ⚠️ **CONFLIT** - Metabase (docker-metabase-1) 
- **3002** : Supabase Studio
- **3003** : Metabase (autre instance)
- **3737** : Archon UI
- **8000** : Supabase Kong
- **8006** : Supabase Meta
- **8030** : Graphiti MCP
- **8051** : Archon MCP
- **8069** : Odoo
- **8080** : Caddy (docker-caddy-1)
- **8181** : Archon Server
- **8443** : Supabase Kong HTTPS
- **8444** : Caddy HTTPS (docker-caddy-1)

### Ports Base de Données
- **5432** : PostgreSQL principal
- **5433** : Supabase Pooler
- **5434** : SaaS PostgreSQL (saas-postgres)
- **5435** : Wasp PostgreSQL (wasp-postgres)
- **6543** : Supabase Pooler

### Ports Services Spécialisés
- **5678** : n8n
- **7475** : Neo4j HTTP (Graphiti)
- **7687** : Neo4j Bolt (Graphiti)
- **8003** : ✅ Agent app-v4 (FastAPI)

## 🐳 Conteneurs Docker

### Réseau ai_services_network
- postgres (5432)
- caddy (80, 443)
- n8n (5678)
- qdrant (6333-6334)
- searxng (8080)
- ollama-cloud-proxy (11435)
- supabase-* (multiples ports)
- metabase (3003)
- open-webui (3000)
- odoo (8069)

### Réseau archon_app-network
- archon-server (8181)
- archon-ui (3737)
- archon-mcp (8051)

### Réseau postgres_saas-network
- saas-postgres (5434)

### Réseau app-v4_saas-network
- wasp-postgres (5435)

## 🔧 SOLUTION - Nouvelle Configuration Ports

### Ports Libres Identifiés
- **3004** : ✅ Libre
- **3005** : ✅ Libre
- **3006** : ✅ Libre
- **3007** : ✅ Libre
- **3008** : ✅ Libre

### Nouvelle Configuration Wasp
```bash
# Frontend Wasp
WASP_WEB_CLIENT_URL=http://localhost:3004

# Backend Wasp  
WASP_SERVER_URL=http://localhost:3005

# Agent app-v4 (déjà configuré)
APP_V4_BASE_URL=http://localhost:8003
```

## 🎯 Plan d'Action

1. **Arrêter Wasp** : `pkill -f wasp`
2. **Modifier .env.server** : Ports 3004/3005
3. **Redémarrer Wasp** : `wasp start`
4. **Tester** : http://localhost:3004/insights

## 🔍 Commandes de Diagnostic

```bash
# Vérifier ports occupés
netstat -tlnp | grep LISTEN | sort -n -k4

# Vérifier conteneurs Docker
docker ps --format "table {{.Names}}\t{{.Ports}}\t{{.Status}}"

# Vérifier réseaux Docker
docker network ls

# Tester connectivité agent
curl -s http://localhost:8003/health
```

## 📋 Services par Port (Référence Rapide)

| Port | Service | Type | Conteneur |
|------|---------|------|-----------|
| 80 | Caddy | HTTP | caddy |
| 443 | Caddy | HTTPS | caddy |
| 3000 | Open WebUI | Web | open-webui |
| 3001 | Metabase | Web | docker-metabase-1 |
| 3002 | Supabase Studio | Web | supabase-studio |
| 3003 | Metabase | Web | metabase |
| **3004** | **Wasp Frontend** | **Web** | **À configurer** |
| **3005** | **Wasp Backend** | **API** | **À configurer** |
| 3737 | Archon UI | Web | archon-ui |
| 5432 | PostgreSQL | DB | postgres |
| 5433 | Supabase Pooler | DB | supabase-pooler |
| 5434 | SaaS PostgreSQL | DB | saas-postgres |
| 5435 | Wasp PostgreSQL | DB | wasp-postgres |
| 5678 | n8n | Workflow | n8n |
| 6543 | Supabase Pooler | DB | supabase-pooler |
| 7475 | Neo4j HTTP | DB | graphiti-neo4j |
| 7687 | Neo4j Bolt | DB | graphiti-neo4j |
| 8000 | Supabase Kong | API | supabase-kong |
| **8003** | **Agent app-v4** | **API** | **Process Python** |
| 8006 | Supabase Meta | API | supabase-meta |
| 8030 | Graphiti MCP | MCP | graphiti-mcp |
| 8051 | Archon MCP | MCP | archon-mcp |
| 8069 | Odoo | ERP | odoo |
| 8080 | Caddy | HTTP | docker-caddy-1 |
| 8181 | Archon Server | API | archon-server |
| 8443 | Supabase Kong | HTTPS | supabase-kong |
| 8444 | Caddy | HTTPS | docker-caddy-1 |

## ⚠️ Ports à Éviter
- 3001 (Metabase)
- 3002 (Supabase Studio)  
- 3003 (Metabase)
- 8000 (Supabase Kong)
- 8080 (Caddy)
- Tous les ports PostgreSQL (5432-5435)

## 🔍 ANALYSE DU PROBLÈME RÉCURRENT

### **Pourquoi les ports changent constamment ?**

1. **Wasp veut utiliser** : 3000 (client) + 3001 (serveur)
2. **Conflit détecté** → Vite (client) passe automatiquement au port suivant (3001, 3002, etc.)
3. **Serveur Wasp** essaie toujours d'utiliser 3001 → **CONFLIT avec le client**
4. **Boucle infinie** de changements de ports

### **Sources de Conflits Identifiées :**
- **Conteneurs Docker** : open-webui, metabase, supabase-studio
- **Processus Node.js orphelins** : anciens processus Wasp/Vite non fermés
- **Processus Wasp multiples** : plusieurs `wasp start` simultanés

### **Pattern Observé :**
```
Démarrage → Port 3000 occupé → Client passe à 3001 → Serveur ne peut pas démarrer → ÉCHEC
```

## 🛠️ SOLUTION IMPLÉMENTÉE

### **Commandes Disponibles :**

| Commande | Description | Usage |
|----------|-------------|-------|
| `make ports-check` | Diagnostic complet | Identifier les conflits |
| `make ports-clean` | Nettoyage complet | Libérer les ports |
| `make wasp-restart` | Redémarrage sécurisé | Démarrer proprement |
| `make fix-ports` | Solution automatisée | Tout-en-un interactif |

### **Procédure de Résolution :**

1. **Diagnostic** : `make ports-check`
2. **Nettoyage** : `make ports-clean` 
3. **Redémarrage** : `make wasp-restart`
4. **Validation** : Accès à http://localhost:3000

### **Prévention :**
- Toujours utiliser `make ports-clean` avant `wasp start`
- Éviter les `wasp start` multiples simultanés
- Utiliser `make fix-ports` en cas de doute
