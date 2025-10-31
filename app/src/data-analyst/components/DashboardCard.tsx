'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '../../components/ui/dropdown-menu';
import { Skeleton } from '../../components/ui/skeleton';
import { Badge } from '../../components/ui/badge';
import { cn } from '../../lib/utils';
import { 
  MoreHorizontalIcon, 
  EditIcon, 
  RefreshCwIcon, 
  TrashIcon, 
  ShareIcon,
  ExternalLinkIcon,
  AlertCircleIcon,
  ClockIcon
} from 'lucide-react';

import type { DashboardCardProps } from '../types';

const DashboardCard: React.FC<DashboardCardProps> = ({
  id,
  title,
  description,
  embedUrl,
  thumbnailUrl,
  createdAt,
  updatedAt,
  state = 'idle',
  error,
  className,
  onEdit,
  onRefresh,
  onDelete,
  onShare,
  onClick,
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (onRefresh && !isRefreshing) {
      setIsRefreshing(true);
      try {
        await onRefresh(id);
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  const getStateIndicator = () => {
    switch (state) {
      case 'loading':
        return <Badge variant="secondary" className="gap-1"><ClockIcon className="size-3" />Loading</Badge>;
      case 'error':
        return <Badge variant="destructive" className="gap-1"><AlertCircleIcon className="size-3" />Error</Badge>;
      case 'success':
        return <Badge variant="default" className="gap-1 bg-green-500"><div className="size-2 rounded-full bg-white" />Active</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card 
      className={cn(
        "group relative overflow-hidden transition-all duration-200 hover:shadow-md",
        onClick && "cursor-pointer hover:shadow-lg",
        state === 'error' && "border-destructive/50",
        className
      )}
      onClick={() => onClick?.()}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base font-semibold mb-1 truncate">
              {title}
            </CardTitle>
            {description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {description}
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-2 ml-2">
            {getStateIndicator()}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="size-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontalIcon className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {onEdit && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(id); }}>
                    <EditIcon className="size-4 mr-2" />
                    Edit Dashboard
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuItem 
                  onClick={(e) => { e.stopPropagation(); handleRefresh(); }}
                  disabled={isRefreshing || state === 'loading'}
                >
                  <RefreshCwIcon className={cn("size-4 mr-2", isRefreshing && "animate-spin")} />
                  Refresh
                </DropdownMenuItem>
                
                {onShare && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onShare(id); }}>
                    <ShareIcon className="size-4 mr-2" />
                    Share
                  </DropdownMenuItem>
                )}
                
                {embedUrl && (
                  <DropdownMenuItem onClick={(e) => { e.stopPropagation(); window.open(embedUrl, '_blank'); }}>
                    <ExternalLinkIcon className="size-4 mr-2" />
                    Open in Metabase
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuSeparator />
                
                {onDelete && (
                  <DropdownMenuItem 
                    onClick={(e) => { e.stopPropagation(); onDelete(id); }}
                    className="text-destructive focus:text-destructive"
                  >
                    <TrashIcon className="size-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {/* Dashboard Preview */}
        <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-3">
          {state === 'loading' ? (
            <div className="w-full h-full flex items-center justify-center">
              <div className="space-y-2 w-full p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          ) : state === 'error' ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground">
              <AlertCircleIcon className="size-8 mb-2 text-destructive" />
              <p className="text-sm font-medium">Failed to load dashboard</p>
              {error && (
                <p className="text-xs text-center mt-1 px-2">{error}</p>
              )}
            </div>
          ) : embedUrl ? (
            <iframe
              src={embedUrl}
              className="w-full h-full border-0"
              title={title}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin"
            />
          ) : thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <div className="size-12 mx-auto mb-2 bg-muted-foreground/10 rounded-lg flex items-center justify-center">
                  <div className="size-6 bg-muted-foreground/20 rounded" />
                </div>
                <p className="text-sm">Dashboard Preview</p>
              </div>
            </div>
          )}
        </div>

        {/* Metadata */}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Created {formatDate(createdAt)}</span>
          <span>Updated {formatDate(updatedAt)}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardCard;
