'use client';

import React, { useState, useEffect, type FormEventHandler } from 'react';
import { nanoid } from 'nanoid';
import { useChat } from '../../client/hooks/useChat';
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from './shadcn-io/ai/conversation';
import { Loader } from './shadcn-io/ai/loader';
import { Message, MessageAvatar, MessageContent } from './shadcn-io/ai/message';
import {
  PromptInput,
  PromptInputButton,
  PromptInputModelSelect,
  PromptInputModelSelectContent,
  PromptInputModelSelectItem,
  PromptInputModelSelectTrigger,
  PromptInputModelSelectValue,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputToolbar,
  PromptInputTools,
} from './shadcn-io/ai/prompt-input';
import {
  Reasoning,
  ReasoningContent,
  ReasoningTrigger,
} from './shadcn-io/ai/reasoning';
import { ToolCall } from './shadcn-io/ai/tool-call';
import { Source, Sources, SourcesContent, SourcesTrigger } from './shadcn-io/ai/source';

// Nouveaux imports pour AgentTimeline
import AgentTimeline from '../agent/AgentTimeline';
import { useAgentStream } from '../agent/useAgentStream';
import { mapChatMessageToEvents } from '../../lib/agentEventMapper';

import { Button } from './button';
import { cn } from '../../lib/utils';
import { MicIcon, PaperclipIcon, RotateCcwIcon, ListIcon, MessageSquareIcon } from 'lucide-react';

const models = [
  { id: 'gpt-4o', name: 'GPT-4o' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'postgres-enhanced', name: 'PostgreSQL Enhanced' },
];

