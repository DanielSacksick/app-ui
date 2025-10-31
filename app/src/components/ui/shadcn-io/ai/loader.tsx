'use client';

import * as React from 'react';
import { cn } from '../../../../lib/utils';

interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: number;
}

const Loader = React.forwardRef<HTMLDivElement, LoaderProps>(
  ({ className, size = 16, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn('animate-spin', className)}
        style={{ width: size, height: size }}
        {...props}
      >
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 12a9 9 0 11-6.219-8.56" />
        </svg>
      </div>
    );
  }
);
Loader.displayName = 'Loader';

export { Loader };
