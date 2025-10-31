import React, { useState } from 'react';
import { Loader2, ChevronDown, ChevronRight } from 'lucide-react';

interface ThinkingIndicatorProps {
  thinkingText?: string;
  reasoning?: string;
  className?: string;
}

/**
 * ThinkingIndicator - Discrete indicator showing agent is thinking
 * Inspired by Cursor/Windsurf's subtle thinking display
 */
export const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({
  thinkingText,
  reasoning,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasDetails = reasoning && reasoning.trim().length > 0;

  return (
    <div className={`mb-3 ${className}`}>
      {/* Main thinking line - always visible */}
      <div
        className={`flex items-center gap-2 text-sm text-gray-500 ${
          hasDetails ? 'cursor-pointer hover:text-gray-700' : ''
        }`}
        onClick={() => hasDetails && setIsExpanded(!isExpanded)}
        role={hasDetails ? 'button' : undefined}
        aria-expanded={hasDetails ? isExpanded : undefined}
        tabIndex={hasDetails ? 0 : undefined}
        onKeyDown={(e) => {
          if (hasDetails && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }
        }}
      >
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        <span className="italic">
          {thinkingText || 'Thinking...'}
        </span>
        {hasDetails && (
          <span className="text-xs text-gray-400">
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </span>
        )}
      </div>

      {/* Expanded reasoning details */}
      {isExpanded && hasDetails && (
        <div className="mt-2 ml-6 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="text-xs font-medium text-gray-600 mb-1">Reasoning:</div>
          <div className="text-sm text-gray-700 whitespace-pre-wrap">
            {reasoning}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThinkingIndicator;
