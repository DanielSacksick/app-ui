# PROMPT COMPLET - HANDOFF CHATGPT
## Problème d'Authentification Wasp Récurrent

### CONTEXTE TECHNIQUE
**Projet** : Data Analyst Copilot SaaS Integration  
**Stack** : Wasp 0.18.1 + React + PostgreSQL + OpenSaaS template  
**Localisation** : `/data/local-package-v6/frontend/app-ui/`  

### PROBLÈME CRITIQUE RÉCURRENT
**Symptôme** : Le formulaire de login (`<LoginForm />` de Wasp) ne se soumet PAS depuis le frontend vers le backend. Aucune requête réseau visible, aucun log dans la console navigateur, formulaire complètement "mort".

**Identifiants de test** : `testuser@test.com` / `password123`  
**URL de test** : http://localhost:3000/login  

### DIAGNOSTIC COMPLET EFFECTUÉ
✅ **Backend fonctionne** : `curl -X POST http://localhost:3001/auth/email/login` retourne 200/401 correctement  
✅ **PostgreSQL connecté** : 156 utilisateurs en base, tables auth présentes  
✅ **CORS configuré** : `Access-Control-Allow-Origin: *`  
✅ **Variables d'environnement** : DATABASE_URL, JWT_SECRET corrects  
✅ **Modules Wasp générés** : `/app/.wasp/out/sdk/wasp/dist/auth/forms/` présents  
✅ **Configuration auth** : `main.wasp` avec `userEntity: User`, `methods: { email: {...} }`  

### TENTATIVES ÉCHOUÉES (ANTI-PATTERNS)
❌ **Contournements** : Remplacement `<LoginForm />` par implémentation custom  
❌ **Patches** : Modification directe des composants générés  
❌ **Workarounds** : Appels fetch() directs à l'API  

### HISTORIQUE DES RÉGRESSIONS
1. **Boucle infinie** (28/10) : `useCallback` sur `handleMessagesChange` → RÉSOLU  
2. **useEffect loop** (28/10) : Suppression dépendance `onMessagesChange` → RÉSOLU  
3. **Compilation error** (29/10) : `CustomLoginForm.tsx` avec `useHistory` → RÉSOLU  
4. **PostgreSQL down** (29/10) : Redémarrage `wasp-postgres` → RÉSOLU  
5. **Ports conflicts** (29/10) : `make ports-clean` corrigé → RÉSOLU  
6. **Email verification** (29/10) : Désactivation temporaire → EN COURS  

### MÉTHODOLOGIE REQUISE
**DoD (Handoff)** : MAJ `developer_context.md` + `README.md` après chaque action  
**Qualité (Zéro Régression)** : Code clean, robuste, SOLID/DRY, solution optimale  
**Résolution (Cause Racine)** : JAMAIS de contournement, analyse méthodique, corriger la source  
**Méthode (Refactor First)** : 1. Analyser existant 2. Refactoriser 3. Implémenter  
**Outils (Make)** : Priorité absolue aux commandes make, créer règles si répétitif  

### COMMANDES MAKE DISPONIBLES
```bash
make debug-auth-root-cause  # Diagnostic complet auth
make ports-check           # Vérification ports 3000-3001
make ports-clean          # Nettoyage conflits ports
make status               # État des services
make test-login           # Test automatisé login
```

### FICHIERS CRITIQUES
- `app/main.wasp` : Configuration auth Wasp (lignes 37-75)
- `app/src/auth/LoginPage.tsx` : Page de login utilisant `<LoginForm />`
- `app/.env.server` : Variables d'environnement backend
- `app/schema.prisma` : Modèle User et tables auth
- `Makefile` : Commandes de diagnostic et nettoyage

### ÉTAT ACTUEL DES SERVICES
```
✅ Frontend: http://localhost:3000 (Vite)
✅ Backend: http://localhost:3001 (Wasp server)  
✅ PostgreSQL: localhost:5435 (wasp-postgres container)
❌ Auth: Formulaire ne se soumet pas
```

### HYPOTHÈSES À EXPLORER
1. **Configuration emailVerification** : Récemment désactivée, recompilation en cours
2. **Modules Wasp corrompus** : Cache ou génération défaillante
3. **Validation côté client** : Erreur JavaScript silencieuse
4. **Context Auth React** : Problème d'initialisation du contexte
5. **Version Wasp** : Bug connu dans 0.18.1

### OBJECTIF
Identifier et corriger la cause racine qui empêche le composant `<LoginForm />` de Wasp de soumettre au backend, en respectant la méthodologie (pas de contournement, solution durable, zéro régression).

### CONTRAINTES
- Utiliser les outils make existants
- Maintenir la compatibilité OpenSaaS
- Documenter chaque action dans developer_context.md
- Solution doit être reproductible et durable

**QUESTION** : Quelle est la cause racine qui empêche `<LoginForm />` de Wasp de fonctionner alors que l'infrastructure backend/DB/CORS est opérationnelle ?
