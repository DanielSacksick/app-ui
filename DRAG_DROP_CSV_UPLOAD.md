# 🎯 Drag & Drop CSV Upload - Implementation

**Date**: 31 octobre 2025  
**Feature**: Drag & Drop interface pour upload CSV avec shadcn/ui

---

## 🎨 Composant Créé

### FileDropzone Component (`file-dropzone.tsx`)

Composant React réutilisable avec drag & drop natif, inspiré de shadcn/ui.

#### Fonctionnalités

✅ **Drag & Drop Natif**
- Zone de drop visuelle avec feedback
- Highlight au survol (border bleue)
- Support des événements drag (enter, over, leave, drop)

✅ **Click to Browse**
- Input file caché avec overlay cliquable
- Sélection de fichier classique en fallback

✅ **Validation**
- Type de fichier (accept prop)
- Taille maximale (maxSize en MB)
- Messages d'erreur clairs

✅ **États Visuels**
- Idle: Border grise en pointillés
- Dragging: Border bleue + background bleu clair
- Success: Border verte + icône checkmark
- Error: Border rouge + message d'erreur

✅ **UX Moderne**
- Affichage du fichier sélectionné
- Taille formatée (KB, MB, GB)
- Bouton remove avec icône X
- Transitions fluides

---

## 📋 Props Interface

```typescript
interface FileDropzoneProps {
  onFileSelect: (file: File) => void;  // Callback avec le fichier
  accept?: string;                      // Type de fichier (default: '.csv')
  maxSize?: number;                     // Taille max en MB (default: 10)
  disabled?: boolean;                   // État désactivé
  className?: string;                   // Classes Tailwind custom
}
```

---

## 🎯 Intégration dans UploadCSVModal

### Avant (Input File Classique)

```tsx
<input
  type="file"
  accept=".csv"
  onChange={handleFileChange}
/>
```

### Après (Drag & Drop)

```tsx
<FileDropzone
  onFileSelect={handleFileSelect}
  accept=".csv"
  maxSize={10}
  disabled={uploading}
/>
```

---

## 🎨 Design System

### États Visuels

#### 1. État Idle (Aucun fichier)
```
┌─────────────────────────────────┐
│                                 │
│           📤 Upload             │
│                                 │
│   Drag & drop your CSV file     │
│        or click to browse       │
│                                 │
│    .csv files up to 10MB        │
│                                 │
└─────────────────────────────────┘
```

#### 2. État Dragging (Survol)
```
┌═════════════════════════════════┐ (Border bleue)
║  🔵 Background bleu clair       ║
║                                 ║
║     Drop your file here         ║
║                                 ║
└═════════════════════════════════┘
```

#### 3. État Success (Fichier sélectionné)
```
┌─────────────────────────────────┐ (Border verte)
│  📄 users.csv          ✅  ❌   │
│  2.05 KB                        │
└─────────────────────────────────┘
```

#### 4. État Error (Validation échouée)
```
┌─────────────────────────────────┐ (Border rouge)
│  ⚠️  Upload Error          ❌   │
│  File size must be < 10MB       │
└─────────────────────────────────┘
```

---

## 🔧 Fonctionnalités Techniques

### Validation de Fichier

```typescript
const validateFile = (file: File): string | null => {
  // Type de fichier
  if (!file.name.toLowerCase().endsWith('.csv')) {
    return 'Please select a .csv file';
  }

  // Taille
  const fileSizeMB = file.size / (1024 * 1024);
  if (fileSizeMB > maxSize) {
    return `File size must be less than ${maxSize}MB`;
  }

  return null; // Pas d'erreur
};
```

### Gestion du Drag & Drop

```typescript
// Drag Enter: Activer le highlight
const handleDragEnter = (e: React.DragEvent) => {
  e.preventDefault();
  setIsDragging(true);
};

// Drop: Récupérer le fichier
const handleDrop = (e: React.DragEvent) => {
  e.preventDefault();
  setIsDragging(false);
  
  const files = Array.from(e.dataTransfer.files);
  if (files.length > 0) {
    handleFile(files[0]);
  }
};
```

### Format de Taille

```typescript
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};
```

---

## 🎯 Workflow Utilisateur

### Méthode 1 : Drag & Drop

```
1. Ouvrir le modal "Upload CSV"
2. Sélectionner un connector
3. Glisser un fichier CSV depuis l'explorateur
4. Déposer sur la zone de drop
   ↓
5. ✅ Fichier validé et affiché
6. (Optionnel) Modifier le nom de table
7. Cliquer "Upload CSV"
   ↓
8. ✅ Table créée dans PostgreSQL !
```

