import React from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, ScatterChart, Scatter, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { cn } from '../../../../lib/utils';
import type { CanvasBlock, ChartBlockContent, BlockActions } from '../types';

interface ChartBlockProps {
  block: CanvasBlock;
  actions?: BlockActions;
  className?: string;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

const ChartBlock: React.FC<ChartBlockProps> = ({ block, actions, className }) => {
  const content = block.content as ChartBlockContent;
  const { chartType, data, config } = content;

  const renderChart = () => {
    const commonProps = {
      data,
      margin: { top: 5, right: 30, left: 20, bottom: 5 }
    };

    switch (chartType) {
      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xKey || 'name'} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey={config.yKey || 'value'} fill="#3b82f6" />
          </BarChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xKey || 'name'} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey={config.yKey || 'value'} stroke="#3b82f6" strokeWidth={2} />
          </LineChart>
        );

      case 'pie':
        return (
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              fill="#8884d8"
              dataKey={config.yKey || 'value'}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid />
            <XAxis dataKey={config.xKey || 'x'} type="number" />
            <YAxis dataKey={config.yKey || 'y'} type="number" />
            <Tooltip cursor={{ strokeDasharray: '3 3' }} />
            <Scatter name="Data" data={data} fill="#3b82f6" />
          </ScatterChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey={config.xKey || 'name'} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Area type="monotone" dataKey={config.yKey || 'value'} stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
          </AreaChart>
        );

      default:
        return <div className="text-muted-foreground">Type de graphique non supporté</div>;
    }
  };

  return (
    <div className={cn(
      "border rounded-lg bg-card overflow-hidden transition-all",
      block.state === 'loading' && "opacity-50",
      className
    )}>
      {/* Header */}
      {config.title && (
        <div className="px-4 py-3 border-b bg-muted/30">
          <h3 className="font-medium text-sm">{config.title}</h3>
          {config.description && (
            <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
          )}
        </div>
      )}

      {/* Chart */}
      <div className="p-4">
        {block.state === 'loading' ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : block.state === 'error' ? (
          <div className="flex items-center justify-center h-64 text-red-500">
            <p>Erreur lors du chargement du graphique</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            {renderChart()}
          </ResponsiveContainer>
        )}
      </div>

      {/* Metadata Footer */}
      <div className="px-4 py-2 border-t bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          Créé par {block.metadata.createdBy === 'ai' ? '🤖 IA' : '👤 Vous'}
        </span>
        <span>
          {data.length} point{data.length > 1 ? 's' : ''} de données
        </span>
      </div>
    </div>
  );
};

export default ChartBlock;
