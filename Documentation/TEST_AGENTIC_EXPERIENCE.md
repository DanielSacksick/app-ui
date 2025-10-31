# 🧪 Guide de Test - Expérience Agentique

## 🚀 Démarrage Rapide

### 1. Démarrer l'Agent app-v4

```bash
cd /data/local-package-v6/frontend/app-v4
uvicorn api.main:app --host 0.0.0.0 --port 8003 --reload
```

**Vérifier**: http://localhost:8003/health devrait retourner `{"status": "ok"}`

### 2. Démarrer le Frontend OpenSaaS

```bash
cd /data/local-package-v6/frontend/app-ui/app
wasp start
```

**Vérifier**: 
- Frontend: http://localhost:3000
- Backend: http://localhost:3001

### 3. Se Connecter

- URL: http://localhost:3000/login
- Email: `testuser@test.com`
- Password: `password123`

## ✅ Checklist de Tests

### Test 1: Thinking Indicator

**Objectif**: Vérifier que l'indicateur "Thinking..." apparaît correctement

**Étapes**:
1. Envoyer un message: "Analyze sales data"
2. Observer l'indicateur de réflexion

**Résultat attendu**:
```
⟳ Thinking... (texte grisé avec spinner)
```

**Si l'agent envoie un événement 'thinking' personnalisé**:
```
⟳ Analyzing your request... (collapsible si reasoning présent)
```

---

### Test 2: Markdown Rendering

**Objectif**: Vérifier le rendu complet du Markdown

**Message de test**:
```
Generate a markdown report with:
- Headings (H1, H2, H3)
- Code blocks (SQL, Python)
- Tables
- Lists
- Blockquotes
```

**Résultat attendu**:
- ✅ Titres hiérarchiques stylisés
- ✅ Code blocks avec syntax highlighting (thème sombre)
- ✅ Code inline avec fond bleu
- ✅ Tableaux responsive avec headers
- ✅ Listes à puces et numérotées
- ✅ Blockquotes avec bordure bleue

**Exemple de réponse attendue**:
```markdown
# Sales Report

Here's the analysis:

## Key Findings

- Revenue increased by 15%
- Top product: **Widget A**

### SQL Query Used

```sql
SELECT product, SUM(revenue) 
FROM sales 
GROUP BY product;
```

| Product | Revenue |
|---------|---------|
| Widget A | $1.2M |
| Widget B | $800K |

> Note: Data is from Q4 2024
```

---

### Test 3: Tool Executions

**Objectif**: Vérifier l'affichage des tool executions

**Message de test**:
```
Query the database for top 5 customers
```

**Résultat attendu**:
1. **Thinking indicator** apparaît
2. **Tool executions accordion** apparaît (fermé par défaut)
   ```
   Tool executions (2) ✓ 2 success
   ```
3. Cliquer pour ouvrir → voir les détails:
   - Nom de l'outil (monospace)
   - Statut (pastille verte/rouge)
   - Arguments (collapsible)
   - Result (collapsible)
4. **Réponse markdown** en dessous

---

### Test 4: Streaming en Temps Réel

**Objectif**: Vérifier que le contenu stream correctement

**Message de test**:
```
Write a detailed analysis of our Q4 performance
```

**Résultat attendu**:
1. Thinking indicator pendant la réflexion
2. Contenu apparaît token par token
3. Markdown rendu en temps réel (pas de flickering)
4. Scroll automatique vers le bas
5. Pas de lag ou de freeze

---

### Test 5: Collapsible Reasoning

**Objectif**: Vérifier que le reasoning est collapsible

**Prérequis**: L'agent doit envoyer un événement 'reasoning'

**Résultat attendu**:
1. Thinking indicator avec chevron (▶)
2. Cliquer → chevron devient (▼)
3. Détails du reasoning apparaissent dans un bloc gris
4. Re-cliquer → détails se cachent

---

### Test 6: Accessibilité Clavier

**Objectif**: Vérifier la navigation au clavier

**Étapes**:
1. Utiliser Tab pour naviguer
2. Sur le thinking indicator, appuyer sur Enter ou Space
3. Sur les tool executions, appuyer sur Enter ou Space

**Résultat attendu**:
- ✅ Tab focus visible
- ✅ Enter/Space ouvre/ferme les éléments collapsibles
- ✅ Pas de piège au clavier

---

### Test 7: Responsive Design

