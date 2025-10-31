import { ChatMessage, ToolCall } from '../../../../client/hooks/useChat';
import { AgentEvent, AgentEventKind, ToolStatus } from './agent_timeline';

/**
 * Adaptateur pour convertir les données useChat vers le format AgentTimeline
 * Transforme ChatMessage[] en AgentEvent[] pour l'affichage timeline
 */

export interface TimelineState {
  events: AgentEvent[];
  eventIdCounter: number;
}

/**
 * Convertit un ChatMessage en série d'AgentEvent
 */
export function chatMessageToAgentEvents(
  message: ChatMessage,
  baseEventId: string = message.id
): AgentEvent[] {
  const events: AgentEvent[] = [];
  const timestamp = message.timestamp.toISOString();

  if (message.role === 'user') {
    // Message utilisateur
    events.push({
      id: `${baseEventId}-user`,
      kind: 'user',
      ts: timestamp,
      content: message.content,
    });
  } else if (message.role === 'assistant') {
    // Événement thinking si présent
    if (message.thinking) {
      events.push({
        id: `${baseEventId}-thinking`,
        kind: 'thinking',
        ts: timestamp,
        content: message.thinking,
        streaming: message.isStreaming,
      });
    }

    // Événement plan si présent
    if (message.plan) {
      events.push({
        id: `${baseEventId}-plan`,
        kind: 'plan',
        ts: timestamp,
        content: message.plan,
        streaming: message.isStreaming,
      });
    }

    // Événement reasoning (legacy) si présent
    if (message.reasoning) {
      events.push({
        id: `${baseEventId}-reasoning`,
        kind: 'thinking',
        ts: timestamp,
        content: message.reasoning,
        streaming: message.isStreaming,
      });
    }

    // Événements tool calls
    if (message.toolCalls && message.toolCalls.length > 0) {
      message.toolCalls.forEach((toolCall, index) => {
        events.push({
          id: `${baseEventId}-tool-${index}`,
          kind: 'tool',
          ts: timestamp,
          toolName: toolCall.name,
          status: convertToolStatus(toolCall.status),
          input: formatToolInput(toolCall.input),
          output: formatToolOutput(toolCall.output),
          streaming: message.isStreaming && toolCall.status === 'running',
        });
      });
    }

    // Message de réponse final
    if (message.content) {
      events.push({
        id: `${baseEventId}-answer`,
        kind: 'answer',
        ts: timestamp,
        content: message.content,
      });
    }
  }

  return events;
}

/**
 * Convertit un tableau de ChatMessage en AgentEvent[]
 */
export function chatMessagesToAgentEvents(messages: ChatMessage[]): AgentEvent[] {
  const events: AgentEvent[] = [];
  
  messages.forEach((message) => {
    const messageEvents = chatMessageToAgentEvents(message);
    events.push(...messageEvents);
  });

  return events;
}

/**
 * Convertit le statut d'outil useChat vers AgentTimeline
 */
function convertToolStatus(status: ToolCall['status']): ToolStatus {
  switch (status) {
    case 'running':
      return 'running';
    case 'completed':
      return 'completed';
    case 'error':
      return 'error';
    default:
      return 'running';
  }
}

/**
 * Formate l'input d'un outil pour l'affichage
 */
function formatToolInput(input: any): string | undefined {
  if (!input) return undefined;
  
  if (typeof input === 'string') {
    return input;
  }
  
  try {
    return JSON.stringify(input, null, 2);
  } catch {
    return String(input);
  }
}

/**
 * Formate l'output d'un outil pour l'affichage
 */
function formatToolOutput(output: any): string | undefined {
  if (!output) return undefined;
  
  if (typeof output === 'string') {
    return output;
  }
  
  try {
    return JSON.stringify(output, null, 2);
  } catch {
    return String(output);
  }
}

/**
 * Hook pour maintenir l'état de la timeline en temps réel
 */
export function useTimelineAdapter(messages: ChatMessage[]) {
  const events = React.useMemo(() => {
    return chatMessagesToAgentEvents(messages);
  }, [messages]);

  return { events };
}

// Import React pour le hook
import * as React from 'react';
