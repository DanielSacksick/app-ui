'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../../avatar';

interface MessageProps extends React.HTMLAttributes<HTMLDivElement> {
  from: 'user' | 'assistant';
  children: React.ReactNode;
}

const Message = React.forwardRef<HTMLDivElement, MessageProps>(
  ({ className, from, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex gap-3',
          from === 'user' ? 'flex-row-reverse' : 'flex-row',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Message.displayName = 'Message';

interface MessageContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

const MessageContent = React.forwardRef<HTMLDivElement, MessageContentProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'flex-1 rounded-lg bg-muted px-4 py-3 text-sm',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
MessageContent.displayName = 'MessageContent';

interface MessageAvatarProps {
  src?: string;
  name: string;
  className?: string;
}

const MessageAvatar = React.forwardRef<HTMLDivElement, MessageAvatarProps>(
  ({ src, name, className }, ref) => {
    return (
      <Avatar ref={ref} className={cn('h-8 w-8', className)}>
        <AvatarImage src={src} alt={name} />
        <AvatarFallback className="text-xs">
          {name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
    );
  }
);
MessageAvatar.displayName = 'MessageAvatar';

export { Message, MessageContent, MessageAvatar };
