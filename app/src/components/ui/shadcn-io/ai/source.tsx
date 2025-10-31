'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';
import { Button } from '../../button';
import { ChevronDownIcon, ChevronRightIcon, ExternalLinkIcon } from 'lucide-react';

interface SourcesProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const Sources = React.forwardRef<HTMLDivElement, SourcesProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('space-y-2', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Sources.displayName = 'Sources';

interface SourcesTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  count: number;
}

const SourcesTrigger = React.forwardRef<HTMLButtonElement, SourcesTriggerProps>(
  ({ className, count, ...props }, ref) => {
    const [isOpen, setIsOpen] = React.useState(false);

    return (
      <Button
        ref={ref}
        variant="ghost"
        size="sm"
        className={cn('h-6 gap-1 px-2 text-xs text-muted-foreground', className)}
        onClick={() => setIsOpen(!isOpen)}
        {...props}
      >
        {isOpen ? (
          <ChevronDownIcon className="h-3 w-3" />
        ) : (
          <ChevronRightIcon className="h-3 w-3" />
        )}
        Used {count} source{count !== 1 ? 's' : ''}
      </Button>
    );
  }
);
SourcesTrigger.displayName = 'SourcesTrigger';

interface SourcesContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const SourcesContent = React.forwardRef<HTMLDivElement, SourcesContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('space-y-2', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
SourcesContent.displayName = 'SourcesContent';

interface SourceProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  title: string;
  href: string;
}

const Source = React.forwardRef<HTMLAnchorElement, SourceProps>(
  ({ className, title, href, ...props }, ref) => {
    return (
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'flex items-center gap-2 rounded-md border bg-background p-2 text-xs hover:bg-muted/50',
          className
        )}
        {...props}
      >
        <span className="flex-1 truncate">{title}</span>
        <ExternalLinkIcon className="h-3 w-3 flex-shrink-0" />
      </a>
    );
  }
);
Source.displayName = 'Source';

export { Sources, SourcesTrigger, SourcesContent, Source };
