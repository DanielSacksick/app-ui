// Types pour le Canvas Analysis

export type BlockType = 'markdown' | 'chart' | 'iframe' | 'text';

export type BlockState = 'idle' | 'editing' | 'loading' | 'error';

export interface CanvasBlock {
  id: string;
  type: BlockType;
  content: any;
  position: number;
  metadata: {
    createdBy: 'human' | 'ai';
    createdAt: Date;
    lastEditedAt: Date;
  };
  state?: BlockState;
  error?: string;
}

export interface MarkdownBlockContent {
  markdown: string;
  title?: string;
}

export interface ChartBlockContent {
  chartType: 'bar' | 'line' | 'pie' | 'scatter' | 'area';
  data: any[];
  config: {
    xKey?: string;
    yKey?: string;
    title?: string;
    description?: string;
  };
}

export interface IframeBlockContent {
  url: string;
  title?: string;
  height?: number;
}

export interface TextBlockContent {
  text: string;
  title?: string;
  format?: 'plain' | 'rich';
}

export interface BlockActions {
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  onSave?: (id: string, content: any) => void;
}
