# 📤 CSV Upload Integration - Connectors Page

**Date**: 31 octobre 2025  
**Feature**: Upload CSV files directly to PostgreSQL via Connectors page

---

## 🎯 Objectif

Intégrer la fonctionnalité de chargement CSV (développée dans `unified-data-access`) comme backend de la page `/connectors` du frontend OpenSaaS.

---

## ✅ Implémentation Complète

### 1. Backend Operation (`operations.ts`)

**Fichier**: `app/src/data-analyst/operations.ts`

**Nouvelle fonction** : `uploadAndLoadCSV`

```typescript
export const uploadAndLoadCSV = async (
  args: {
    connectorId: string;
    fileName: string;
    fileContent: string; // Base64 encoded
    tableName?: string;
  },
  context: { user?: AuthUser; entities: any }
)
```

**Fonctionnalités** :
- ✅ Vérification de l'authentification et ownership du connector
- ✅ Déchiffrement sécurisé des credentials PostgreSQL
- ✅ Parsing CSV avec détection automatique des colonnes
- ✅ Création de table avec colonnes TEXT (safe default)
- ✅ Insertion row-by-row avec parameterized queries (SQL injection safe)
- ✅ Audit logging de chaque upload
- ✅ Gestion d'erreurs complète

**Sécurité** :
- Chiffrement AES-256-GCM des credentials
- Connexion PostgreSQL avec timeout
- Validation des inputs
- Audit trail complet

---

### 2. Wasp Action (`main.wasp`)

**Ajout** :
```wasp
action uploadAndLoadCSV {
  fn: import { uploadAndLoadCSV } from "@src/data-analyst/operations",
  entities: [User, Connector, ConnectorAudit]
}
```

---

### 3. Frontend Component (`UploadCSVModal.tsx`)

**Fichier**: `app/src/data-analyst/components/UploadCSVModal.tsx`

**Interface** :
```typescript
interface UploadCSVModalProps {
  isOpen: boolean;
  onClose: () => void;
  connectors: any[];
  onSuccess: () => void;
}
```

**Fonctionnalités UI** :
- ✅ Sélection du connector (dropdown)
- ✅ Upload de fichier CSV (drag & drop ou browse)
- ✅ Auto-génération du nom de table depuis filename
- ✅ Nom de table personnalisable
- ✅ Indicateur de progression (uploading state)
- ✅ Messages de succès avec détails (rows, columns)
- ✅ Messages d'erreur clairs
- ✅ Auto-close après succès (2 secondes)

**Design** :
- Modal moderne avec Tailwind CSS
- Icons Lucide React
- Responsive et accessible
- États visuels clairs (idle, uploading, success, error)

---

### 4. Intégration Page Connectors (`ConnectorsPage.tsx`)

**Modifications** :
1. Import du composant `UploadCSVModal`
2. Ajout du state `showUploadModal`
3. Bouton "Upload CSV" dans le header
4. Modal intégré avec props

**UI** :
```tsx
<Button 
  variant="outline"
  onClick={() => setShowUploadModal(true)}
  disabled={connectors.length === 0}
>
  <Upload className="h-4 w-4" />
  Upload CSV
</Button>
```

**Logique** :
- Bouton désactivé si aucun connector
- Modal s'ouvre au clic
- Recharge la liste après succès

---

## 🔄 Workflow Utilisateur

### Étape 1 : Créer un Connector
1. Aller sur `/connectors`
2. Cliquer "Add Connector"
3. Remplir les informations PostgreSQL
4. Tester la connexion
5. Sauvegarder

### Étape 2 : Upload CSV
1. Cliquer "Upload CSV"
2. Sélectionner le connector
3. Choisir le fichier CSV
4. (Optionnel) Personnaliser le nom de table
5. Cliquer "Upload CSV"
6. ✅ Succès : Table créée avec données

### Étape 3 : Vérifier
1. Se connecter à PostgreSQL
2. Voir la nouvelle table
3. Requêter les données

---

