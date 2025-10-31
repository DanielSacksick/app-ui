# Dépendances à Installer pour la Page Analysis

## Librairie de Charts
La page Analysis utilise des composants de graphiques qui nécessitent l'installation de Recharts.

### Installation
```bash
cd app
npm install recharts
```

### Utilisation
- **ChartBlock.tsx** : Utilise Recharts pour afficher des graphiques (bar, line, pie, scatter, area)
- Types supportés : BarChart, LineChart, PieChart, ScatterChart, AreaChart
- Configuration responsive avec ResponsiveContainer

## Dépendances Déjà Présentes
Les dépendances suivantes sont déjà installées selon les mémoires du projet :
- ✅ react-markdown (^10.1.0)
- ✅ remark-gfm (^4.0.1)
- ✅ react-syntax-highlighter (^16.0.0)
- ✅ @types/react-syntax-highlighter (^15.5.13)

## Note
L'erreur TypeScript "Cannot find module 'recharts'" sera résolue après l'installation de la dépendance.
