# Test JWT Authentication

## 🧪 Tests à Effectuer

### 1. Vérifier le Token dans le Navigateur

Ouvrez la **Console DevTools** (F12) et exécutez :

```javascript
// Vérifier que le token existe
const token = localStorage.getItem('authToken') || 
              localStorage.getItem('wasp-auth-token') || 
              localStorage.getItem('token');

console.log('Token found:', token ? 'YES ✅' : 'NO ❌');
console.log('Token preview:', token ? token.substring(0, 50) + '...' : 'N/A');

// Décoder le payload (partie centrale du JWT)
if (token) {
  const parts = token.split('.');
  if (parts.length === 3) {
    const payload = JSON.parse(atob(parts[1]));
    console.log('Token payload:', payload);
    console.log('User ID:', payload.userId || payload.sub || payload.user_id);
  }
}
```

### 2. Vérifier que le Token est Envoyé

Dans l'onglet **Network** des DevTools :

1. Ouvrez l'onglet Network
2. Envoyez un message dans le chat
3. Cherchez la requête `chat/run/stream`
4. Cliquez dessus et allez dans **Headers**
5. Vérifiez la présence de :
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### 3. Test Manuel avec cURL

```bash
# 1. Récupérer le token depuis le navigateur (Console)
TOKEN=$(echo "localStorage.getItem('authToken')" | pbcopy)

# 2. Tester l'endpoint avec le token
curl -X POST http://localhost:8003/chat/run/stream \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -H "Accept: text/event-stream" \
  -d '{
    "agent_id": "postgres_enhanced",
    "messages": [{"role": "user", "content": "Hello", "metadata": {}}],
    "files": [],
    "options": {},
    "conversation_id": "test"
  }'
```

### 4. Vérifier les Logs de l'Agent

```bash
cd /data/local-package-v6/frontend/app-v4
tail -f agent.log | grep -E "JWT|user_id|Authorization|401"
```

## 🔍 Diagnostics Possibles

### Erreur: "Invalid token: Signature verification failed"

**Causes possibles :**

1. **JWT_SECRET différent** entre Wasp et Agent
   ```bash
   # Vérifier Wasp
   grep JWT_SECRET /data/local-package-v6/frontend/app-ui/app/.env.server
   
   # Vérifier Agent
   grep JWT_SECRET /data/local-package-v6/frontend/app-v4/.env
   ```

2. **Token non trouvé dans localStorage**
   - Vérifier dans Console : `localStorage.getItem('authToken')`
   - Essayer les autres clés : `wasp-auth-token`, `token`

3. **Token corrompu ou mal formaté**
   - Vérifier qu'il a 3 parties séparées par des points
   - Format : `header.payload.signature`

4. **Agent n'a pas rechargé la config**
   - Redémarrer l'agent : `./restart-agent.sh`

### Erreur: "No Authorization header"

**Cause** : Le token n'est pas envoyé

**Solution** :
1. Vérifier que `getAuthHeaders()` retourne bien le token
2. Vérifier que le token existe dans localStorage
3. Se reconnecter si nécessaire

### Erreur: "User not found"

**Cause** : L'agent ne peut pas accéder à la base `opensaas_db`

**Solution** :
```bash
# Tester la connexion
PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db \
  -c "SELECT id, email FROM \"User\" LIMIT 5;"
```

## ✅ Checklist de Validation

- [ ] Token présent dans localStorage
- [ ] Token a 3 parties (header.payload.signature)
- [ ] Payload contient userId/sub/user_id
- [ ] Header Authorization envoyé dans la requête
- [ ] JWT_SECRET identique dans Wasp et Agent
- [ ] Agent redémarré après changement de config
- [ ] Agent peut accéder à opensaas_db
- [ ] Pas d'erreur 401 dans les logs

## 🎯 Test Complet

```bash
# 1. Vérifier la configuration
echo "=== Wasp JWT_SECRET ==="
grep JWT_SECRET /data/local-package-v6/frontend/app-ui/app/.env.server

echo "=== Agent JWT_SECRET ==="
grep JWT_SECRET /data/local-package-v6/frontend/app-v4/.env

# 2. Redémarrer l'agent
cd /data/local-package-v6/frontend/app-v4
./restart-agent.sh

# 3. Vérifier que l'agent est actif
curl -s http://localhost:8003/health | jq .

# 4. Tester dans le navigateur
# - Ouvrir http://localhost:3000/insights
# - Ouvrir Console DevTools
# - Exécuter le script de vérification du token ci-dessus
# - Envoyer un message dans le chat
# - Vérifier Network tab pour voir Authorization header
```

## 📝 Notes

- Le JWT_SECRET doit être **exactement identique** entre Wasp et Agent
- Le token est stocké dans localStorage après le login
- Le token expire après quelques heures (configurable dans Wasp)
- Chaque utilisateur a son propre token unique
- Le token contient le user_id qui est extrait par l'agent
