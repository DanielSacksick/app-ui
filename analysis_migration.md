Voici un **plan FRONTEND en 10 sprints** pour transformer **/analysis** en **canvas RGL** (2/3 écran, format A4 horizontal) + **chat IA** existant (1/3), avec **blocs WYSIWYG** éditables par humain **et** IA, **menu “⋯”** (Edit / Ask AI / Duplicate / Delete), création de nouveaux blocs (Text / Visualization / Generate with AI), et intégration propre au **stack Wasp**.

---

# Sprint 1 — Socle RGL & Layout 2/3–1/3

**Objectifs**

* Intégrer **react-grid-layout** (Responsive + WidthProvider).
* Split écran : **Canvas (2/3, ratio A4 horizontal)** + **ChatInterface.tsx (1/3)**.
* Préserver la page Analysis existante (feature flag `ANALYSIS_RGL_ENABLED`).

**Livrables**

* `AnalysisCanvasRGL.tsx` (nouvelle implémentation non destructive).
* Wrapper `A4CanvasFrame` imposant ratio (≈ 1.414:1 inversé / 16:9 toléré).
* Responsive breakpoints (lg/md/sm) alignés sur UI actuelle.

**DoD**

* Canvas RGL visible, draggable/resizable (dummy blocks).
* Aucun crash, aucune régression de navigation.
* Toggle entre **ancienne** et **nouvelle** vue stable.

**Tests**

* Rendu desktop ≥1280px, laptop 1024px.
* No CLS majeur au resize drag.

---

# Sprint 2 — Design System des “Cards” (Google-like)

**Objectifs**

* Créer **Card** unifiée (coins très arrondis, ombres douces, padding aéré).
* État focus/drag/resize + survol propres.
* Barre d’entête de bloc avec **titre**, **icône type**, **menu “⋯”** (shadcn `DropdownMenu`).

**Livrables**

* `components/analysis/blocks/CardShell.tsx`
* Tokens Tailwind : radii (2xl), spacing, elevations.
* Variants: `text | markdown | viz | iframe | ai-draft`.

**DoD**

* “⋯” visible sur hover et focus clavier.
* States accessibles (ARIA labels, focus rings).
* Dark mode OK.

**Tests**

* Snapshot visuel sur 3 thèmes (light/dark/system).
* Keyboard nav (Tab/Enter/Esc) menu “⋯”.

---

# Sprint 3 — Types & Contrats Frontend (sans persistance)

**Objectifs**

* Définir **types TS** communs et événements.
* API locale d’orchestration (sans DB) : add / update / move / delete block.

**Livrables**

```ts
// types/analysis.ts
export type BlockType = 'text' | 'markdown' | 'visualization' | 'iframe' | 'ai';
export type BlockId = `blk_${string}`;

export interface GridPos { x:number; y:number; w:number; h:number; }
export interface BlockBase { id: BlockId; type: BlockType; title?: string; layout: GridPos; meta?: Record<string, any>; }

export interface TextBlock extends BlockBase { type:'text'; content: string; }
export interface MarkdownBlock extends BlockBase { type:'markdown'; md: string; }
export interface VizBlock extends BlockBase { type:'visualization'; spec: {/* recharts/vega-lite stub */}; }
export interface IframeBlock extends BlockBase { type:'iframe'; src: string; sandbox?: boolean; }

export type AnyBlock = TextBlock | MarkdownBlock | VizBlock | IframeBlock;
```

* Events: `onBlockAdded`, `onBlockUpdated`, `onLayoutChange`.

**DoD**

* Storybook (ou route dev) rendant chaque block stub.
* No any/unknown dans le domaine.

**Tests**

* Unit TS: type-narrowing par `type` OK.

---

# Sprint 4 — Éditeur WYSIWYG (humain) + Inline mode

**Objectifs**

* Intégrer **TipTap** (ou Lexical) pour **WYSIWYG** (gras, italique, listes, liens, code inline, couleurs basiques).
* Toggle **View / Edit** par bouton “Edit” dans “⋯”.
* Autosave local (debounce 600ms) via Zustand/Context (pas encore DB).

