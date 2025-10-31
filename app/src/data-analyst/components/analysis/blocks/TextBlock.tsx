import React, { useState, useEffect } from 'react';
import { Edit2, Save, X } from 'lucide-react';
import { Button } from '../../../../components/ui/button';
import { cn } from '../../../../lib/utils';
import type { CanvasBlock, TextBlockContent, BlockActions } from '../types';

interface TextBlockProps {
  block: CanvasBlock;
  actions?: BlockActions;
  className?: string;
}

const TextBlock: React.FC<TextBlockProps> = ({ block, actions, className }) => {
  const content = block.content as TextBlockContent;
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(content.text);

  useEffect(() => {
    setEditedText(content.text);
  }, [content.text]);

  const handleSave = () => {
    if (actions?.onSave) {
      actions.onSave(block.id, {
        ...content,
        text: editedText
      });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedText(content.text);
    setIsEditing(false);
  };

  return (
    <div className={cn(
      "border rounded-lg bg-card overflow-hidden transition-all",
      block.state === 'editing' && "ring-2 ring-primary",
      className
    )}>
      {/* Header */}
      {content.title && (
        <div className="px-4 py-3 border-b bg-muted/30 flex items-center justify-between">
          <h3 className="font-medium text-sm">{content.title}</h3>
          <div className="flex items-center gap-1">
            {!isEditing ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="h-7 w-7 p-0"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSave}
                  className="h-7 w-7 p-0 text-green-600 hover:text-green-700"
                >
                  <Save className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  className="h-7 w-7 p-0 text-red-600 hover:text-red-700"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        {isEditing ? (
          <textarea
            value={editedText}
            onChange={(e) => setEditedText(e.target.value)}
            className="w-full min-h-[150px] p-3 border rounded-md text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-y"
            placeholder="Écrivez votre texte ici..."
          />
        ) : (
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <p className="whitespace-pre-wrap text-foreground leading-relaxed">
              {content.text}
            </p>
          </div>
        )}
      </div>

      {/* Metadata Footer */}
      <div className="px-4 py-2 border-t bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Créé par {block.metadata.createdBy === 'ai' ? '🤖 IA' : '👤 Vous'}
        </span>
        <span>
          {content.text.length} caractères
        </span>
      </div>
    </div>
  );
};

export default TextBlock;