**Objectif**: Vérifier l'affichage mobile

**Étapes**:
1. Ouvrir DevTools (F12)
2. Activer le mode responsive
3. Tester différentes tailles d'écran

**Résultat attendu**:
- ✅ Messages utilisateur adaptés
- ✅ Tableaux scrollables horizontalement
- ✅ Code blocks lisibles
- ✅ Thinking indicator visible

---

## 🐛 Troubleshooting

### Problème: Pas d'indicateur "Thinking"

**Cause**: L'agent n'envoie pas l'événement 'thinking'

**Solution**: Vérifier que l'agent app-v4 émet:
```python
yield f"data: {json.dumps({'type': 'thinking', 'data': 'Analyzing...'})}\n\n"
```

### Problème: Markdown non rendu

**Cause**: Composant MessageContent non importé

**Solution**: Vérifier l'import dans ChatInterface.tsx:
```typescript
import MessageContent from "../../components/ui/MessageContent";
```

### Problème: Tool executions ne s'affichent pas

**Cause**: Événements SSE mal parsés

**Solution**: Vérifier les logs dans la console:
```
📨 SSE Event received: tool_start {...}
```

### Problème: Streaming lent ou saccadé

**Cause**: Réseau ou performance

**Solution**:
1. Vérifier la latence réseau
2. Ouvrir Network tab dans DevTools
3. Vérifier que les événements SSE arrivent en temps réel

---

## 📊 Critères de Validation

### Must Have ✅
- [ ] Thinking indicator apparaît
- [ ] Markdown rendu correctement
- [ ] Tool executions visibles et collapsibles
- [ ] Streaming fluide sans lag
- [ ] Pas de régression sur l'existant

### Nice to Have ⭐
- [ ] Reasoning collapsible fonctionne
- [ ] Syntax highlighting des code blocks
- [ ] Tableaux responsive
- [ ] Accessibilité clavier complète

---

## 🎯 Scénarios de Test Complets

### Scénario 1: Analyse Simple

**Message**: "What are the top 5 products by revenue?"

**Flux attendu**:
1. ⟳ Thinking...
2. Tool executions (1) → execute_sql
3. Réponse markdown avec tableau

### Scénario 2: Analyse Complexe

**Message**: "Create a comprehensive sales report with charts"

**Flux attendu**:
1. ⟳ Analyzing your request...
2. Tool executions (3):
   - execute_sql
   - create_chart
   - create_dashboard
3. Réponse markdown détaillée avec:
   - Titres
   - Listes
   - Code SQL
   - Liens vers dashboards

### Scénario 3: Erreur de Tool

**Message**: "Query a non-existent table"

**Flux attendu**:
1. ⟳ Thinking...
2. Tool executions (1) → execute_sql ❌ error
3. Réponse markdown expliquant l'erreur

---

## 📝 Notes de Test

### Format des Événements SSE

L'agent doit émettre des événements dans ce format:

```json
// Thinking
{"type": "thinking", "data": "Analyzing your query..."}

// Reasoning (optionnel)
{"type": "reasoning", "data": "I will first check the schema..."}

// Tool start
{"type": "tool_start", "data": {"tool": "execute_sql"}, "meta": {...}}

// Tool result
{"type": "tool_result", "data": {"result": {...}}, "meta": {"tool": "execute_sql"}}

// Content streaming
{"type": "token", "data": "Here "}
{"type": "token", "data": "is "}
{"type": "token", "data": "the result..."}

// Completion
{"type": "done", "data": null}
```

### Logs à Surveiller

Dans la console navigateur:
```
📨 SSE Event received: thinking Analyzing your query...
📨 SSE Event received: tool_start {...}
📨 SSE Event received: token Here
📨 SSE Event received: tool_result {...}
🏁 Received done event, finishing stream
```

---

## ✅ Validation Finale

Une fois tous les tests passés:

1. **Créer une vidéo de démo** montrant:
   - Thinking indicator
   - Tool executions
   - Markdown rendering
   - Streaming fluide

2. **Documenter les bugs** trouvés dans un fichier BUGS.md

3. **Mettre à jour** AGENTIC_EXPERIENCE_INTEGRATION.md avec:
   - Screenshots
   - Résultats des tests
   - Recommandations

4. **Marquer la tâche** comme "done" dans Archon

---

**Dernière mise à jour**: 30/10/2025  
**Version**: 1.0