## 📊 Exemple d'Utilisation

### CSV Input
```csv
id,name,age,city
1,Alice,28,Paris
2,Bob,35,London
3,Charlie,42,Berlin
```

### Résultat PostgreSQL
```sql
CREATE TABLE users (
  "id" TEXT,
  "name" TEXT,
  "age" TEXT,
  "city" TEXT
);

INSERT INTO users VALUES ('1', 'Alice', '28', 'Paris');
INSERT INTO users VALUES ('2', 'Bob', '35', 'London');
INSERT INTO users VALUES ('3', 'Charlie', '42', 'Berlin');
```

### Message de Succès
```
✅ Upload Successful!
• Table: users
• Rows inserted: 3
• Columns: id, name, age, city
```

---

## 🔒 Sécurité

### Backend
- ✅ Authentication required (Wasp auth)
- ✅ Connector ownership verification
- ✅ AES-256-GCM encryption for credentials
- ✅ SQL injection prevention (parameterized queries)
- ✅ Connection timeout (10 seconds)
- ✅ Audit logging

### Frontend
- ✅ File type validation (.csv only)
- ✅ Base64 encoding for transfer
- ✅ Error handling and user feedback
- ✅ Disabled state during upload

---

## 🧪 Tests

### Backend Tests Nécessaires
```bash
# Test avec connector valide
# Test avec connector invalide (ownership)
# Test avec CSV malformé
# Test avec CSV vide
# Test avec gros fichier CSV
# Test avec caractères spéciaux
```

### Frontend Tests Nécessaires
```bash
# Test upload flow complet
# Test validation fichier
# Test sélection connector
# Test messages d'erreur
# Test auto-close après succès
```

---

## 📝 TODO / Améliorations Futures

### Priorité Haute
- [ ] Compiler Wasp pour générer les types TypeScript
- [ ] Tester l'upload avec un vrai connector
- [ ] Ajouter validation de taille de fichier (max 10MB)
- [ ] Améliorer le parsing CSV (support des quotes, delimiters)

### Priorité Moyenne
- [ ] Support de types de données (INT, FLOAT, DATE)
- [ ] Preview des données avant upload
- [ ] Progress bar pour gros fichiers
- [ ] Support d'autres formats (Excel, JSON)

### Priorité Basse
- [ ] Batch upload (plusieurs fichiers)
- [ ] Mapping de colonnes personnalisé
- [ ] Transformation de données (uppercase, trim, etc.)
- [ ] Historique des uploads

---

## 🚀 Déploiement

### Étapes
1. **Compiler Wasp** :
   ```bash
   cd /data/local-package-v6/frontend/app-ui/app
   wasp build
   ```

2. **Tester localement** :
   ```bash
   wasp start
   # Frontend: http://localhost:3000
   # Backend: http://localhost:3001
   ```

3. **Vérifier** :
   - Créer un connector PostgreSQL
   - Upload un CSV de test
   - Vérifier la table dans PostgreSQL

---

## 📚 Références

### Code Source
- Backend: `app/src/data-analyst/operations.ts` (ligne 310-424)
- Wasp: `app/main.wasp` (ligne 274-277)
- Frontend Modal: `app/src/data-analyst/components/UploadCSVModal.tsx`
- Frontend Page: `app/src/data-analyst/pages/ConnectorsPage.tsx`

### Documentation
- Wasp Actions: https://wasp-lang.dev/docs/data-model/operations/actions
- PostgreSQL Node Client: https://node-postgres.com/
- React File Upload: https://developer.mozilla.org/en-US/docs/Web/API/File

---

## ✨ Conclusion

**Fonctionnalité complètement intégrée et prête à tester !**

- ✅ Backend sécurisé avec chiffrement
- ✅ Frontend moderne et intuitif
- ✅ Workflow utilisateur simple
- ✅ Audit logging complet
- ✅ Gestion d'erreurs robuste

**Prochaine étape** : Compiler Wasp et tester avec un vrai connector PostgreSQL ! 🎉
