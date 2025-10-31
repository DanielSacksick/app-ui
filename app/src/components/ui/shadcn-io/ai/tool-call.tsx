'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';
import { Button } from '../../button';
import { ChevronDownIcon, ChevronRightIcon, TerminalIcon, DatabaseIcon, ChartBarIcon } from 'lucide-react';

interface ToolCallProps extends React.HTMLAttributes<HTMLDivElement> {
  toolName: string;
  status: 'running' | 'completed' | 'error';
  isStreaming?: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(
  ({ className, toolName, status, isStreaming = false, defaultOpen = false, children, ...props }, ref) => {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);

    React.useEffect(() => {
      if (isStreaming || status === 'running') {
        setIsOpen(true);
      }
    }, [isStreaming, status]);

    const getToolIcon = (name: string) => {
      switch (name.toLowerCase()) {
        case 'postgres_tool':
        case 'database':
          return <DatabaseIcon className="h-3 w-3" />;
        case 'chart':
        case 'visualization':
          return <ChartBarIcon className="h-3 w-3" />;
        default:
          return <TerminalIcon className="h-3 w-3" />;
      }
    };

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'running':
          return 'text-blue-600 bg-blue-50 border-blue-200';
        case 'completed':
          return 'text-green-600 bg-green-50 border-green-200';
        case 'error':
          return 'text-red-600 bg-red-50 border-red-200';
        default:
          return 'text-muted-foreground bg-muted/50 border-border';
      }
    };

    return (
      <div
        ref={ref}
        className={cn('space-y-2', className)}
        {...props}
      >
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? (
              <ChevronDownIcon className="h-3 w-3" />
            ) : (
              <ChevronRightIcon className="h-3 w-3" />
            )}
            {getToolIcon(toolName)}
            <span className="font-medium">{toolName}</span>
          </Button>
          <div className={cn(
            'px-2 py-1 rounded-full text-xs font-medium border',
            getStatusColor(status)
          )}>
            {status === 'running' && isStreaming && (
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
                Running
              </div>
            )}
            {status === 'completed' && 'Completed'}
            {status === 'error' && 'Error'}
            {status === 'running' && !isStreaming && 'Running'}
          </div>
        </div>
        
        {isOpen && (
          <div className={cn(
            'rounded-md border p-3 text-xs',
            getStatusColor(status)
          )}>
            {children}
          </div>
        )}
      </div>
    );
  }
);
ToolCall.displayName = 'ToolCall';

export { ToolCall };
