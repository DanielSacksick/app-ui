import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import { Responsive, WidthProvider, Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from './card';
import { Button } from './button';
import { Badge } from './badge';
import { Separator } from './separator';
import { ScrollArea } from './scroll-area';
import { 
  Download, 
  FileText, 
  Edit3, 
  Maximize2, 
  Minimize2,
  Eye,
  BarChart3,
  Calendar,
  User,
  Plus,
  Trash2,
  Move,
  Settings,
  Type,
  Image
} from 'lucide-react';

const ResponsiveGridLayout = WidthProvider(Responsive);

interface AnalysisDocumentProps {
  id: string;
  title: string;
  items: GridItem[];
  author?: string;
  createdAt: Date;
  tags?: string[];
  className?: string;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onLayoutChange?: (layout: Layout[]) => void;
}

interface GridItem {
  id: string;
  type: 'markdown' | 'metabase' | 'chart' | 'text';
  title: string;
  content: string;
  config?: {
    embedUrl?: string;
    chartType?: 'bar' | 'line' | 'pie' | 'scatter';
    data?: any;
  };
}

interface GridItemComponentProps {
  item: GridItem;
  isEditMode: boolean;
  onEdit?: (id: string, content: string) => void;
  onDelete?: (id: string) => void;
}

// Composant pour les éléments Markdown
function MarkdownGridItem({ item, isEditMode, onEdit, onDelete }: GridItemComponentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(item.content);

  const handleSave = () => {
    onEdit?.(item.id, editContent);
    setIsEditing(false);
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Type className="h-4 w-4" />
            <CardTitle className="text-sm">{item.title}</CardTitle>
          </div>
          {isEditMode && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit3 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete?.(item.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 h-full">
        <ScrollArea className="h-full">
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full h-32 p-2 text-sm border rounded resize-none"
                placeholder="Markdown content..."
              />
              <div className="flex gap-2">
                <Button size="sm" onClick={handleSave}>Save</Button>
                <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                      <SyntaxHighlighter
                        style={oneDark as any}
                        language={match[1]}
                        PreTag="div"
                        customStyle={{ borderRadius: '0.375rem', fontSize: '0.75rem' }}
                        {...props}
                      >
                        {String(children).replace(/\n$/, '')}
                      </SyntaxHighlighter>
                    ) : (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  }
                }}
              >
                {item.content}
              </ReactMarkdown>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

// Composant pour les iframes Metabase
function MetabaseGridItem({ item, isEditMode, onEdit, onDelete }: GridItemComponentProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editUrl, setEditUrl] = useState(item.config?.embedUrl || '');

  const handleSave = () => {
    onEdit?.(item.id, editUrl);
    setIsEditing(false);
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <CardTitle className="text-sm">{item.title}</CardTitle>
          </div>
          {isEditMode && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                <Edit3 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete?.(item.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 h-full">
        {isEditing ? (
          <div className="space-y-2">
            <input
              type="url"
              value={editUrl}
              onChange={(e) => setEditUrl(e.target.value)}
              className="w-full p-2 text-sm border rounded"
              placeholder="Metabase embed URL..."
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleSave}>Save</Button>
              <Button size="sm" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="h-full">
            {item.config?.embedUrl ? (
              <iframe
                src={item.config.embedUrl}
                className="w-full h-full border-0 rounded"
                title={item.title}
              />
            ) : (
              <div className="h-full bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-900 rounded flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Metabase Dashboard</p>
                  <p className="text-xs">Configure embed URL</p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Composant pour les graphiques
function ChartGridItem({ item, isEditMode, onEdit, onDelete }: GridItemComponentProps) {
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            <CardTitle className="text-sm">{item.title}</CardTitle>
            <Badge variant="outline">{item.config?.chartType}</Badge>
          </div>
          {isEditMode && (
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit?.(item.id, item.content)}
              >
                <Edit3 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete?.(item.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-3 h-full">
        <div className="h-full bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950 dark:to-emerald-900 rounded flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Chart: {item.config?.chartType}</p>
            <p className="text-xs">Interactive visualization</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Composant principal
export function AnalysisDocument({
  id,
  title,
  items,
  author = 'AI Assistant',
  createdAt,
  tags = [],
  className = '',
  isFullscreen = false,
  onToggleFullscreen,
  onLayoutChange
}: AnalysisDocumentProps) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [layouts, setLayouts] = useState<{ [key: string]: Layout[] }>({});

  // Layout par défaut pour les éléments
  const generateDefaultLayout = useCallback((items: GridItem[]): Layout[] => {
    return items.map((item, index) => ({
      i: item.id,
      x: (index % 2) * 6,
      y: Math.floor(index / 2) * 4,
      w: 6,
      h: item.type === 'metabase' ? 6 : 4,
      minW: 3,
      minH: 2
    }));
  }, []);

  const handleLayoutChange = useCallback((layout: Layout[], layouts: { [key: string]: Layout[] }) => {
    setLayouts(layouts);
    onLayoutChange?.(layout);
  }, [onLayoutChange]);

  const handleExportPDF = () => {
    console.log('Export PDF:', id);
  };

  const handleExportPPTX = () => {
    console.log('Export PPTX:', id);
  };

  const handleAddItem = (type: GridItem['type']) => {
    console.log('Add item:', type);
    // TODO: Implémenter l'ajout d'éléments
  };

  const handleEditItem = (itemId: string, content: string) => {
    console.log('Edit item:', itemId, content);
    // TODO: Implémenter l'édition
  };

  const handleDeleteItem = (itemId: string) => {
    console.log('Delete item:', itemId);
    // TODO: Implémenter la suppression
  };

  const renderGridItem = (item: GridItem) => {
    const commonProps = {
      item,
      isEditMode,
      onEdit: handleEditItem,
      onDelete: handleDeleteItem
    };

    switch (item.type) {
      case 'markdown':
        return <MarkdownGridItem {...commonProps} />;
      case 'metabase':
        return <MetabaseGridItem {...commonProps} />;
      case 'chart':
        return <ChartGridItem {...commonProps} />;
      case 'text':
        return <MarkdownGridItem {...commonProps} />;
      default:
        return <div>Unknown item type</div>;
    }
  };

  return (
    <div className={`h-full ${className}`}>
      {/* Header */}
      <div className="p-6 border-b space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <User className="h-3 w-3" />
                {author}
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {createdAt.toLocaleDateString()}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant={isEditMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsEditMode(!isEditMode)}
            >
              <Edit3 className="h-4 w-4 mr-1" />
              {isEditMode ? 'Exit Edit' : 'Edit'}
            </Button>
            {onToggleFullscreen && (
              <Button
                variant="outline"
                size="sm"
                onClick={onToggleFullscreen}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <Download className="h-4 w-4 mr-1" />
              PDF
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPPTX}>
              <FileText className="h-4 w-4 mr-1" />
              PPTX
            </Button>
          </div>

          {/* Add Items (visible en mode édition) */}
          {isEditMode && (
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => handleAddItem('markdown')}>
                <Type className="h-4 w-4 mr-1" />
                Text
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleAddItem('metabase')}>
                <BarChart3 className="h-4 w-4 mr-1" />
                Dashboard
              </Button>
              <Button size="sm" variant="outline" onClick={() => handleAddItem('chart')}>
                <Image className="h-4 w-4 mr-1" />
                Chart
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Grid Layout */}
      <div className="p-6">
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          onLayoutChange={handleLayoutChange}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
          rowHeight={60}
          isDraggable={isEditMode}
          isResizable={isEditMode}
          margin={[16, 16]}
          containerPadding={[0, 0]}
        >
          {items.map((item) => (
            <div key={item.id} className="grid-item">
              {renderGridItem(item)}
            </div>
          ))}
        </ResponsiveGridLayout>

        {/* Empty State */}
        {items.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No content yet</h3>
            <p className="text-sm mb-4">Start by adding some content blocks</p>
            {isEditMode && (
              <div className="flex justify-center gap-2">
                <Button variant="outline" onClick={() => handleAddItem('markdown')}>
                  <Type className="h-4 w-4 mr-1" />
                  Add Text
                </Button>
                <Button variant="outline" onClick={() => handleAddItem('metabase')}>
                  <BarChart3 className="h-4 w-4 mr-1" />
                  Add Dashboard
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Composant pour la liste des analyses (similaire à DashboardList)
interface AnalysisListProps {
  analyses: AnalysisDocumentProps[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  className?: string;
}

export function AnalysisList({
  analyses,
  selectedId,
  onSelect,
  className = ''
}: AnalysisListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTag, setFilterTag] = useState<string>('all');

  // Extraire tous les tags uniques
  const allTags = Array.from(
    new Set(analyses.flatMap(analysis => analysis.tags || []))
  );

  // Filtrer les analyses
  const filteredAnalyses = analyses.filter(analysis => {
    const matchesSearch = analysis.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTag = filterTag === 'all' || (analysis.tags || []).includes(filterTag);
    return matchesSearch && matchesTag;
  });

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search and Filters */}
      <div className="space-y-2">
        <input
          type="text"
          placeholder="Search analyses..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 text-sm border rounded-md"
        />
        <select
          value={filterTag}
          onChange={(e) => setFilterTag(e.target.value)}
          className="w-full px-3 py-2 text-sm border rounded-md"
        >
          <option value="all">All Tags</option>
          {allTags.map(tag => (
            <option key={tag} value={tag}>{tag}</option>
          ))}
        </select>
      </div>

      {/* Analysis List */}
      <ScrollArea className="h-[400px]">
        <div className="space-y-2">
          {filteredAnalyses.map((analysis) => (
            <Card
              key={analysis.id}
              className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                selectedId === analysis.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => onSelect?.(analysis.id)}
            >
              <CardContent className="p-3">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm line-clamp-2">{analysis.title}</h4>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{analysis.createdAt.toLocaleDateString()}</span>
                    <span>{analysis.author}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{analysis.items.length} items</span>
                    <Separator orientation="vertical" className="h-3" />
                    <span>{analysis.items.filter(i => i.type === 'metabase').length} dashboards</span>
                  </div>
                  {analysis.tags && analysis.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {analysis.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {analysis.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{analysis.tags.length - 3}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {filteredAnalyses.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No analyses found</p>
        </div>
      )}
    </div>
  );
}
