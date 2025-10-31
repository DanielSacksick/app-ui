# 🔐 Fix JWT 401 Error - Solution Immédiate

## ❌ Erreur Actuelle
```
HTTP error! status: 401
{"detail":{"error":"invalid_token","message":"Invalid token: Signature verification failed"}}
```

## ✅ Cause Identifiée

Le token JWT dans votre `localStorage` a été généré **AVANT** la synchronisation des `JWT_SECRET`.

- ✅ Wasp JWT_SECRET : `your-super-secret-jwt-key-change-this-in-production`
- ✅ Agent JWT_SECRET : `your-super-secret-jwt-key-change-this-in-production`
- ❌ Token localStorage : Signé avec l'ANCIEN secret

## 🔧 Solution en 2 Étapes

### Étape 1 : Se Déconnecter et Reconnecter

1. **Ouvrir** : http://localhost:3000
2. **Cliquer** sur votre profil (en haut à droite)
3. **Cliquer** sur "Logout"
4. **Se reconnecter** :
   - Email: `testuser@test.com`
   - Password: `password123`

### Étape 2 : Tester le Chat

1. **Aller sur** : http://localhost:3000/insights
2. **Envoyer un message** dans le chat
3. **Vérifier** qu'il n'y a plus d'erreur 401

## 🧪 Vérification (Optionnel)

### Dans la Console du Navigateur (F12)

```javascript
// 1. Vérifier le token
const token = localStorage.getItem('authToken');
console.log('Token exists:', token ? 'YES ✅' : 'NO ❌');

// 2. Décoder le payload (sans vérifier la signature)
if (token) {
  const parts = token.split('.');
  if (parts.length === 3) {
    const payload = JSON.parse(atob(parts[1]));
    console.log('User ID:', payload.userId || payload.sub);
    console.log('Issued at:', new Date(payload.iat * 1000).toLocaleString());
    console.log('Expires at:', new Date(payload.exp * 1000).toLocaleString());
  }
}
```

### Vérifier que le Token est Envoyé

1. Ouvrir **DevTools** (F12)
2. Onglet **Network**
3. Envoyer un message dans le chat
4. Chercher la requête `chat/run/stream`
5. Vérifier **Request Headers** → `Authorization: Bearer ...`

## 🎯 Pourquoi ça va Fonctionner

1. **Logout** → Supprime l'ancien token du localStorage
2. **Login** → Génère un NOUVEAU token avec le JWT_SECRET actuel
3. **Nouveau token** → Signé avec le même secret que l'agent utilise
4. **Validation** → L'agent peut maintenant vérifier la signature ✅

## 📊 État Actuel des Services

- ✅ Wasp Frontend : Port 3000
- ✅ Wasp Backend : Port 3001
- ✅ Agent IA : Port 8003
- ✅ PostgreSQL : Port 5435
- ✅ JWT_SECRET synchronisés
- ❌ Token localStorage obsolète → **À RÉGÉNÉRER**

## ⚠️ Si l'Erreur Persiste

### Vérifier que l'Agent est Actif

```bash
curl http://localhost:8003/health
# Devrait retourner: {"ok": true}
```

### Redémarrer l'Agent

```bash
cd /data/local-package-v6/frontend/app-v4
./restart-agent.sh
```

### Vérifier les Logs de l'Agent

```bash
tail -f /data/local-package-v6/frontend/app-v4/agent.log
```

Chercher des messages comme :
- `🔓 JWT decoded: user_id=...` (succès)
- `❌ Invalid JWT token: ...` (échec)

## 🚀 Résultat Attendu

Après reconnexion :

```
✅ Chat fonctionne
✅ Pas d'erreur 401
✅ Réponses de l'agent affichées
✅ Tool calls visibles
```

---

**Durée totale** : ~1 minute ⏱️

**Action requise** : Se déconnecter et se reconnecter
