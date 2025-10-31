'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';
import { Button } from '../../button';
import { ChevronDownIcon } from 'lucide-react';

const ConversationContext = React.createContext<{
  scrollToBottom: () => void;
  isAtBottom: boolean;
}>({
  scrollToBottom: () => {},
  isAtBottom: true,
});

interface ConversationProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const Conversation = React.forwardRef<HTMLDivElement, ConversationProps>(
  ({ className, children, ...props }, ref) => {
    const [isAtBottom, setIsAtBottom] = React.useState(true);
    const scrollAreaRef = React.useRef<HTMLDivElement>(null);

    const scrollToBottom = React.useCallback(() => {
      if (scrollAreaRef.current) {
        scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
      }
    }, []);

    const handleScroll = React.useCallback(() => {
      if (scrollAreaRef.current) {
        const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current;
        const atBottom = scrollTop + clientHeight >= scrollHeight - 10;
        setIsAtBottom(atBottom);
      }
    }, []);

    React.useEffect(() => {
      const scrollArea = scrollAreaRef.current;
      if (scrollArea) {
        scrollArea.addEventListener('scroll', handleScroll);
        return () => scrollArea.removeEventListener('scroll', handleScroll);
      }
    }, [handleScroll]);

    return (
      <ConversationContext.Provider value={{ scrollToBottom, isAtBottom }}>
        <div
          ref={ref}
          className={cn('relative flex flex-col overflow-hidden', className)}
          {...props}
        >
          <div
            ref={scrollAreaRef}
            className="flex-1 overflow-y-auto scroll-smooth"
          >
            {children}
          </div>
        </div>
      </ConversationContext.Provider>
    );
  }
);
Conversation.displayName = 'Conversation';

interface ConversationContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const ConversationContent = React.forwardRef<HTMLDivElement, ConversationContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('flex flex-col gap-4 p-4', className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
ConversationContent.displayName = 'ConversationContent';

const ConversationScrollButton = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => {
  const { scrollToBottom, isAtBottom } = React.useContext(ConversationContext);

  if (isAtBottom) return null;

  return (
    <Button
      ref={ref}
      variant="outline"
      size="sm"
      className={cn(
        'absolute bottom-4 left-1/2 -translate-x-1/2 shadow-md',
        className
      )}
      onClick={scrollToBottom}
      {...props}
    >
      <ChevronDownIcon className="h-4 w-4" />
      Scroll to bottom
    </Button>
  );
});
ConversationScrollButton.displayName = 'ConversationScrollButton';

export { Conversation, ConversationContent, ConversationScrollButton };
