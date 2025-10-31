'use client';

import React, { useState } from 'react';
import { ScrollArea } from '../../components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import DashboardCard from './DashboardCard';
import type { DashboardCardProps } from '../types';
import { SearchIcon, FilterIcon, PlusIcon } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { cn } from '../../lib/utils';

export interface DashboardListProps {
  dashboards: DashboardCardProps[];
  className?: string;
  onDashboardClick?: (id: string) => void;
  onDashboardEdit?: (id: string) => void;
  onDashboardDelete?: (id: string) => void;
  onDashboardShare?: (id: string) => void;
  onCreateNew?: () => void;
  isCreating?: boolean;
}

type FilterType = 'all' | 'active' | 'error' | 'recent';
type SortType = 'recent' | 'name' | 'created';

const DashboardList: React.FC<DashboardListProps> = ({
  dashboards,
  className,
  onDashboardClick,
  onDashboardEdit,
  onDashboardDelete,
  onDashboardShare,
  onCreateNew,
  isCreating = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [sortType, setSortType] = useState<SortType>('recent');

  // Filter dashboards based on search and filter type
  const filteredDashboards = dashboards.filter((dashboard) => {
    const matchesSearch = dashboard.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dashboard.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterType === 'all' || 
                         (filterType === 'active' && dashboard.state === 'success') ||
                         (filterType === 'error' && dashboard.state === 'error') ||
                         (filterType === 'recent' && 
                          new Date(dashboard.updatedAt).getTime() > Date.now() - 24 * 60 * 60 * 1000);
    
    return matchesSearch && matchesFilter;
  });

  // Sort dashboards
  const sortedDashboards = [...filteredDashboards].sort((a, b) => {
    switch (sortType) {
      case 'recent':
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      case 'name':
        return a.title.localeCompare(b.title);
      case 'created':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      default:
        return 0;
    }
  });

  const getFilterCount = (type: FilterType) => {
    switch (type) {
      case 'active':
        return dashboards.filter(d => d.state === 'success').length;
      case 'error':
        return dashboards.filter(d => d.state === 'error').length;
      case 'recent':
        return dashboards.filter(d => 
          new Date(d.updatedAt).getTime() > Date.now() - 24 * 60 * 60 * 1000
        ).length;
      default:
        return dashboards.length;
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-lg">Dashboards</h3>
        <Button 
          size="sm" 
          onClick={onCreateNew}
          disabled={isCreating}
          className="gap-2"
        >
          <PlusIcon className="size-4" />
          {isCreating ? 'Creating...' : 'New'}
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="space-y-3 mb-4">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            placeholder="Search dashboards..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2">
          <Select value={filterType} onValueChange={(value: FilterType) => setFilterType(value)}>
            <SelectTrigger className="flex-1">
              <div className="flex items-center gap-2">
                <FilterIcon className="size-4" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">
                All ({getFilterCount('all')})
              </SelectItem>
              <SelectItem value="active">
                Active ({getFilterCount('active')})
              </SelectItem>
              <SelectItem value="error">
                Error ({getFilterCount('error')})
              </SelectItem>
              <SelectItem value="recent">
                Recent ({getFilterCount('recent')})
              </SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortType} onValueChange={(value: SortType) => setSortType(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recent</SelectItem>
              <SelectItem value="name">Name</SelectItem>
              <SelectItem value="created">Created</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results Summary */}
      {searchQuery && (
        <div className="mb-3">
          <Badge variant="secondary" className="text-xs">
            {sortedDashboards.length} result{sortedDashboards.length !== 1 ? 's' : ''} for "{searchQuery}"
          </Badge>
        </div>
      )}

      {/* Dashboard List */}
      <ScrollArea className="flex-1">
        <div className="space-y-3 pr-4">
          {sortedDashboards.length > 0 ? (
            sortedDashboards.map((dashboard) => (
              <DashboardCard
                key={dashboard.id}
                {...dashboard}
                onClick={() => onDashboardClick?.(dashboard.id)}
                onEdit={onDashboardEdit}
                onDelete={onDashboardDelete}
                onShare={onDashboardShare}
                className="w-full"
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="size-16 mx-auto mb-4 bg-muted rounded-lg flex items-center justify-center">
                <div className="size-8 bg-muted-foreground/20 rounded" />
              </div>
              <h4 className="font-medium mb-2">
                {searchQuery ? 'No dashboards found' : 'No dashboards yet'}
              </h4>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery 
                  ? 'Try adjusting your search or filters'
                  : 'Create your first dashboard by chatting with the AI'
                }
              </p>
              {!searchQuery && onCreateNew && (
                <Button variant="outline" onClick={onCreateNew} disabled={isCreating}>
                  <PlusIcon className="size-4 mr-2" />
                  Create Dashboard
                </Button>
              )}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default DashboardList;
