import { useState, useCallback } from 'react';
import type { CanvasBlock, BlockType } from '../components/analysis/types';

export const useCanvasBlocks = (initialBlocks: CanvasBlock[] = []) => {
  const [blocks, setBlocks] = useState<CanvasBlock[]>(initialBlocks);

  const addBlock = useCallback((type: BlockType, content: any) => {
    const newBlock: CanvasBlock = {
      id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      content,
      position: blocks.length,
      metadata: {
        createdBy: 'human',
        createdAt: new Date(),
        lastEditedAt: new Date(),
      },
      state: 'idle',
    };
    setBlocks(prev => [...prev, newBlock]);
    return newBlock;
  }, [blocks.length]);

  const updateBlock = useCallback((id: string, content: any) => {
    setBlocks(prev => prev.map(block =>
      block.id === id
        ? {
            ...block,
            content,
            metadata: {
              ...block.metadata,
              lastEditedAt: new Date(),
            },
          }
        : block
    ));
  }, []);

  const deleteBlock = useCallback((id: string) => {
    setBlocks(prev => {
      const filtered = prev.filter(block => block.id !== id);
      // Réorganiser les positions
      return filtered.map((block, index) => ({
        ...block,
        position: index,
      }));
    });
  }, []);

  const moveBlock = useCallback((id: string, direction: 'up' | 'down') => {
    setBlocks(prev => {
      const index = prev.findIndex(block => block.id === id);
      if (index === -1) return prev;

      const newIndex = direction === 'up' ? index - 1 : index + 1;
      if (newIndex < 0 || newIndex >= prev.length) return prev;

      const newBlocks = [...prev];
      [newBlocks[index], newBlocks[newIndex]] = [newBlocks[newIndex], newBlocks[index]];

      // Mettre à jour les positions
      return newBlocks.map((block, idx) => ({
        ...block,
        position: idx,
      }));
    });
  }, []);

  const duplicateBlock = useCallback((id: string) => {
    setBlocks(prev => {
      const blockToDuplicate = prev.find(block => block.id === id);
      if (!blockToDuplicate) return prev;

      const newBlock: CanvasBlock = {
        ...blockToDuplicate,
        id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        position: blockToDuplicate.position + 1,
        metadata: {
          ...blockToDuplicate.metadata,
          createdAt: new Date(),
          lastEditedAt: new Date(),
        },
      };

      // Insérer après le bloc original
      const newBlocks = [
        ...prev.slice(0, blockToDuplicate.position + 1),
        newBlock,
        ...prev.slice(blockToDuplicate.position + 1),
      ];

      // Réorganiser les positions
      return newBlocks.map((block, index) => ({
        ...block,
        position: index,
      }));
    });
  }, []);

  const reorderBlocks = useCallback((startIndex: number, endIndex: number) => {
    setBlocks(prev => {
      const result = Array.from(prev);
      const [removed] = result.splice(startIndex, 1);
      result.splice(endIndex, 0, removed);

      // Mettre à jour les positions
      return result.map((block, index) => ({
        ...block,
        position: index,
      }));
    });
  }, []);

  const clearBlocks = useCallback(() => {
    setBlocks([]);
  }, []);

  return {
    blocks,
    addBlock,
    updateBlock,
    deleteBlock,
    moveBlock,
    duplicateBlock,
    reorderBlocks,
    clearBlocks,
  };
};
