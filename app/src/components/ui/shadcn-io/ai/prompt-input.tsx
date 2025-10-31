'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';
import { Button } from '../../button';
import { Textarea } from '../../textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../select';
import { SendIcon, StopCircleIcon } from 'lucide-react';

interface PromptInputProps extends React.FormHTMLAttributes<HTMLFormElement> {
  children: React.ReactNode;
}

const PromptInput = React.forwardRef<HTMLFormElement, PromptInputProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <form
        ref={ref}
        className={cn('relative flex flex-col gap-2', className)}
        {...props}
      >
        {children}
      </form>
    );
  }
);
PromptInput.displayName = 'PromptInput';

interface PromptInputTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const PromptInputTextarea = React.forwardRef<HTMLTextAreaElement, PromptInputTextareaProps>(
  ({ className, onChange, ...props }, ref) => {
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);
    
    // Combine refs
    React.useImperativeHandle(ref, () => textareaRef.current!);

    const adjustHeight = React.useCallback(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      // Reset height to auto to get the correct scrollHeight
      textarea.style.height = 'auto';
      
      // Calculate line height (approximately 24px per line)
      const lineHeight = 24;
      const minLines = 2;
      const maxLines = 6;
      
      const minHeight = lineHeight * minLines;
      const maxHeight = lineHeight * maxLines;
      
      // Set height based on content, but within min/max bounds
      const scrollHeight = textarea.scrollHeight;
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      
      textarea.style.height = `${newHeight}px`;
      
      // Enable/disable scrolling based on whether we've reached max height
      if (scrollHeight > maxHeight) {
        textarea.style.overflowY = 'auto';
      } else {
        textarea.style.overflowY = 'hidden';
      }
    }, []);

    // Adjust height on mount and when content changes
    React.useEffect(() => {
      adjustHeight();
    }, [adjustHeight, props.value]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if (form) {
          form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        }
      }
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e);
      // Adjust height after content change
      setTimeout(adjustHeight, 0);
    };

    return (
      <Textarea
        ref={textareaRef}
        className={cn(
          'min-h-[48px] max-h-[144px] resize-none transition-all duration-200 ease-out',
          // Ensure proper spacing to prevent button overlap
          'pr-20', // Right padding to make room for buttons
          className
        )}
        style={{
          lineHeight: '24px', // Consistent line height for calculations
        }}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        {...props}
      />
    );
  }
);
PromptInputTextarea.displayName = 'PromptInputTextarea';

interface PromptInputToolbarProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const PromptInputToolbar = React.forwardRef<HTMLDivElement, PromptInputToolbarProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex items-end justify-between gap-2',
          // Position toolbar to align with bottom of textarea
          'absolute bottom-2 right-2 left-auto',
          // Ensure toolbar stays above textarea content
          'z-10 pointer-events-none',
          className
        )}
        {...props}
      >
        <div className="pointer-events-auto">
          {children}
        </div>
      </div>
    );
  }
);
PromptInputToolbar.displayName = 'PromptInputToolbar';

interface PromptInputToolsProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const PromptInputTools = React.forwardRef<HTMLDivElement, PromptInputToolsProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex items-center gap-1', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
PromptInputTools.displayName = 'PromptInputTools';

interface PromptInputButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const PromptInputButton = React.forwardRef<HTMLButtonElement, PromptInputButtonProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        variant="ghost"
        size="sm"
        className={cn('h-8 px-2', className)}
        {...props}
      >
        {children}
      </Button>
    );
  }
);
PromptInputButton.displayName = 'PromptInputButton';

interface PromptInputSubmitProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  status?: 'ready' | 'streaming';
}

const PromptInputSubmit = React.forwardRef<HTMLButtonElement, PromptInputSubmitProps>(
  ({ className, status = 'ready', ...props }, ref) => {
    return (
      <Button
        ref={ref}
        type="submit"
        size="sm"
        className={cn('h-8 w-8 p-0', className)}
        {...props}
      >
        {status === 'streaming' ? (
          <StopCircleIcon className="h-4 w-4" />
        ) : (
          <SendIcon className="h-4 w-4" />
        )}
      </Button>
    );
  }
);
PromptInputSubmit.displayName = 'PromptInputSubmit';

// Model Select Components
interface PromptInputModelSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  children: React.ReactNode;
}

const PromptInputModelSelect = React.forwardRef<HTMLDivElement, PromptInputModelSelectProps>(
  ({ value, onValueChange, disabled, children }, ref) => {
    return (
      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        {children}
      </Select>
    );
  }
);
PromptInputModelSelect.displayName = 'PromptInputModelSelect';

const PromptInputModelSelectTrigger = SelectTrigger;
const PromptInputModelSelectValue = SelectValue;
const PromptInputModelSelectContent = SelectContent;
const PromptInputModelSelectItem = SelectItem;

export {
  PromptInput,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
  PromptInputButton,
  PromptInputSubmit,
  PromptInputModelSelect,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
};
