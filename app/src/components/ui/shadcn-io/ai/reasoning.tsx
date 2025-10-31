'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';
import { Button } from '../../button';
import { ChevronDownIcon, ChevronRightIcon } from 'lucide-react';

interface ReasoningProps extends React.HTMLAttributes<HTMLDivElement> {
  isStreaming?: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const Reasoning = React.forwardRef<HTMLDivElement, ReasoningProps>(
  ({ className, isStreaming = false, defaultOpen = false, children, ...props }, ref) => {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);

    React.useEffect(() => {
      if (isStreaming) {
        setIsOpen(true);
      }
    }, [isStreaming]);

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
Reasoning.displayName = 'Reasoning';

interface ReasoningTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
}

const ReasoningTrigger = React.forwardRef<HTMLButtonElement, ReasoningTriggerProps>(
  ({ className, isOpen = false, onToggle, ...props }, ref) => {
    const handleClick = () => {
      onToggle?.(!isOpen);
    };

    return (
      <Button
        ref={ref}
        variant="ghost"
        size="sm"
        className={cn('h-6 gap-1 px-2 text-xs text-muted-foreground hover:text-foreground', className)}
        onClick={handleClick}
        {...props}
      >
        {isOpen ? (
          <ChevronDownIcon className="h-3 w-3" />
        ) : (
          <ChevronRightIcon className="h-3 w-3" />
        )}
        Reasoning
      </Button>
    );
  }
);
ReasoningTrigger.displayName = 'ReasoningTrigger';

interface ReasoningContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const ReasoningContent = React.forwardRef<HTMLDivElement, ReasoningContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-md border border-dashed bg-muted/50 p-3 text-xs text-muted-foreground',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
ReasoningContent.displayName = 'ReasoningContent';

export { Reasoning, ReasoningTrigger, ReasoningContent };