### Méthode 2 : Click to Browse

```
1. Ouvrir le modal "Upload CSV"
2. Sélectionner un connector
3. Cliquer sur la zone de drop
4. Sélectionner un fichier dans l'explorateur
   ↓
5. ✅ Fichier validé et affiché
6. (Optionnel) Modifier le nom de table
7. Cliquer "Upload CSV"
   ↓
8. ✅ Table créée dans PostgreSQL !
```

---

## 📊 Avantages du Drag & Drop

### UX Améliorée

| Avant | Après |
|-------|-------|
| ❌ Input file basique | ✅ Zone de drop visuelle |
| ❌ Pas de feedback visuel | ✅ Highlight au survol |
| ❌ Validation après sélection | ✅ Validation immédiate |
| ❌ Pas d'info sur le fichier | ✅ Nom + taille affichés |
| ❌ Pas de remove facile | ✅ Bouton X pour remove |

### Accessibilité

- ✅ Fonctionne avec clavier (click to browse)
- ✅ Fonctionne avec souris (drag & drop)
- ✅ Messages d'erreur clairs
- ✅ États visuels distincts
- ✅ Disabled state supporté

---

## 🎨 Styling avec Tailwind CSS

### Classes Dynamiques

```typescript
className={cn(
  'relative border-2 border-dashed rounded-lg transition-all',
  {
    'border-blue-400 bg-blue-50': isDragging,
    'border-gray-300 hover:border-gray-400': !isDragging && !selectedFile,
    'border-green-400 bg-green-50': selectedFile && !error,
    'border-red-400 bg-red-50': error,
    'opacity-50 cursor-not-allowed': disabled,
  }
)}
```

### Transitions

- Border color: `transition-all duration-200`
- Background: Changement instantané
- Icons: `transition-colors`

---

## 🔄 Intégration avec Backend

### Flow Complet

```
Frontend (FileDropzone)
    ↓ onFileSelect(file)
UploadCSVModal
    ↓ handleUpload()
    ├─ Read file as base64
    ├─ Call uploadAndLoadCSV()
    └─ Display result
    ↓
Backend (operations.ts)
    ├─ Decrypt connector credentials
    ├─ Parse CSV
    ├─ Create PostgreSQL table
    ├─ Insert data
    └─ Return result
    ↓
PostgreSQL
    └─ New table with data ✅
```

---

## 📝 Exemple d'Utilisation

### Code Minimal

```tsx
import { FileDropzone } from '@/components/ui/file-dropzone';

function MyComponent() {
  const [file, setFile] = useState<File | null>(null);

  return (
    <FileDropzone
      onFileSelect={(file) => setFile(file)}
      accept=".csv"
      maxSize={10}
    />
  );
}
```

### Avec Validation Custom

```tsx
<FileDropzone
  onFileSelect={(file) => {
    // Validation custom
    if (file.size > 5 * 1024 * 1024) {
      alert('File too large!');
      return;
    }
    setFile(file);
  }}
  accept=".csv,.xlsx"
  maxSize={5}
  disabled={isUploading}
/>
```

---

## 🚀 Prochaines Améliorations

### Priorité Haute
- [ ] Support multi-fichiers (array de files)
- [ ] Preview du contenu CSV (premières lignes)
- [ ] Progress bar pendant l'upload

### Priorité Moyenne
- [ ] Support d'autres formats (Excel, JSON)
- [ ] Mapping de colonnes interactif
- [ ] Détection automatique du délimiteur

### Priorité Basse
- [ ] Compression avant upload
- [ ] Upload par chunks pour gros fichiers
- [ ] Historique des uploads

---

## 🎯 Composants Shadcn Utilisés

Le composant `FileDropzone` est construit avec les primitives shadcn :

- ✅ `cn()` utility pour classes conditionnelles
- ✅ Tailwind CSS pour le styling
- ✅ Lucide React pour les icônes
- ✅ Pattern shadcn pour la structure

**Style**: Cohérent avec le design system shadcn/ui

---

## ✨ Résultat Final

### Avant
```tsx
<input type="file" accept=".csv" />
```
- ❌ Interface basique
- ❌ Pas de drag & drop
- ❌ Pas de validation visuelle

### Après
```tsx
<FileDropzone
  onFileSelect={handleFileSelect}
  accept=".csv"
  maxSize={10}
/>
```
- ✅ Interface moderne et intuitive
- ✅ Drag & drop natif
- ✅ Validation immédiate
- ✅ Feedback visuel complet
- ✅ UX professionnelle

**Le composant est réutilisable dans tout le projet !** 🎉
