import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Edit2, Save, X } from 'lucide-react';
import { Button } from '../../../../components/ui/button';
import { cn } from '../../../../lib/utils';
import type { CanvasBlock, MarkdownBlockContent, BlockActions } from '../types';

interface MarkdownBlockProps {
  block: CanvasBlock;
  actions?: BlockActions;
  className?: string;
}

const MarkdownBlock: React.FC<MarkdownBlockProps> = ({ block, actions, className }) => {
  const content = block.content as MarkdownBlockContent;
  const [isEditing, setIsEditing] = useState(false);
  const [editedMarkdown, setEditedMarkdown] = useState(content.markdown);

  useEffect(() => {
    setEditedMarkdown(content.markdown);
  }, [content.markdown]);

  const handleSave = () => {
    if (actions?.onSave) {
      actions.onSave(block.id, {
        ...content,
        markdown: editedMarkdown
      });
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedMarkdown(content.markdown);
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
            value={editedMarkdown}
            onChange={(e) => setEditedMarkdown(e.target.value)}
            className="w-full min-h-[200px] p-3 border rounded-md font-mono text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Écrivez votre markdown ici..."
          />
        ) : (
          <div className="prose prose-sm max-w-none dark:prose-invert">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                code({ node, className, children, ...props }: any) {
                  const match = /language-(\w+)/.exec(className || '');
                  const inline = !match;
                  return !inline && match ? (
                    <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                      <code className={cn("font-mono text-sm", className)} {...props}>
                        {String(children).replace(/\n$/, '')}
                      </code>
                    </pre>
                  ) : (
                    <code className={cn("px-1.5 py-0.5 rounded bg-blue-50 text-blue-600 text-sm font-mono", className)} {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {content.markdown}
            </ReactMarkdown>
          </div>
        )}
      </div>

      {/* Metadata Footer */}
      <div className="px-4 py-2 border-t bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Créé par {block.metadata.createdBy === 'ai' ? '🤖 IA' : '👤 Vous'}
        </span>
        <span>
          Modifié {new Date(block.metadata.lastEditedAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
};

export default MarkdownBlock;