**Livrables**

* `TextBlock.tsx` réécrit avec TipTap.
* Toolbar minimaliste (Bold, Italic, H1/H2, List, Link, Color).
* Placeholder “Tapez votre texte…”.

**DoD**

* Copier/coller propre, paste depuis Word/Docs sans styles toxiques.
* Undo/Redo fonctionnels dans le bloc.

**Tests**

* IME français, accents.
* Long texte (3000+ caractères) OK.

---

# Sprint 5 — Menu “⋯” & “Ask AI” → tag @cardId dans Chat

**Objectifs**

* Menu par bloc : **Edit / Ask AI / Duplicate / Delete**.
* **Ask AI** : ouvre ChatInterface à droite et **insère `@{blockId}`** dans l’input (+ breadcrumb de contexte).
* Hook d’interface: `useChatBridge()` pour envoyer une commande structurée.

**Livrables**

```ts
// hooks/useChatBridge.ts
export function useChatBridge(){ 
  return {
    focusChat: () => {},
    mentionCard: (id: BlockId) => {}, // insère "@blk_xxx " dans l'input
    sendPrompt: (text: string) => {}
  }
}
```

* Prop drilling minimal via context `ChatBridgeProvider`.

**DoD**

* Depuis n’importe quel bloc, “Ask AI” préremplit l’input du chat avec `@blk_...`.
* Pas de perte de saisie existante (merge safe).

**Tests**

* UX: revenir au canvas sans perdre le draft du chat.

---

# Sprint 6 — “New Block” UX (+ Generate with AI en stub)

**Objectifs**

* Bouton “**Nouveau bloc**” (page header) et bouton “+” flottant.
* Modal “Create Block” avec 3 choix : **Text**, **Visualization**, **Generate with AI**.
* Positionnement auto sur la **première place libre** (voir règles du Sprint 7).

**Livrables**

* `NewBlockButton.tsx`, `NewBlockModal.tsx`
* Création de block avec layout par défaut (w=6,h=3 text; w=6,h=6 viz).

**DoD**

* Un clic = un bloc apparaît en haut à gauche libre.
* Focus direct en mode Edit pour Text.

**Tests**

* Double création rapide ne chevauche pas.

---

# Sprint 7 — Règles de layout & Validation UI

**Objectifs**

* Implémenter règles UI côté front :

  * **Remplir une ligne avant d’en commencer une** (packing left-to-right).
  * **Min width/height** par type (ex: bar chart min **12 “grid units”** de hauteur ou **min 300px** selon rowHeight).
  * **Snapping** à la grille (config RGL).
  * **No overlap** (RGL gère, + post-validation).
* Méthode `getNextFreeSpot(blockSize)` + `validateLayout(blocks)`.

**Livrables**

```ts
// gridRules.ts
export const RULES = {
  text: { minW: 3, minH: 2 }, 
  visualization: { minW: 6, minH: 6 }, 
};
export function getNextFreeSpot(current: AnyBlock[], size:{w:number;h:number}): GridPos {}
export function validateLayout(blocks: AnyBlock[]): { ok:boolean; errors?:string[] }
```

**DoD**

* Drag/resize refuse tailles invalides (UI toast + revert).
* Ajout de bloc respecte “remplis une ligne d’abord”.

**Tests**

* Pack de 20 blocs – aucune superposition.

---

# Sprint 8 — VizBlock (stub) & Embeds propres

**Objectifs**

* **VizBlock** : placeholder Recharts (Area/Bar/Line) avec data mock.
* **IframeBlock** : sandbox + allowlist d’attributs.
* Header du Viz : “Edit spec” (stub), “Ask AI”.

**Livrables**

* `VisualizationBlock.tsx`, `IframeBlock.tsx`
* `ChartPlaceholder.tsx` (empty state élégant).

**DoD**

* Au resize, Recharts se re-rend correctement (useResizeObserver).
* Pas d’overflow horizontal.

