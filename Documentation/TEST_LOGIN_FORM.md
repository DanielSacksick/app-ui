# Test du Formulaire de Login

## 🧪 Tests à Effectuer dans le Navigateur

### 1. Ouvrir la Page de Login

1. Aller sur : http://localhost:3000/login
2. Ouvrir DevTools (F12)
3. Aller dans l'onglet **Network**
4. Cocher "Preserve log"

### 2. Tester la Soumission du Formulaire

1. Entrer les credentials :
   - Email: `testuser@test.com`
   - Password: `password123`

2. Cliquer sur "Log in"

3. **Vérifier dans Network** :
   - Chercher une requête vers `/auth/email/login` ou similaire
   - Vérifier le statut (200, 400, 401, etc.)
   - Vérifier la réponse

### 3. Vérifier les Logs Console

Dans l'onglet **Console**, chercher :
- Erreurs JavaScript
- Messages de Wasp
- Erreurs de validation

### 4. Test Manuel avec cURL

```bash
# Tester l'endpoint de login directement
curl -X POST http://localhost:3001/auth/email/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser@test.com",
    "password": "password123"
  }' -v
```

## 🔍 Diagnostics Possibles

### Cas 1 : Aucune Requête Réseau

**Symptôme** : Rien n'apparaît dans Network tab

**Causes possibles** :
- Formulaire non soumis (validation côté client échoue)
- JavaScript bloqué
- Event handler non attaché

**Solution** :
```javascript
// Dans Console DevTools, vérifier :
document.querySelector('form')
// Devrait retourner l'élément form
```

### Cas 2 : Requête 400 Bad Request

**Symptôme** : Requête envoyée mais erreur 400

**Causes possibles** :
- Format de données incorrect
- Champs manquants

**Solution** : Vérifier le payload dans Network > Request

### Cas 3 : Requête 401 Unauthorized

**Symptôme** : Requête envoyée mais erreur 401

**Causes possibles** :
- Mot de passe incorrect
- Hash de mot de passe corrompu
- Utilisateur non trouvé

**Solution** : Recréer l'utilisateur
```bash
cd /data/local-package-v6/frontend/app-ui
make create-test-user
```

### Cas 4 : Requête 500 Server Error

**Symptôme** : Requête envoyée mais erreur 500

**Causes possibles** :
- Erreur backend
- Base de données inaccessible
- Configuration incorrecte

**Solution** : Vérifier les logs Wasp

### Cas 5 : Page se Grise après Login

**Symptôme** : Login réussit mais page blanche/grisée

**Causes possibles** :
- Boucle de rendu infinie (déjà corrigé)
- Redirection échoue
- Composant crash

**Solution** : Vérifier Console pour erreurs React

## 📝 Checklist de Validation

- [ ] Page login accessible sur http://localhost:3000/login
- [ ] Formulaire visible avec champs email/password
- [ ] Bouton "Log in" cliquable
- [ ] Network tab montre requête POST vers backend
- [ ] Pas d'erreurs dans Console
- [ ] Utilisateur existe en DB
- [ ] Hash de mot de passe présent (228 chars)
- [ ] Backend répond (statut 200 ou autre)

## 🎯 Résultats Attendus

### Succès ✅
```
Network Tab:
  POST /auth/email/login
  Status: 200 OK
  Response: { "sessionId": "...", ... }

Console:
  Pas d'erreurs

Comportement:
  Redirection vers /insights
```

### Échec ❌
```
Network Tab:
  POST /auth/email/login
  Status: 401 Unauthorized
  Response: { "message": "Invalid credentials" }

Console:
  Possibles erreurs Wasp

Comportement:
  Message d'erreur affiché
```

## 🔧 Commandes de Debug

```bash
# 1. Vérifier que Wasp tourne
lsof -i :3000 -i :3001

# 2. Vérifier PostgreSQL
docker ps | grep wasp-postgres

# 3. Vérifier l'utilisateur
PGPASSWORD=postgres psql -h localhost -p 5435 -U postgres -d opensaas_db \
  -c "SELECT email FROM \"User\" WHERE email = 'testuser@test.com';"

# 4. Recréer l'utilisateur si nécessaire
make create-test-user

# 5. Redémarrer Wasp si nécessaire
make wasp-restart
```
