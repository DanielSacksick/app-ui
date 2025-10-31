/**
 * Mapping payload SSE → AgentEvent[]
 * Gère la conversion des données SSE vers le format AgentTimeline
 */

import { AgentEvent, SSEPayload, ToolEvent } from '../types/agent';

// Patterns pour masquer les outputs sensibles
const SENSITIVE_TOOL_PATTERNS = [
  /qdrant/i,
  /knowledge[_-]?graph/i,
  /graphiti/i,
];

/**
 * Vérifie si un outil doit avoir son output masqué
 */
function shouldHideToolOutput(toolName: string): boolean {
  return SENSITIVE_TOOL_PATTERNS.some(pattern => pattern.test(toolName));
}

/**
 * Génère un ID unique pour un événement
 */
function generateEventId(type: string, timestamp?: string): string {
  const ts = timestamp || new Date().toISOString();
  const random = Math.random().toString(36).substring(2, 8);
  return `${type}-${ts.replace(/[:.]/g, '')}-${random}`;
}

/**
 * Mappe un payload SSE vers un AgentEvent
 */
export function mapSSEPayloadToEvent(payload: SSEPayload): AgentEvent | null {
  const ts = payload.ts || new Date().toISOString();
  const id = generateEventId(payload.type, ts);

  switch (payload.type) {
    case 'thinking':
      return {
        id,
        kind: 'thinking',
        ts,
        content: payload.data?.content || '',
        streaming: payload.data?.streaming || false,
      };

    case 'plan':
      return {
        id,
        kind: 'plan',
        ts,
        content: payload.data?.content || '',
        streaming: payload.data?.streaming || false,
      };

    case 'tool':
      const toolEvent: ToolEvent = {
        id,
        kind: 'tool',
        ts,
        toolName: payload.data?.toolName || 'unknown',
        status: payload.data?.status || 'running',
        input: payload.data?.input,
        streaming: payload.data?.streaming || false,
      };

      // Masquer l'output si l'outil est sensible
      if (shouldHideToolOutput(toolEvent.toolName)) {
        // Garder l'événement mais sans l'output
        toolEvent.output = undefined;
      } else {
        toolEvent.output = payload.data?.output;
      }

      return toolEvent;

    case 'answer':
      return {
        id,
        kind: 'answer',
        ts,
        content: payload.data?.content || '',
      };

    case 'error':
      return {
        id,
        kind: 'error',
        ts,
        message: payload.data?.content || 'Unknown error',
        detail: payload.data?.detail,
      };

    default:
      console.warn('Unknown SSE payload type:', payload.type);
      return null;
  }
}

/**
 * Crée un événement utilisateur
 */
export function createUserEvent(content: string, userName?: string, avatarUrl?: string): AgentEvent {
  return {
    id: generateEventId('user'),
    kind: 'user',
    ts: new Date().toISOString(),
    content,
    name: userName,
    avatarUrl,
  };
}

/**
 * Mappe les données du hook useChat existant vers AgentEvent[]
 * Pour la compatibilité avec l'implémentation existante
 */
export function mapChatMessageToEvents(message: any): AgentEvent[] {
  const events: AgentEvent[] = [];
  const baseId = message.id || generateEventId('msg');
  const ts = message.timestamp?.toISOString() || new Date().toISOString();

  if (message.role === 'user') {
    events.push({
      id: `${baseId}-user`,
      kind: 'user',
      ts,
      content: message.content,
    });
  } else if (message.role === 'assistant') {
    // Thinking/reasoning
    if (message.thinking) {
      events.push({
        id: `${baseId}-thinking`,
        kind: 'thinking',
        ts,
        content: message.thinking,
        streaming: message.isStreaming,
      });
    }

    if (message.reasoning) {
      events.push({
        id: `${baseId}-reasoning`,
        kind: 'thinking',
        ts,
        content: message.reasoning,
        streaming: message.isStreaming,
      });
    }

    // Tool calls
    if (message.toolCalls?.length > 0) {
      message.toolCalls.forEach((toolCall: any, index: number) => {
        const toolEvent: ToolEvent = {
          id: `${baseId}-tool-${index}`,
          kind: 'tool',
          ts,
          toolName: toolCall.name,
          status: toolCall.status,
          input: typeof toolCall.input === 'string' ? toolCall.input : JSON.stringify(toolCall.input, null, 2),
          streaming: message.isStreaming && toolCall.status === 'running',
        };

        // Masquer l'output si nécessaire
        if (shouldHideToolOutput(toolCall.name)) {
          toolEvent.output = undefined;
        } else {
          toolEvent.output = typeof toolCall.output === 'string' ? toolCall.output : JSON.stringify(toolCall.output, null, 2);
        }

        events.push(toolEvent);
      });
    }

    // Answer
    if (message.content) {
      events.push({
        id: `${baseId}-answer`,
        kind: 'answer',
        ts,
        content: message.content,
      });
    }
  }

  return events;
}
