import React, { useState } from 'react';
import { Loader2, ChevronRight, ChevronDown, CheckCircle2, XCircle } from 'lucide-react';
import { statusUpdateTokens } from '../../config/agentStepTokens';

interface StatusUpdateBadgeProps {
  text: string;
  timestamp?: Date;
  className?: string;
  status?: 'running' | 'completed' | 'error';
  details?: any; // Pour les détails expandables (tool results)
  duration?: number;
}

/**
 * StatusUpdateBadge - Affiche un status update de l'agent
 * 
 * Composant discret qui affiche les étapes de traitement de l'agent
 * avec un spinner animé et un texte grisé. Peut être expandable si des détails sont fournis.
 */
export const StatusUpdateBadge: React.FC<StatusUpdateBadgeProps> = ({ 
  text, 
  timestamp, 
  className = '',
  status = 'running',
  details,
  duration
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasDetails = details !== undefined;
  const formatRelativeTime = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 5) return 'just now';
    if (seconds < 60) return `${seconds}s ago`;
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  // Icône selon le statut
  const StatusIcon = () => {
    if (status === 'completed') {
      return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    }
    if (status === 'error') {
      return <XCircle className="h-4 w-4 text-red-600" />;
    }
    return <Loader2 className="h-4 w-4 animate-spin text-blue-600" />;
  };

  return (
    <div className={`py-2 ${className}`}>
      {/* Ligne principale - cliquable si détails disponibles */}
      <div 
        className={`
          flex items-center gap-2 text-base font-medium text-gray-700
          ${hasDetails ? 'cursor-pointer hover:text-gray-900' : ''}
        `}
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
        <StatusIcon />
        <span className="text-gray-800">{text}</span>
        {duration !== undefined && (
          <span className="text-xs text-gray-400">
            ({duration.toFixed(2)}s)
          </span>
        )}
        {timestamp && (
          <span className="text-xs text-gray-400">
            {formatRelativeTime(timestamp)}
          </span>
        )}
        {hasDetails && (
          isExpanded ? (
            <ChevronDown className="h-4 w-4 ml-auto text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 ml-auto text-gray-500" />
          )
        )}
      </div>

      {/* Détails expandables */}
      {hasDetails && isExpanded && details && (
        <div className="ml-5 pl-3 border-l-2 border-gray-200 py-2 space-y-2">
          {/* Arguments */}
          {details.arguments && (
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase mb-1">Arguments</div>
              <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto">
                {JSON.stringify(details.arguments, null, 2)}
              </pre>
            </div>
          )}
          
          {/* Result */}
          {details.result && (
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase mb-1">Result</div>
              <pre className="text-xs bg-gray-50 p-2 rounded overflow-x-auto max-h-48">
                {JSON.stringify(details.result, null, 2)}
              </pre>
            </div>
          )}
          
          {/* Error */}
          {details.error && (
            <div>
              <div className="text-xs font-semibold text-red-600 uppercase mb-1">Error</div>
              <div className="text-xs bg-red-50 text-red-700 p-2 rounded">
                {details.error}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StatusUpdateBadge;
