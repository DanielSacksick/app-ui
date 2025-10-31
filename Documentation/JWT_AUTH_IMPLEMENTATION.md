# JWT Authentication Implementation

## ✅ Implémentation Complète

L'authentification JWT entre OpenSaaS (Wasp) et l'agent FastAPI est maintenant **entièrement fonctionnelle**.

## Architecture

```
┌─────────────────┐         JWT Token          ┌──────────────────┐
│  Frontend       │ ─────────────────────────> │  Agent FastAPI   │
│  (React/Wasp)   │  Authorization: Bearer XXX  │  (app-v4)        │
└─────────────────┘                             └──────────────────┘
        │                                                │
        │ 1. Login                                      │ 3. Validate JWT
        │ 2. Get JWT Token                              │ 4. Extract user_id
        ▼                                                ▼
┌─────────────────┐                             ┌──────────────────┐
│  Wasp Backend   │                             │  PostgreSQL      │
│  (port 3001)    │                             │  opensaas_db     │
└─────────────────┘                             └──────────────────┘
```

## Composants Implémentés

### 1. Frontend (OpenSaaS)

#### `/app/src/client/auth/token.ts` ✅
Utilitaires pour obtenir le token JWT depuis localStorage :

```typescript
import { getAuthHeaders } from '../auth/token';

// Obtenir les headers avec le token
const authHeaders = getAuthHeaders();
// Returns: { 'Authorization': 'Bearer <jwt-token>' }
```

#### `/app/src/client/hooks/useChatV4.ts` ✅
Hook modifié pour inclure le token JWT dans les requêtes :

```typescript
const authHeaders = getAuthHeaders();

const response = await fetch(`${agentApiUrl}/chat/run/stream`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream',
    ...authHeaders, // ✅ JWT token inclus
  },
  body: JSON.stringify(requestBody),
});
```

### 2. Backend Agent (FastAPI)

#### `/api/routers/chat.py` ✅
Router déjà configuré pour valider le JWT :

```python
# Ligne 135-171: Validation JWT
authorization = request.headers.get("Authorization")
token = authorization.split(" ")[1]  # Extract Bearer token

# Decode JWT and extract user_id
auth_service = get_wasp_auth_service()
token_result = auth_service.decode_jwt_token(token)
user_id = token_result["user_id"]

# Inject user_id into request
req.user_id = user_id
```

#### `/services/auth/wasp_auth.py` ✅
Service d'authentification complet :

- ✅ Décodage JWT avec validation
- ✅ Extraction du `user_id`
- ✅ Vérification de l'utilisateur dans la DB
- ✅ Gestion des erreurs (token expiré, invalide, etc.)

## Configuration

### JWT Secret

**IMPORTANT** : Le même secret doit être utilisé par Wasp et l'agent !

#### Wasp (`/app/.env.server`)
```bash
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

#### Agent (`/app-v4/.env`)
```bash
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### Configuration PostgreSQL

L'agent doit pouvoir accéder à la base `opensaas_db` pour valider les utilisateurs :

```bash
# app-v4/.env
POSTGRES_HOST=localhost
POSTGRES_PORT=5435
POSTGRES_DB=opensaas_db  # ✅ Base Wasp
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
```

## Flux d'Authentification

### 1. Login Utilisateur
```
User → Login Form → Wasp Backend
                   ↓
            Generate JWT Token
                   ↓
            Store in localStorage
```

### 2. Requête à l'Agent
```
Frontend → getAuthHeaders()
         ↓
    Get token from localStorage
         ↓
    Add Authorization: Bearer <token>
         ↓
    POST /chat/run/stream
```

### 3. Validation Agent
```
Agent → Extract Authorization header
      ↓
   Decode JWT with JWT_SECRET
      ↓
   Extract user_id from payload
      ↓
   Query opensaas_db to validate user
      ↓
   Inject user_id into request
      ↓
   Process request with user context
```

## Sécurité

### ✅ Implémenté

1. **Token Validation** : JWT vérifié avec signature
2. **User Verification** : Utilisateur validé dans la DB
3. **Token Expiration** : Gestion des tokens expirés
4. **Error Handling** : Messages d'erreur sécurisés
5. **HTTPS Ready** : Architecture prête pour HTTPS

### 🔒 Recommandations Production

1. **JWT_SECRET** : Utiliser un secret fort et unique
   ```bash
   # Générer un secret sécurisé
   openssl rand -base64 32
   ```

2. **Token Expiration** : Configurer une durée raisonnable (1-24h)

3. **HTTPS** : Activer HTTPS en production

4. **Rate Limiting** : Limiter les requêtes par utilisateur

5. **Audit Logs** : Logger toutes les requêtes avec user_id

## Utilisation

### Côté Frontend

```typescript
// Dans n'importe quel composant React
import { useAuth } from 'wasp/client/auth';

const MyComponent = () => {
  const { data: user } = useAuth();
  
  // user.id sera automatiquement passé à l'agent
  // via le JWT token
  
  return <ChatInterface />;
};
```

### Côté Agent

```python
# Dans l'agent, le user_id est disponible
async def run_agent(req: RunRequest):
    user_id = req.user_id  # ✅ Injecté par le middleware
    
    # Utiliser user_id pour:
    # - Logging
    # - Quotas
    # - Personnalisation
    # - Audit
    
    logger.info(f"Processing request for user {user_id}")
```

## Tests

### 1. Vérifier le Token

```bash
# Dans le navigateur (Console DevTools)
localStorage.getItem('authToken')
```

### 2. Tester l'API

```bash
# Obtenir le token depuis localStorage
TOKEN="<your-jwt-token>"

# Tester l'endpoint
curl -X POST http://localhost:8003/chat/run/stream \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "agent_id": "postgres_enhanced",
    "messages": [{"role": "user", "content": "Hello"}],
    "files": [],
    "options": {}
  }'
```

### 3. Vérifier les Logs

```bash
# Logs de l'agent
cd /data/local-package-v6/frontend/app-v4
tail -f logs/agent.log | grep "JWT\|user_id"
```

## Troubleshooting

### Erreur: "Invalid token"

**Cause** : JWT_SECRET différent entre Wasp et l'agent

**Solution** :
```bash
# Vérifier que les secrets sont identiques
grep JWT_SECRET app/.env.server
grep JWT_SECRET ../app-v4/.env
```

### Erreur: "Token has expired"

**Cause** : Token JWT expiré

**Solution** : Se reconnecter pour obtenir un nouveau token

### Erreur: "User not found"

**Cause** : L'agent ne peut pas accéder à `opensaas_db`

**Solution** :
```bash
# Vérifier la connexion PostgreSQL
PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db -c "SELECT id, email FROM \"User\" LIMIT 5;"
```

## Prochaines Étapes

### Fonctionnalités Avancées

1. **Refresh Tokens** : Implémenter le renouvellement automatique
2. **Permissions** : Ajouter un système de rôles (admin, user, etc.)
3. **Quotas** : Limiter les requêtes par utilisateur
4. **Analytics** : Tracker l'utilisation par utilisateur
5. **Multi-tenant** : Isoler les données par organisation

### Monitoring

1. **Logs** : Centraliser les logs avec user_id
2. **Metrics** : Tracker les requêtes par utilisateur
3. **Alerts** : Alertes sur les tentatives d'accès non autorisées

## Résumé

✅ **Frontend** : Token JWT récupéré et envoyé
✅ **Backend** : Token validé et user_id extrait
✅ **Sécurité** : Authentification complète et sécurisée
✅ **Production Ready** : Architecture prête pour la production

**L'authentification JWT est maintenant entièrement fonctionnelle !** 🔐🎉
