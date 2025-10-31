import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '../../../components/ui/button';
import { cn } from '../../../lib/utils';
import MarkdownBlock from './blocks/MarkdownBlock';
import ChartBlock from './blocks/ChartBlock';
import IframeBlock from './blocks/IframeBlock';
import TextBlock from './blocks/TextBlock';
import type { CanvasBlock, BlockActions } from './types';

interface AnalysisCanvasProps {
  blocks: CanvasBlock[];
  onBlockAdd?: () => void;
  blockActions?: BlockActions;
  className?: string;
}

const AnalysisCanvas: React.FC<AnalysisCanvasProps> = ({
  blocks,
  onBlockAdd,
  blockActions,
  className
}) => {
  const renderBlock = (block: CanvasBlock) => {
    const commonProps = {
      block,
      actions: blockActions,
      className: "mb-4"
    };

    switch (block.type) {
      case 'markdown':
        return <MarkdownBlock key={block.id} {...commonProps} />;
      case 'chart':
        return <ChartBlock key={block.id} {...commonProps} />;
      case 'iframe':
        return <IframeBlock key={block.id} {...commonProps} />;
      case 'text':
        return <TextBlock key={block.id} {...commonProps} />;
      default:
        return null;
    }
  };

  // Trier les blocks par position
  const sortedBlocks = [...blocks].sort((a, b) => a.position - b.position);

  return (
    <div className={cn("h-full overflow-y-auto", className)}>
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Analysis Canvas</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Créez et organisez vos analyses collaborativement avec l'IA
            </p>
          </div>
          <Button onClick={onBlockAdd} className="gap-2">
            <Plus className="h-4 w-4" />
            Nouveau bloc
          </Button>
        </div>

        {/* Blocks */}
        {sortedBlocks.length > 0 ? (
          <div className="space-y-4">
            {sortedBlocks.map(renderBlock)}
          </div>
        ) : (
          <div className="border-2 border-dashed border-muted rounded-lg p-12 text-center">
            <div className="max-w-md mx-auto">
              <h3 className="text-lg font-medium mb-2">Canvas vide</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Commencez par ajouter un bloc ou demandez à l'IA de générer du contenu
              </p>
              <Button onClick={onBlockAdd} className="gap-2">
                <Plus className="h-4 w-4" />
                Ajouter votre premier bloc
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisCanvas;
