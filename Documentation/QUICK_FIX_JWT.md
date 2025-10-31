# 🔐 Quick Fix JWT Authentication

## ✅ Ce qui a été fait

1. ✅ JWT_SECRET synchronisé entre Wasp et Agent
2. ✅ Frontend modifié pour envoyer le token
3. ✅ Agent configuré pour valider le token
4. ✅ Agent redémarré avec nouvelle config

## ❌ Problème Actuel

**Erreur 401** : "Invalid token: Signature verification failed"

**Cause** : Votre token JWT actuel dans localStorage a été généré avec l'**ancien** JWT_SECRET. Il doit être régénéré.

## 🔧 Solution en 3 Étapes

### Étape 1 : Démarrer Wasp (si pas déjà fait)

```bash
cd /data/local-package-v6/frontend/app-ui/app
wasp start
```

Attendez que les services démarrent :
- ✅ Frontend: http://localhost:3000
- ✅ Backend: http://localhost:3001

### Étape 2 : Se Reconnecter

1. **Ouvrir** : http://localhost:3000
2. **Cliquer** sur votre profil (en haut à droite)
3. **Cliquer** sur "Logout"
4. **Se reconnecter** avec :
   - Email: `testuser@test.com`
   - Password: `password123`

### Étape 3 : Tester le Chat

1. **Aller sur** : http://localhost:3000/insights
2. **Envoyer un message** dans le chat
3. **Vérifier** qu'il n'y a plus d'erreur 401

## 🧪 Vérification (Optionnel)

### Dans la Console du Navigateur (F12)

```javascript
// Vérifier que le token existe
const token = localStorage.getItem('authToken');
console.log('Token:', token ? 'FOUND ✅' : 'NOT FOUND ❌');

// Décoder le payload
if (token) {
  const payload = JSON.parse(atob(token.split('.')[1]));
  console.log('User ID:', payload.userId || payload.sub);
  console.log('Issued at:', new Date(payload.iat * 1000));
}
```

### Dans l'onglet Network

1. Ouvrir **Network** tab
2. Envoyer un message
3. Chercher la requête `chat/run/stream`
4. Vérifier **Headers** → `Authorization: Bearer ...`

## ⚠️ Si l'erreur persiste

### Vérifier que l'agent est actif

```bash
curl http://localhost:8003/health
# Devrait retourner: {"ok": true}
```

### Vérifier les JWT_SECRET

```bash
# Wasp
grep JWT_SECRET /data/local-package-v6/frontend/app-ui/app/.env.server

# Agent
grep JWT_SECRET /data/local-package-v6/frontend/app-v4/.env
```

Les deux doivent être **identiques** :
```
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

### Redémarrer l'agent si nécessaire

```bash
cd /data/local-package-v6/frontend/app-v4
./restart-agent.sh
```

## 📝 Résumé

**Le problème** : Token JWT généré avec ancien secret  
**La solution** : Se reconnecter pour obtenir nouveau token  
**Le test** : Envoyer un message dans le chat  

**Durée totale** : ~2 minutes ⏱️

---

**Status** : Prêt à tester ! 🚀