interface ChatInterfaceProps {
  className?: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ className }) => {
  const [inputValue, setInputValue] = useState('');
  const [selectedModel, setSelectedModel] = useState(models[2].id);
  const [viewMode, setViewMode] = useState<'chat' | 'timeline'>('timeline'); // Default to timeline
  const [conversationId] = useState(() => nanoid());

  // Hook pour le streaming agent (nouvelle architecture)
  const {
    events: streamEvents,
    status: streamStatus,
    error: streamError,
    appendUserEvent,
    sendUserMessage,
    clearEvents,
  } = useAgentStream({
    url: 'http://localhost:8003', // URL directe pour éviter process.env côté client
    conversationId,
  });

  // Hook chat existant (pour compatibilité) - pas de messages initiaux pour permettre le mode landing
  const { messages, sendMessage, isLoading, reset, isStreaming } = useChat({
    initialMessages: [], // Vide pour permettre le mode landing
    onError: (error) => {
      console.error('Chat error:', error);
    }
  });

  // Convertir les messages existants vers le format AgentEvent pour la timeline
  const chatEvents = React.useMemo(() => {
    return messages.flatMap(mapChatMessageToEvents);
  }, [messages]);

  // Événements à afficher selon le mode
  const displayEvents = viewMode === 'timeline' ? streamEvents : chatEvents;
  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    
    if (!inputValue.trim()) return;

    const message = inputValue.trim();
    setInputValue('');

    if (viewMode === 'timeline') {
      // Nouvelle architecture avec streaming
      appendUserEvent(message, "You");
      try {
        await sendUserMessage({
          conversationId,
          text: message,
          toolSelection: selectedModel,
          context: {},
        });
      } catch (error) {
        console.error('Error sending message via stream:', error);
      }
    } else {
      // Architecture existante
      if (isLoading) return;
      await sendMessage(message, selectedModel);
    }
  };

  const handleReset = () => {
    if (viewMode === 'timeline') {
      clearEvents();
    } else {
      reset();
    }
    setInputValue('');
  };

  return (
    <div className={cn("flex h-full w-full flex-col overflow-hidden rounded-xl border bg-background shadow-sm", className)}>
      {/* Header */}
      <div className="flex items-center justify-between border-b bg-muted/50 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full bg-green-500" />
            <span className="font-medium text-sm">Data Analyst Copilot</span>
          </div>
          <div className="h-4 w-px bg-border" />
          <span className="text-muted-foreground text-xs">
            {models.find(m => m.id === selectedModel)?.name}
          </span>
        </div>
        
        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center rounded-md border bg-background p-1">
            <Button
              variant={viewMode === 'chat' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('chat')}
              className="h-7 px-2 text-xs"
            >
              <MessageSquareIcon className="size-3 mr-1" />
              Chat
            </Button>
            <Button
              variant={viewMode === 'timeline' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('timeline')}
              className="h-7 px-2 text-xs"
            >
              <ListIcon className="size-3 mr-1" />
              Timeline
            </Button>
          </div>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={handleReset}
            className="h-8 px-2"
          >
            <RotateCcwIcon className="size-4" />
            <span className="ml-1">Reset</span>
          </Button>
        </div>
      </div>

      {/* Conversation Area */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'chat' ? (
          <Conversation className="h-full">
            <ConversationContent className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className="space-y-3">
                  <Message from={message.role}>
                    <MessageContent>
                      {message.isStreaming && message.content === '' ? (
                        <div className="flex items-center gap-2">
                          <Loader size={14} />
                          <span className="text-muted-foreground text-sm">Analyzing...</span>
                        </div>
                      ) : (
                        message.content
                      )}
                    </MessageContent>
                    <MessageAvatar 
                      src={message.role === 'user' ? undefined : 'https://github.com/vercel.png'} 
                      name={message.role === 'user' ? 'You' : 'AI'} 
                    />
                  </Message>

                  {/* Tool Calls */}
                  {message.toolCalls && message.toolCalls.length > 0 && (
                    <div className="ml-10 space-y-2">
                      {message.toolCalls.map((toolCall) => (
                        <ToolCall
                          key={toolCall.id}
                          toolName={toolCall.name}
                          status={toolCall.status}
                          isStreaming={message.isStreaming && toolCall.status === 'running'}
                          defaultOpen={toolCall.status === 'running'}
                        >
                          {toolCall.input && (
                            <div className="mb-2">
                              <div className="font-medium text-xs mb-1">Input:</div>
                              <pre className="text-xs bg-background/50 p-2 rounded border overflow-x-auto">
                                {typeof toolCall.input === 'string' ? toolCall.input : JSON.stringify(toolCall.input, null, 2)}
                              </pre>
                            </div>
                          )}
                          {toolCall.output && (
                            <div className="mb-2">
                              <div className="font-medium text-xs mb-1">Output:</div>
                              <pre className="text-xs bg-background/50 p-2 rounded border overflow-x-auto">
                                {typeof toolCall.output === 'string' ? toolCall.output : JSON.stringify(toolCall.output, null, 2)}
                              </pre>
                            </div>
                          )}
                          {toolCall.error && (
                            <div className="mb-2">
                              <div className="font-medium text-xs mb-1 text-red-600">Error:</div>
                              <div className="text-xs text-red-600 bg-red-50 p-2 rounded border">
                                {toolCall.error}
                              </div>
                            </div>
                          )}
                        </ToolCall>
                      ))}
                    </div>
                  )}

                  {/* Reasoning */}
                  {message.reasoning && (
                    <div className="ml-10">
                      <Reasoning isStreaming={message.isStreaming} defaultOpen={false}>
                        <ReasoningTrigger />
                        <ReasoningContent>{message.reasoning}</ReasoningContent>
                      </Reasoning>
                    </div>
                  )}

                  {/* Sources */}
                  {message.sources && message.sources.length > 0 && (
                    <div className="ml-10">
                      <Sources>
                        <SourcesTrigger count={message.sources.length} />
                        <SourcesContent>
                          {message.sources.map((source, index) => (
                            <Source key={index} href={source.url} title={source.title} />
                          ))}
                        </SourcesContent>
                      </Sources>
                    </div>
                  )}
                </div>
              ))}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>
        ) : (
          <div className="h-full overflow-auto p-4">
            <AgentTimeline 
              events={displayEvents}
              className="max-w-4xl mx-auto"
              userName="You"
            />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="border-t p-4">
        <PromptInput onSubmit={handleSubmit}>
          <PromptInputTextarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask me to analyze your data, create dashboards, or generate insights..."
            disabled={isLoading}
          />
          <PromptInputToolbar>
            <PromptInputTools>
              <PromptInputButton disabled={isLoading}>
                <PaperclipIcon size={16} />
              </PromptInputButton>
              <PromptInputButton disabled={isLoading}>
                <MicIcon size={16} />
                <span>Voice</span>
              </PromptInputButton>
              <PromptInputModelSelect 
                value={selectedModel} 
                onValueChange={setSelectedModel}
                disabled={isLoading}
              >
                <PromptInputModelSelectTrigger>
                  <PromptInputModelSelectValue />
                </PromptInputModelSelectTrigger>
                <PromptInputModelSelectContent>
                  {models.map((model) => (
                    <PromptInputModelSelectItem key={model.id} value={model.id}>
                      {model.name}
                    </PromptInputModelSelectItem>
                  ))}
                </PromptInputModelSelectContent>
              </PromptInputModelSelect>
            </PromptInputTools>
            <PromptInputSubmit 
              disabled={!inputValue.trim() || isLoading}
              status={isStreaming ? 'streaming' : 'ready'}
            />
          </PromptInputToolbar>
        </PromptInput>
      </div>
    </div>
  );
};

export default ChatInterface;
