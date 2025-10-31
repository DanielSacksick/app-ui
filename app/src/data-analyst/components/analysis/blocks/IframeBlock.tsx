import React from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import type { CanvasBlock, IframeBlockContent, BlockActions } from '../types';

interface IframeBlockProps {
  block: CanvasBlock;
  actions?: BlockActions;
  className?: string;
}

const IframeBlock: React.FC<IframeBlockProps> = ({ block, actions, className }) => {
  const content = block.content as IframeBlockContent;
  const height = content.height || 400;

  return (
    <div className={cn(
      "border rounded-lg bg-card overflow-hidden transition-all",
      block.state === 'loading' && "opacity-50",
      className
    )}>
      {/* Header */}
      {content.title && (
        <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between">
          <h3 className="font-medium text-sm">{content.title}</h3>
          <a
            href={content.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
          >
            Ouvrir <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}

      {/* Iframe */}
      <div className="relative" style={{ height: `${height}px` }}>
        {block.state === 'loading' ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : block.state === 'error' ? (
          <div className="flex items-center justify-center h-full text-red-500">
            <p>Erreur lors du chargement du contenu</p>
          </div>
        ) : (
          <iframe
            src={content.url}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-forms"
            title={content.title || 'Embedded content'}
          />
        )}
      </div>

      {/* Metadata Footer */}
      <div className="px-4 py-2 border-t bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Créé par {block.metadata.createdBy === 'ai' ? '🤖 IA' : '👤 Vous'}
        </span>
        <span className="truncate max-w-xs" title={content.url}>
          {content.url}
        </span>
      </div>
    </div>
  );
};

export default IframeBlock;
