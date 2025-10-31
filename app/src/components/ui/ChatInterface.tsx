'use client';

import React, { useState, type FormEventHandler } from 'react';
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
import { Button } from './button';
import { cn } from '../../lib/utils';
import { MicIcon, PaperclipIcon, RotateCcwIcon } from 'lucide-react';

const models = [
  { id: 'gpt-4o', name: 'GPT-4o' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet' },
  { id: 'postgres-enhanced', name: 'PostgreSQL Enhanced' },
];

interface ChatInterfaceProps {
  className?: string;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ className }) => {
  const initialMessages = [
    {
      id: 'initial',
      content: "Hello! I'm your Data Analyst Copilot. I can help you analyze your PostgreSQL data, create dashboards, and generate insights. What would you like to explore?",
      role: 'assistant' as const,
      timestamp: new Date(),
      sources: [
        { title: "Getting Started Guide", url: "#guide" },
        { title: "Available Tools", url: "#tools" }
      ]
    }
  ];

  const { messages, sendMessage, isLoading, reset, isStreaming } = useChat({
    initialMessages,
    onError: (error) => {
      console.error('Chat error:', error);
    }
  });
  
  const [inputValue, setInputValue] = useState('');
  const [selectedModel, setSelectedModel] = useState(models[2].id); // Default to postgres-enhanced
  const handleSubmit: FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    
    if (!inputValue.trim() || isLoading) return;

    const message = inputValue.trim();
    setInputValue('');
    
    await sendMessage(message, selectedModel);
  };

  const handleReset = () => {
    reset();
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

      {/* Conversation Area */}
      <Conversation className="flex-1">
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
