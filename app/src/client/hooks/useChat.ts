import { useState, useCallback } from 'react';
import { nanoid } from 'nanoid';

export interface ToolCall {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'error';
  input?: any;
  output?: any;
  error?: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: Date;
  reasoning?: string;
  thinking?: string;
  plan?: string;
  sources?: Array<{ title: string; url: string }>;
  toolCalls?: ToolCall[];
  isStreaming?: boolean;
}

interface UseChatOptions {
  initialMessages?: ChatMessage[];
  onError?: (error: Error) => void;
}

export const useChat = (options: UseChatOptions = {}) => {
  const { initialMessages = [], onError } = options;

  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);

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

      // Use streaming API
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: content,
          model: model || 'postgres-enhanced',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('No response body');
      }

      let buffer = '';
      
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              
              setMessages(prev => prev.map(msg => {
                if (msg.id === assistantMessageId) {
                  switch (data.type) {
                    case 'content':
                      return { ...msg, content: data.content };
                    case 'reasoning':
                      return { ...msg, reasoning: data.reasoning };
                    case 'thinking':
                      return { ...msg, thinking: data.thinking };
                    case 'plan':
                      return { ...msg, plan: data.plan };
                    case 'sources':
                      return { ...msg, sources: data.sources };
                    case 'tool_call':
                      // Add or update tool call
                      const toolCalls = msg.toolCalls || [];
                      const existingToolIndex = toolCalls.findIndex(tc => tc.name === data.tool_name);
                      
                      if (existingToolIndex >= 0) {
                        toolCalls[existingToolIndex] = {
                          ...toolCalls[existingToolIndex],
                          status: 'running',
                          input: data.input
                        };
                      } else {
                        toolCalls.push({
                          id: nanoid(),
                          name: data.tool_name || 'unknown',
                          status: 'running',
                          input: data.input
                        });
                      }
                      
                      return { ...msg, toolCalls };
                    case 'tool_result':
                      // Update tool call with result
                      const updatedToolCalls = (msg.toolCalls || []).map(tc => {
                        if (tc.name === data.tool_name || tc.status === 'running') {
                          return {
                            ...tc,
                            status: 'completed' as const,
                            output: data.result
                          };
                        }
                        return tc;
                      });
                      
                      return { ...msg, toolCalls: updatedToolCalls };
                    case 'tool_error':
                      // Update tool call with error
                      const errorToolCalls = (msg.toolCalls || []).map(tc => {
                        if (tc.name === data.tool_name || tc.status === 'running') {
                          return {
                            ...tc,
                            status: 'error' as const,
                            error: data.error
                          };
                        }
                        return tc;
                      });
                      
                      return { ...msg, toolCalls: errorToolCalls };
                    case 'complete':
                      return { ...msg, isStreaming: false };
                    default:
                      return msg;
                  }
                }
                return msg;
              }));
            } catch (e) {
              console.warn('Failed to parse SSE data:', line);
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      
      // Remove the streaming message and add error message
      setMessages(prev => prev.filter(msg => msg.id !== streamingMessageId));
      
      const errorMessage: ChatMessage = {
        id: nanoid(),
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        role: 'assistant',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
      
      if (onError) {
        onError(error instanceof Error ? error : new Error('Unknown error'));
      }
    } finally {
      setIsLoading(false);
      setStreamingMessageId(null);
    }
  }, [isLoading, onError, streamingMessageId]);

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
