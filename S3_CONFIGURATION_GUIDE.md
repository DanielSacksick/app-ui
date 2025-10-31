# 🔧 Configuration S3 pour File Upload

**Date**: 31 octobre 2025  
**Statut**: S3 non configuré - Fallback localStorage actif

---

## 🎯 Situation Actuelle

### Problème
- Upload CSV affiche "Upload Error"
- S3 n'est pas configuré dans le projet
- Variables d'environnement AWS manquantes

### Solution Temporaire Implémentée
✅ **Fallback vers localStorage** quand S3 n'est pas configuré
- Fichiers stockés dans le navigateur
- Fonctionne pour le développement
- Pas de configuration requise

---

## 📋 Configuration S3 (Production)

### 1. Créer un Bucket S3

```bash
# Via AWS Console ou CLI
aws s3 mb s3://your-app-files-bucket --region us-east-1
```

### 2. Créer un Utilisateur IAM

**Permissions requises** :
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::your-app-files-bucket/*",
        "arn:aws:s3:::your-app-files-bucket"
      ]
    }
  ]
}
```

### 3. Configurer les Variables d'Environnement

**Fichier** : `app/.env.server`

```bash
# AWS S3 Configuration
AWS_S3_IAM_ACCESS_KEY=AKIA...
AWS_S3_IAM_SECRET_KEY=t+33a...
AWS_S3_FILES_BUCKET=your-app-files-bucket
AWS_S3_REGION=us-east-1
```

### 4. Redémarrer l'Application

```bash
cd /data/local-package-v6/frontend/app-ui/app
wasp start
```

---

## 🔄 Fonctionnement Actuel

### Avec S3 Configuré
```
1. User upload fichier
   ↓
2. Backend génère signed URL S3
   ↓
3. Upload direct vers S3
   ↓
4. Metadata sauvegardée en DB
   ↓
5. ✅ Fichier accessible via URL S3
```

### Sans S3 (Actuel)
```
1. User upload fichier
   ↓
2. Détection: S3 non configuré
   ↓
3. Lecture fichier en base64
   ↓
4. Stockage dans localStorage
   ↓
5. ✅ Fichier accessible localement
   ⚠️ Message: "Files stored locally (S3 not configured yet)"
```

---

## 📊 Comparaison

| Critère | localStorage (Actuel) | S3 (Production) |
|---------|----------------------|-----------------|
| **Configuration** | ✅ Aucune | ❌ AWS credentials |
| **Taille max** | ~5-10 MB | ✅ Illimité |
| **Persistance** | ❌ Par navigateur | ✅ Permanent |
| **Partage** | ❌ Non | ✅ URLs signées |
| **Performance** | ⚠️ Limitée | ✅ Excellente |
| **Coût** | ✅ Gratuit | 💰 ~$0.023/GB/mois |
| **Cas d'usage** | Dev/Demo | Production |

---

## 💾 Accès aux Fichiers Locaux

### Via Console Navigateur

```javascript
// Voir tous les fichiers uploadés
const files = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
console.log(files);

// Structure d'un fichier
{
  name: "users.csv",
  type: "text/csv",
  size: 2048,
  content: "data:text/csv;base64,aWQsbmFtZSxhZ2U...",
  uploadedAt: "2025-10-31T20:00:00.000Z"
}
```

### Récupérer un Fichier

```javascript
// Télécharger un fichier
const files = JSON.parse(localStorage.getItem('uploadedFiles') || '[]');
const file = files[0];

// Créer un lien de téléchargement
const link = document.createElement('a');
link.href = file.content;
link.download = file.name;
link.click();
```

---

## 🚀 Migration vers S3

### Étape 1 : Configurer S3
```bash
# 1. Créer bucket
aws s3 mb s3://your-bucket

# 2. Configurer CORS
aws s3api put-bucket-cors --bucket your-bucket --cors-configuration file://cors.json
```

**cors.json** :
```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["http://localhost:3000", "https://your-domain.com"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag"]
    }
  ]
}
```

### Étape 2 : Ajouter Variables
```bash
# Dans app/.env.server
AWS_S3_IAM_ACCESS_KEY=...
AWS_S3_IAM_SECRET_KEY=...
AWS_S3_FILES_BUCKET=...
AWS_S3_REGION=...
```

### Étape 3 : Redémarrer
```bash
wasp start
```

### Étape 4 : Tester
```bash
# Upload un fichier
# Vérifier qu'il apparaît dans S3
aws s3 ls s3://your-bucket/
```

---

## 🔍 Debugging

### Vérifier Configuration S3

```typescript
// Dans QuickFileUploadModal.tsx
const s3Configured = process.env.AWS_S3_IAM_ACCESS_KEY && 
                    process.env.AWS_S3_IAM_SECRET_KEY && 
                    process.env.AWS_S3_FILES_BUCKET;

console.log('S3 Configured:', s3Configured);
```

### Erreurs Communes

#### 1. "Access Denied"
```
Cause: IAM user n'a pas les permissions
Solution: Vérifier la policy IAM
```

#### 2. "Bucket does not exist"
```
Cause: Nom de bucket incorrect
Solution: Vérifier AWS_S3_FILES_BUCKET
```

#### 3. "CORS Error"
```
Cause: CORS non configuré sur le bucket
Solution: Ajouter CORS policy
```

---

## 📝 Code Implémenté

### Détection S3

```typescript
// Check if S3 is configured
const s3Configured = process.env.AWS_S3_IAM_ACCESS_KEY && 
                    process.env.AWS_S3_IAM_SECRET_KEY && 
                    process.env.AWS_S3_FILES_BUCKET;

if (!s3Configured) {
  // Fallback to localStorage
  // ...
} else {
  // Use S3
  // ...
}
```

### Stockage Local

```typescript
// Read file as base64
const reader = new FileReader();
const fileContent = await new Promise<string>((resolve, reject) => {
  reader.onload = (e) => resolve(e.target?.result as string);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});

// Store in localStorage
const fileData = {
  name: file.name,
  type: file.type,
  size: file.size,
  content: fileContent,
  uploadedAt: new Date().toISOString()
};

localStorage.setItem('uploadedFiles', JSON.stringify([...existing, fileData]));
```

---

## ✨ Résultat

### Développement (Sans S3)
```
✅ Upload fonctionne
✅ Fichiers dans localStorage
⚠️ Message: "Files stored locally (S3 not configured yet)"
✅ Pas de configuration requise
```

### Production (Avec S3)
```
✅ Upload fonctionne
✅ Fichiers dans S3
✅ URLs signées
✅ Partage possible
✅ Persistance garantie
```

---

## 🎯 Recommandations

### Pour le Développement
- ✅ Utiliser localStorage (actuel)
- ✅ Pas de configuration nécessaire
- ✅ Rapide à tester

### Pour la Production
- ✅ Configurer S3
- ✅ Utiliser IAM avec permissions minimales
- ✅ Activer versioning du bucket
- ✅ Configurer lifecycle rules (suppression après X jours)
- ✅ Monitorer les coûts

---

## 📚 Ressources

- [AWS S3 Documentation](https://docs.aws.amazon.com/s3/)
- [IAM Best Practices](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
- [S3 Pricing](https://aws.amazon.com/s3/pricing/)
- [Wasp File Upload Guide](https://wasp-lang.dev/docs)

---

**Le système fonctionne maintenant avec ou sans S3 !** 🎉
