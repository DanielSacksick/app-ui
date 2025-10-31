import { type AuthUser } from "wasp/auth";
import React, { useState } from 'react';
import DataAnalystSidebar from "../components/DataAnalystSidebar";
import NavBar from "../../client/components/NavBar/NavBar";
import AnalysisCanvas from "../components/analysis/AnalysisCanvas";
import { useCanvasBlocks } from "../hooks/useCanvasBlocks";
import type { CanvasBlock } from "../components/analysis/types";

interface AnalysisPageProps {
  user: AuthUser;
}

// Navigation items pour le NavBar
const navigationItems = [
  { name: "Insights", to: "/insights" },
  { name: "Dashboards", to: "/dashboards" },
  { name: "Analytics", to: "/analytics" },
  { name: "Connectors", to: "/connectors" },
];

// Mock data pour démonstration
const mockBlocks: CanvasBlock[] = [
  {
    id: 'block-1',
    type: 'markdown',
    content: {
      title: 'Introduction',
      markdown: `# Analyse des Ventes Q4 2024

Cette analyse présente les performances commerciales du dernier trimestre avec des insights clés sur les tendances et opportunités.

## Objectifs
- Identifier les produits les plus performants
- Analyser les tendances régionales
- Recommander des actions pour Q1 2025`
    },
    position: 0,
    metadata: {
      createdBy: 'ai' as const,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      lastEditedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    },
    state: 'idle' as const,
  },
  {
    id: 'block-2',
    type: 'text',
    content: {
      title: 'Résumé Exécutif',
      text: `Les ventes du Q4 2024 ont dépassé les objectifs de 15%, avec une croissance particulièrement forte dans la région EMEA (+23%). 

Les produits phares ont été la gamme Premium qui représente maintenant 40% du chiffre d'affaires total.

Points d'attention : La région APAC montre des signes de ralentissement (-5%) nécessitant une stratégie de relance.`
    },
    position: 1,
    metadata: {
      createdBy: 'ai' as const,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      lastEditedAt: new Date(Date.now() - 30 * 60 * 1000),
    },
    state: 'idle' as const,
  },
];

const AnalysisPage = ({ user }: AnalysisPageProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  
  const {
    blocks,
    addBlock,
    updateBlock,
    deleteBlock,
    moveBlock,
    duplicateBlock,
  } = useCanvasBlocks(mockBlocks);

  const handleBlockAdd = () => {
    addBlock('text', {
      title: 'Nouveau bloc',
      text: 'Commencez à écrire...'
    });
  };

  const blockActions = {
    onSave: updateBlock,
    onDelete: deleteBlock,
    onMoveUp: (id: string) => moveBlock(id, 'up'),
    onMoveDown: (id: string) => moveBlock(id, 'down'),
    onDuplicate: duplicateBlock,
  };

  return (
    <div className="bg-background text-foreground min-h-screen w-full">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <DataAnalystSidebar 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />
        
        {/* Main Content Area */}
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* NavBar */}
          <NavBar navigationItems={navigationItems} />

          <main className="flex-1 overflow-hidden bg-background">
            <AnalysisCanvas
              blocks={blocks}
              onBlockAdd={handleBlockAdd}
              blockActions={blockActions}
            />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPage;