**Tests**

* 3 graphes simultanés en grille, perf fluide.

---

# Sprint 9 — Persistance côté Wasp (queries/actions **stub**)

> *Côté frontend*, câbler des **hooks Wasp** sans implémenter encore la logique serveur (on garde la même API pour brancher la DB ensuite).

**Objectifs**

* Définir signatures Wasp:

  * `getAnalysis(analysisId) -> { blocks: AnyBlock[] }`
  * `saveBlocks(analysisId, blocks)`
  * `saveLayout(analysisId, layout)`
  * `updateBlock(analysisId, block)`
* Zones de **optimistic UI** + rollback.

**Livrables**

* `services/analysis.client.ts` (wrap des actions/queries Wasp).
* `useAnalysisCanvasState(analysisId)` avec cache local + revalidation.

**DoD**

* Refresh page → on retrouve les blocs depuis **mock query**.
* Actions “save” appelées au debounce (1s) et onUnload guard.

**Tests**

* Mauvaise co (simulée) → rollback visuel et toast.

---

# Sprint 10 — Accessibilité, Performance & Finitions

**Objectifs**

* A11y : rôles ARIA sur cards, toolbars, menus.
* Perf : virtualiser ombres lourdes, limiter re-rendus (memo/selectors).
* Empty states & helpers (tooltips, mini-guides).
* “Duplicate” block + “Drag handle only”.

**Livrables**

* `DragHandle` (icône grip) pour éviter drag lors d’édition texte.
* `HelpPopover` (raccourcis: E pour Edit, ? help).
* Metrics UI (nombre de blocs, densité).

**DoD**

* 60 FPS sur drag (mesure devtools).
* Aucune régression d’interaction chat.
* QA visuelle globale (padding, alignements).

**Tests**

* Lighthouse (accessibility ≥ 90).
* E2E cypress (créer/éditer/supprimer/move).

---

## Notes d’intégration (frontend-only, préparant le backend)

* **Fichiers clés (proposés)**

  ```
  /app/src/data-analyst/components/analysis/
    AnalysisCanvasRGL.tsx
    blocks/
      CardShell.tsx
      TextBlock.tsx
      MarkdownBlock.tsx
      VisualizationBlock.tsx
      IframeBlock.tsx
    modals/
      NewBlockModal.tsx
    hooks/
      useAnalysisCanvasState.ts
      useChatBridge.ts
    utils/
      gridRules.ts
      layoutPacking.ts
  ```
* **ChatBridge** : la mention `@blk_xxx` doit aussi **attacher un metadata** dans l’objet message (frontend) pour que le backend (plus tard) sache à quelle carte se référer.
* **Feature flags** via env client (`VITE_ANALYSIS_RGL=1`) + guard dans la route.

---

## Règles UI récap (côté front)

* **Packing** : remplir ligne par ligne, gauche → droite, puis ligne suivante.
* **Min sizes** : `text (w≥3,h≥2)`, `viz (w≥6,h≥6)` ; blocage au resize via `minW/minH` RGL.
* **A4 frame** : Canvas contraint à un conteneur ratio **~1.4:1** (horizontal), avec scroll interne si overflow.
* **Tactile** : désactiver drag pendant l’édition (ou drag handle).
* **Menu “⋯”** : Edit / Ask AI / Duplicate / Delete (+ plus tard “Convert to …”).

---

## Acceptation globale (front)

* **Zéro régression** : la page /analysis charge, chat fonctionne comme avant.
* **Création & édition** d’un bloc **Text** WYSIWYG fluide.
* **Ask AI** depuis un bloc insère `@{blockId}` dans l’input du chat (et focus).
* **Nouveaux blocs** (Text / Visualization / Generate with AI (stub)) via modal.
* **Règles de layout** effectives (packing, min sizes, no overlap).
* **Design** conforme (google-like, arrondi 2xl, aéré, accessible).
* **Code prêt** à brancher aux **queries/actions Wasp** (sprint backend suivant).

