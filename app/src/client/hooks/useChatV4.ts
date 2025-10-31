import { useState, useCallback, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { getAuthHeaders } from '../auth/token';

export interface ToolCall {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'error';
  input?: any;
  output?: any;
  error?: string;
  duration?: number; // Duration in seconds
  startTime?: number; // Timestamp when tool started
}

export interface StatusUpdate {
  id: string;
  text: string;
  timestamp: Date;
  status?: 'running' | 'completed' | 'error';
  details?: {
    tool?: string;
    arguments?: any;
    result?: any;
    error?: string;
  };
  duration?: number;
}

// Timeline item pour ordre chronologique
export interface TimelineItem {
  id: string;
  type: 'text' | 'status_update' | 'thinking';
  timestamp: Date;
  data: string | StatusUpdate;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  thinking?: string;
  reasoning?: string;
  sources?: Array<{ title: string; url: string }>;
  toolCalls?: ToolCall[];
  statusUpdates?: StatusUpdate[];
  timeline?: TimelineItem[]; // Ordre chronologique des événements
  isStreaming?: boolean;
}

interface UseChatV4Options {
  initialMessages?: ChatMessage[];
  onError?: (error: Error) => void;
  agentId?: string;
}

export const useChatV4 = (options: UseChatV4Options = {}) => {
  const { initialMessages = [], onError, agentId = 'postgres_enhanced' } = options;

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

  // Debug: Log messages changes (disabled in production)
  // useEffect(() => {
  //   console.log('🔍 useChatV4 messages changed:', messages.length, messages.map(m => m.role + ': ' + m.content.slice(0, 30) + (m.content.length > 30 ? '...' : '')));
  // }, [messages]);

  const sendMessage = useCallback(async (content: string, model?: string) => {
    if (!content.trim() || isLoading) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: nanoid(),
      content: content.trim(),
      role: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Create assistant message placeholder
      const assistantMessageId = nanoid();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        content: '',
        role: 'assistant',
        timestamp: new Date(),
        isStreaming: true,
      };

      setMessages(prev => [...prev, assistantMessage]);
      setStreamingMessageId(assistantMessageId);

      // Prepare request for app-v4 API
      const requestBody = {
        agent_id: model || agentId,
        messages: [
          ...messages.map(msg => ({
            role: msg.role,
            content: msg.content,
            metadata: {}
          })),
          {
            role: userMessage.role,
            content: userMessage.content,
            metadata: {}
          }
        ],
        files: [],
        options: {},
        conversation_id: "default"
      };

      // Call app-v4 FastAPI streaming endpoint
      
      const agentApiUrl = import.meta.env.REACT_APP_AGENT_API_URL || 'http://localhost:8003';
      console.log('🔍 Agent API URL:', agentApiUrl, 'from env:', import.meta.env.REACT_APP_AGENT_API_URL);
      console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));
      
      
      const response = await fetch(`${agentApiUrl}/chat/run/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify(requestBody),
        mode: 'cors',
      });

      console.log('📥 Response status:', response.status, response.statusText);
      console.log('📥 Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ HTTP error response:', errorText);
        throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';
      let currentToolCalls: ToolCall[] = [];
      console.log('🔄 Starting SSE stream reading...');
      
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          console.log('✅ Stream reading completed');
          break;
        }
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        console.log('📄 Processing', lines.length, 'lines from stream');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const eventData = line.slice(6).trim();
              if (!eventData) continue;
              
              const event = JSON.parse(eventData);
              console.log('📨 SSE Event received:', event.type, event.data);
              
              // Debug token reception (enabled for debugging)
              if (event.type === 'token') {
                console.log('🔤 Token received:', JSON.stringify(event.data));
              }
              
              setMessages(prev => prev.map(msg => {
                if (msg.id === assistantMessageId) {
                  switch (event.type) {
                    case 'token':
                      // Filtrer les balises XML <use_tool>...</use_tool> du contenu
                      const tokenData = event.data as string;
                      
                      // Accumuler dans un buffer pour détecter les balises complètes
                      const contentBuffer = msg.content + tokenData;
                      
                      // Supprimer les balises <use_tool>...</use_tool>
                      const cleanedContent = contentBuffer.replace(/<use_tool>.*?<\/use_tool>/gs, '');
                      
                      // Si le contenu n'a pas changé après nettoyage, c'est qu'on est peut-être au milieu d'une balise
                      // Dans ce cas, on garde le buffer tel quel pour le prochain token
                      const shouldUpdate = cleanedContent !== msg.content || !tokenData.includes('<');
                      
                      if (!shouldUpdate) {
                        // On est probablement au milieu d'une balise, garder tel quel
                        return { ...msg, content: contentBuffer };
                      }
                      
                      const currentTimeline = msg.timeline || [];
                      
                      // Si le dernier item est du texte, on l'ajoute au même item
                      const lastItem = currentTimeline.length > 0 ? currentTimeline[currentTimeline.length - 1] : null;
                      if (lastItem && lastItem.type === 'text') {
                        // Mettre à jour le dernier item de texte avec le contenu nettoyé
                        const updatedTimeline = [...currentTimeline];
                        const lastTextContent = lastItem.data as string;
                        const newTextContent = (lastTextContent + tokenData).replace(/<use_tool>.*?<\/use_tool>/gs, '');
                        
                        updatedTimeline[updatedTimeline.length - 1] = {
                          ...lastItem,
                          data: newTextContent
                        };
                        return { ...msg, content: cleanedContent, timeline: updatedTimeline };
                      }
                      
                      // Sinon créer un nouvel item de texte (si le token n'est pas vide après nettoyage)
                      const cleanedToken = tokenData.replace(/<use_tool>.*?<\/use_tool>/gs, '');
                      if (cleanedToken) {
                        const newTextItem: TimelineItem = {
                          id: nanoid(),
                          type: 'text',
                          timestamp: new Date(),
                          data: cleanedToken
                        };
                        const newTimeline = [...currentTimeline, newTextItem];
                        return { ...msg, content: cleanedContent, timeline: newTimeline };
                      }
                      
                      return { ...msg, content: cleanedContent };
                      
                    case 'thinking':
                      // Agent is thinking - show discrete indicator
                      return { ...msg, thinking: event.data };
                      
                    case 'reasoning':
                      // Agent reasoning - can be expanded for details
                      return { ...msg, reasoning: event.data };
                      
                    case 'status_update':
                      // Status update - add to statusUpdates array AND timeline
                      const statusUpdate: StatusUpdate = {
                        id: nanoid(),
                        text: typeof event.data === 'string' ? event.data : event.data?.message || 'Processing...',
                        timestamp: new Date(),
                        status: 'running'
                      };
                      
                      // Ajouter à la timeline
                      const currentTimelineForStatus = msg.timeline || [];
                      const statusTimelineItem: TimelineItem = {
                        id: statusUpdate.id,
                        type: 'status_update',
                        timestamp: statusUpdate.timestamp,
                        data: statusUpdate
                      };
                      
                      return {
                        ...msg,
                        statusUpdates: [...(msg.statusUpdates || []), statusUpdate],
                        timeline: [...currentTimelineForStatus, statusTimelineItem]
                      };
                      
                    case 'status':
                      // Les messages de statut sont maintenant gérés dans l'accordion tool executions
                      // Pas besoin de les afficher séparément
                      return msg;
                      
                    case 'tool_start':
                      // Handle tool call start
                      const startToolName = event.meta?.tool || event.data?.tool || 'unknown';
                      const newToolCall: ToolCall = {
                        id: nanoid(),
                        name: startToolName,
                        status: 'running',
                        input: event.data?.input || event.meta?.input,
                        startTime: Date.now()
                      };
                      currentToolCalls.push(newToolCall);
                      return { ...msg, toolCalls: [...currentToolCalls] };
                      
                    case 'tool_result':
                      // Handle tool call result - update the corresponding status update
                      const toolName = event.meta?.tool || event.data?.tool || 'unknown';
                      const toolData = event.data;
                      console.log('🔧 tool_result received:', { toolName, toolData, event });
                      
                      // Find the most recent status update for this tool
                      // Match by checking if the status update text contains the tool name
                      const statusUpdates = msg.statusUpdates || [];
                      const toolStatusIndex = [...statusUpdates].reverse().findIndex(
                        su => {
                          const lowerText = su.text.toLowerCase();
                          const lowerTool = toolName.toLowerCase();
                          return (lowerText.includes(lowerTool) || lowerText.includes(`executing ${lowerTool}`)) 
                                 && su.status === 'running';
                        }
                      );
                      
                      // Convert reversed index back to original array index
                      const actualIndex = toolStatusIndex >= 0 
                        ? statusUpdates.length - 1 - toolStatusIndex 
                        : -1;
                      
                      console.log('🔍 Looking for status update:', { 
                        toolName, 
                        actualIndex, 
                        statusUpdates: statusUpdates.map(su => ({ text: su.text, status: su.status }))
                      });
                      
                      if (actualIndex >= 0) {
                        // Update existing status update with result
                        const updatedStatusUpdates = [...statusUpdates];
                        const startTime = updatedStatusUpdates[actualIndex].timestamp.getTime();
                        const duration = (Date.now() - startTime) / 1000;
                        
                        // Extraire le result et vérifier si c'est une erreur
                        const resultData = toolData?.result || toolData;
                        const hasError = resultData?.error !== undefined;
                        
                        const updatedStatus: StatusUpdate = {
                          ...updatedStatusUpdates[actualIndex],
                          status: hasError ? 'error' : 'completed',
                          duration,
                          details: {
                            tool: toolName,
                            arguments: event.data?.arguments,
                            result: hasError ? undefined : resultData,
                            error: hasError ? resultData.error : undefined
                          }
                        };
                        
                        updatedStatusUpdates[actualIndex] = updatedStatus;
                        
                        // Mettre à jour aussi dans la timeline
                        const updatedTimelineItems = msg.timeline || [];
                        const timelineIndex = updatedTimelineItems.findIndex(
                          item => item.type === 'status_update' && (item.data as StatusUpdate).id === updatedStatus.id
                        );
                        
                        if (timelineIndex >= 0) {
                          updatedTimelineItems[timelineIndex] = {
                            ...updatedTimelineItems[timelineIndex],
                            data: updatedStatus
                          };
                        }
                        
                        console.log('✅ Updated status update:', updatedStatus);
                        return { 
                          ...msg, 
                          statusUpdates: updatedStatusUpdates,
                          timeline: [...updatedTimelineItems]
                        };
                      }
                      
                      console.log('⚠️ No matching status update found, falling back to toolCalls');
                      
                      // Fallback: keep old behavior for tool_start/tool_result pairs
                      const existingToolIndex = currentToolCalls.findIndex(tc => tc.name === toolName && tc.status === 'running');
                      
                      if (existingToolIndex >= 0) {
                        const existingTool = currentToolCalls[existingToolIndex];
                        const duration = existingTool.startTime 
                          ? (Date.now() - existingTool.startTime) / 1000 
                          : event.meta?.duration || undefined;
                        
                        currentToolCalls[existingToolIndex] = {
                          ...existingTool,
                          status: 'completed',
                          output: event.data,
                          duration
                        };
                      }
                      
                      return { ...msg, toolCalls: [...currentToolCalls] };
                      
                    case 'error':
                      // Handle tool error
                      const errorToolName = event.meta?.tool || event.data?.tool || 'unknown';
                      const errorToolIndex = currentToolCalls.findIndex(tc => tc.name === errorToolName);
                      
                      if (errorToolIndex >= 0) {
                        currentToolCalls[errorToolIndex] = {
                          ...currentToolCalls[errorToolIndex],
                          status: 'error',
                          error: typeof event.data === 'string' ? event.data : event.data?.message || 'Unknown error'
                        };
                      } else {
                        currentToolCalls.push({
                          id: nanoid(),
                          name: errorToolName,
                          status: 'error',
                          error: typeof event.data === 'string' ? event.data : event.data?.message || 'Unknown error'
                        });
                      }
                      
                      return { ...msg, toolCalls: [...currentToolCalls] };
                      
                    case 'done':
                      console.log('🏁 Received done event, finishing stream');
                      return { ...msg, isStreaming: false };
                      
                    default:
                      console.log('Unknown event type:', event.type, event);
                      return msg;
                  }
                }
                return msg;
              }));
            } catch (e) {
              console.error('❌ Failed to parse SSE data:', line, e);
              console.error('❌ Parse error details:', {
                line: line,
                error: e,
                eventData: line.slice(6).trim()
              });
            }
          }
        }
      }
      
      // Stream completed successfully
      console.log('✅ Stream completed successfully');
      setIsLoading(false);
      setStreamingMessageId(null);
      
    } catch (error) {
      console.error('❌ Chat error:', error);
      console.error('❌ Error details:', {
        message: (error as Error).message,
        stack: (error as Error).stack,
        name: (error as Error).name
      });
      
      setIsLoading(false);
      setStreamingMessageId(null);
      
      // Don't throw the error - handle it gracefully
      // Add an error message to the chat instead
      const errorMessage: ChatMessage = {
        id: nanoid(),
        content: `Sorry, I encountered an error: ${(error as Error).message}. Please try again.`,
        role: 'assistant',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      // Don't throw - this might cause navigation issues
      return;
    }
  }, [isLoading, onError, streamingMessageId, messages, agentId]);

  const reset = useCallback(() => {
    setMessages(initialMessages);
    setIsLoading(false);
    setStreamingMessageId(null);
  }, [initialMessages]);

  return {
    messages,
    sendMessage,
    isLoading,
    reset,
    isStreaming: streamingMessageId !== null,
  };
};
