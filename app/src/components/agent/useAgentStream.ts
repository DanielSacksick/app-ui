/**
 * Hook SSE pour le streaming des événements agent
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { AgentEvent, AgentStreamConfig, AgentStreamState, SSEPayload } from '../../types/agent';
import { mapSSEPayloadToEvent, createUserEvent } from '../../lib/agentEventMapper';

export function useAgentStream(config: AgentStreamConfig) {
  const [state, setState] = useState<AgentStreamState>({
    events: [],
    status: 'idle',
    error: undefined,
  });

  const eventSourceRef = useRef<EventSource | null>(null);
  const conversationIdRef = useRef(config.conversationId);

  // Mise à jour de la conversation ID
  useEffect(() => {
    conversationIdRef.current = config.conversationId;
  }, [config.conversationId]);

  // Fonction pour ajouter un événement utilisateur
  const appendUserEvent = useCallback((content: string, userName?: string, avatarUrl?: string) => {
    const userEvent = createUserEvent(content, userName, avatarUrl);
    setState(prev => ({
      ...prev,
      events: [...prev.events, userEvent],
    }));
    return userEvent;
  }, []);

  // Fonction pour envoyer un message utilisateur
  const sendUserMessage = useCallback(async (data: {
    conversationId: string;
    text: string;
    toolSelection?: string;
    context?: any;
  }) => {
    try {
      // Préparer le format attendu par l'agent app-v4
      const requestBody = {
        agent_id: data.toolSelection || 'postgres_enhanced',
        messages: [
          {
            role: 'user',
            content: data.text,
            metadata: {}
          }
        ],
        files: [],
        options: data.context || {},
        conversation_id: data.conversationId
      };

      console.log('📤 Sending to agent:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(`${config.url}/chat/run/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          ...config.headers,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // La réponse sera gérée par le SSE stream
      return response;
    } catch (error) {
      console.error('Error sending message:', error);
      setState(prev => ({
        ...prev,
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
      }));
      throw error;
    }
  }, [config.url, config.headers]);

  // Connexion SSE
  useEffect(() => {
    if (!config.conversationId) return;

    const streamUrl = `${config.url}/stream?conversationId=${encodeURIComponent(config.conversationId)}`;
    
    setState(prev => ({ ...prev, status: 'connecting' }));

    const eventSource = new EventSource(streamUrl);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setState(prev => ({ ...prev, status: 'connected', error: undefined }));
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('📥 Received SSE event:', data);
        
        // L'agent app-v4 envoie des événements avec type: status, token, done
        // Nous devons les convertir vers notre format AgentEvent
        
        if (data.type === 'status') {
          // Événement de statut (thinking, etc.)
          const agentEvent = {
            id: `status-${Date.now()}`,
            kind: 'thinking' as const,
            ts: new Date().toISOString(),
            content: typeof data.data === 'string' ? data.data : data.data?.message || 'Processing...',
            streaming: true,
          };
          
          setState(prev => ({
            ...prev,
            events: [...prev.events, agentEvent],
          }));
        } else if (data.type === 'token') {
          // Token de réponse - accumuler dans le dernier événement answer
          setState(prev => {
            const events = [...prev.events];
            const lastEvent = events[events.length - 1];
            
            if (lastEvent && lastEvent.kind === 'answer') {
              // Ajouter le token au contenu existant
              events[events.length - 1] = {
                ...lastEvent,
                content: (lastEvent as any).content + data.data,
              };
            } else {
              // Créer un nouvel événement answer
              events.push({
                id: `answer-${Date.now()}`,
                kind: 'answer' as const,
                ts: new Date().toISOString(),
                content: data.data,
              });
            }
            
            return { ...prev, events };
          });
        } else if (data.type === 'done') {
          // Marquer la fin du streaming
          setState(prev => ({
            ...prev,
            events: prev.events.map(event => ({
              ...event,
              streaming: false,
            })),
          }));
        }
      } catch (error) {
        console.warn('Failed to parse SSE message:', event.data, error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      setState(prev => ({
        ...prev,
        status: 'error',
        error: 'Connection error',
      }));
    };

    // Cleanup
    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [config.url, config.conversationId]);

  // Cleanup général
  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

  // Fonction pour nettoyer les événements
  const clearEvents = useCallback(() => {
    setState(prev => ({ ...prev, events: [] }));
  }, []);

  return {
    events: state.events,
    status: state.status,
    error: state.error,
    appendUserEvent,
    sendUserMessage,
    clearEvents,
  };
}
