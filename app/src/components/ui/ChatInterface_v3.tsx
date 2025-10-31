import React, { useEffect, useState } from "react";
import { Sparkles, Send, Loader2, Database, BarChart3, FileSpreadsheet, Search, Globe, Brain, Zap, Settings } from "lucide-react";
import { Button } from "./button";
import { Card, CardContent } from "./card";
import { Input } from "./input";
import { Badge } from "./badge";
import { Textarea } from "./textarea";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator } from "./dropdown-menu";
import { useChatV4, type ChatMessage, type ToolCall } from "../../client/hooks/useChatV4";

// ---------- Types
interface Source {
  title: string;
  url: string;
}

interface ChatInterfaceV3Props {
  className?: string;
  onArtifactCreate?: (type: 'dashboard' | 'analysis', data: any) => void;
}

// ---------- Mock data and constants
const SUGGESTIONS = [
  "Compare weekly revenue vs last year",
  "Create a dashboard: Margin by product line", 
  "Find anomalies in invoices last 30 days",
  "Which customers churn risk > 0.6?",
  "Export top 100 SKUs with negative margin to CSV",
];

interface AgentTool {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const AGENT_TOOLS: AgentTool[] = [
  { value: "sql", label: "SQL Database", icon: Database },
  { value: "chart", label: "Chart Generation", icon: BarChart3 },
  { value: "dashboard", label: "Dashboard Creation", icon: BarChart3 },
  { value: "excel", label: "Excel Export", icon: FileSpreadsheet },
  { value: "rag", label: "RAG Search", icon: Search },
  { value: "knowledge_graph", label: "Knowledge Graph", icon: Brain },
  { value: "web_search", label: "Web Search", icon: Globe },
];

const QUICK_ACTIONS = [
  "Create a weekly sales dashboard",
  "Explain the margin drop", 
  "Export CSV: top 50 clients 2025"
];

export default function ChatInterfaceV3({ className, onArtifactCreate }: ChatInterfaceV3Props) {
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([
    "sql", "chart", "dashboard"
  ]);

  const toggleTool = (toolValue: string) => {
    setSelectedTools(prev => 
      prev.includes(toolValue) 
        ? prev.filter(t => t !== toolValue)
        : [...prev, toolValue]
    );
  };

  // Use the real chat hook
  const { messages, sendMessage, isLoading, reset, isStreaming } = useChatV4({
    initialMessages: [],
    onError: (error) => {
      console.error('Chat error:', error);
    },
    agentId: 'postgres_enhanced'
  });

  const isFirstMessage = messages.length === 0;

  useEffect(() => {
    const id = setInterval(() => {
      setActiveSuggestion((i) => (i + 1) % SUGGESTIONS.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const handleUseSuggestion = () => setPrompt(SUGGESTIONS[activeSuggestion]);

  const onSubmit = async () => {
    if (!prompt.trim() || isLoading) return;
    
    const message = prompt.trim();
    setPrompt("");
    
    // Call the real chat API
    await sendMessage(message, 'postgres_enhanced');
    
    // Simulate artifact creation if dashboard is mentioned
    if (onArtifactCreate && message.toLowerCase().includes('dashboard')) {
      setTimeout(() => {
        onArtifactCreate('dashboard', {
          title: 'Sales Analysis Dashboard',
          description: 'Generated from your query: ' + message
        });
      }, 2000);
    }
  };


  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  // Landing page mode (no messages yet)
  if (isFirstMessage && messages.length === 0) {
    return (
      <div className={`w-full ${className}`}>
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-2 text-gray-900">
            Lutece - Build Insights Instantly.
          </h1>
          <p className="text-gray-600 text-lg">
            Get insights instantly and make informed decisions.
          </p>
        </div>

        {/* Chat simplifié - container plus petit */}
        <div className="max-w-3xl mx-auto">
          {/* Large Textarea Zone - 3x plus haut */}
          <div className="relative mb-6">
            <Textarea
              placeholder={`${SUGGESTIONS[activeSuggestion]} (Press Enter to send)`}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              className="min-h-[120px] text-lg px-4 py-4 pr-16 rounded-xl border-2 border-gray-200 focus:border-[#1d12ad] focus:ring-2 focus:ring-[#fec312]/20 transition-all shadow-sm resize-none bg-white"
              disabled={isLoading}
            />
            <div className="pointer-events-none absolute right-4 top-4 text-muted-foreground">
              <kbd className="rounded-lg bg-gray-100 px-2 py-1 text-sm font-medium">↩</kbd>
            </div>
            
            {/* Loading indicator inside textarea */}
            {isLoading && (
              <div className="absolute left-4 top-4">
                <Loader2 className="h-4 w-4 animate-spin text-black"/>
              </div>
            )}
          </div>

          {/* Tools Button et Active Tools en ligne */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {/* Tools Button à gauche */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Tools
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <DropdownMenuLabel>Select AI Tools</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {AGENT_TOOLS.map((tool) => (
                  <DropdownMenuCheckboxItem
                    key={tool.value}
                    checked={selectedTools.includes(tool.value)}
                    onCheckedChange={() => toggleTool(tool.value)}
                  >
                    <div className="flex items-center gap-2">
                      <tool.icon className="h-4 w-4" />
                      {tool.label}
                    </div>
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Selected Tools Display à droite */}
            {selectedTools.length > 0 && (
              <>
                <span className="text-sm text-muted-foreground">Active:</span>
                {selectedTools.map((toolValue) => {
                  const tool = AGENT_TOOLS.find(t => t.value === toolValue);
                  return tool ? (
                    <Badge key={toolValue} className="gap-1 bg-[#fec312] text-black hover:bg-[#fec312]/80">
                      {tool.icon && <tool.icon className="h-3 w-3" />}
                      {tool.label}
                    </Badge>
                  ) : null;
                })}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Chat mode (messages exist)
  return (
    <div className={`w-full ${className}`}>
      {/* Messages Area avec background élégant */}
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        {messages.map((message) => (
          <div key={message.id} className="space-y-4">
            {/* Message sans bulles - design simple */}
            <div className="space-y-2">
              <div className={`text-sm font-medium ${
                message.role === 'user' ? 'text-[#1d12ad]' : 'text-gray-700'
              }`}>
                {message.role === 'user' ? 'You' : 'Assistant'}
              </div>
              <div className="text-gray-900">
                {message.isStreaming && message.content === '' ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1d12ad]" />
                    <span className="text-base">Analyzing...</span>
                  </div>
                ) : (
                  <p className="text-base leading-relaxed">{message.content}</p>
                )}
              </div>
            </div>

            {/* Tool Calls avec design moderne */}
            {message.toolCalls && message.toolCalls.length > 0 && (
              <div className="ml-16 space-y-3">
                {message.toolCalls.map((toolCall) => (
                  <Card key={toolCall.id} className="border-l-4 border-l-[#fec312] bg-gray-50/50 shadow-sm">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full bg-[#fec312] flex items-center justify-center">
                          <span className="text-sm font-bold text-[#1d12ad]">🔧</span>
                        </div>
                        <span className="font-semibold text-base text-gray-800">{toolCall.name}</span>
                        <Badge 
                          className={`${
                            toolCall.status === 'running' ? 'bg-blue-100 text-blue-800' : 
                            toolCall.status === 'completed' ? 'bg-green-100 text-green-800' : 
                            'bg-red-100 text-red-800'
                          }`}
                        >
                          {toolCall.status}
                        </Badge>
                      </div>
                      {toolCall.input && (
                        <div className="text-sm text-gray-600 mb-2">
                          <strong>Input:</strong> {JSON.stringify(toolCall.input)}
                        </div>
                      )}
                      {toolCall.output && (
                        <div className="text-sm text-gray-600 mb-2">
                          <strong>Output:</strong> {JSON.stringify(toolCall.output)}
                        </div>
                      )}
                      {toolCall.error && (
                        <div className="text-sm text-red-600">
                          <strong>Error:</strong> {toolCall.error}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Reasoning */}
            {message.reasoning && (
              <div className="ml-12">
                <Card className="border-l-4 border-l-yellow-500">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-sm">🤔 Reasoning</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{message.reasoning}</p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Sources */}
            {message.sources && message.sources.length > 0 && (
              <div className="ml-12">
                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-sm">📚 Sources ({message.sources.length})</span>
                    </div>
                    <div className="space-y-1">
                      {message.sources.map((source, index) => (
                        <a key={index} href={source.url} className="block text-xs text-blue-600 hover:underline">
                          {source.title}
                        </a>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Input Area simple et auto-resize */}
      <div className="sticky bottom-0 bg-white border-t border-gray-200 p-4">
        {/* Tools Button et Active Tools en ligne */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
          {/* Tools Button à gauche */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Settings className="h-4 w-4" />
                Tools
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Select AI Tools</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {AGENT_TOOLS.map((tool) => (
                <DropdownMenuCheckboxItem
                  key={tool.value}
                  checked={selectedTools.includes(tool.value)}
                  onCheckedChange={() => toggleTool(tool.value)}
                >
                  <div className="flex items-center gap-2">
                    <tool.icon className="h-4 w-4" />
                    {tool.label}
                  </div>
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Selected Tools Display à droite */}
          {selectedTools.length > 0 && (
            <>
              <span className="text-sm text-muted-foreground">Active:</span>
              {selectedTools.map((toolValue) => {
                const tool = AGENT_TOOLS.find(t => t.value === toolValue);
                return tool ? (
                  <Badge key={toolValue} className="gap-1 bg-[#fec312] text-black hover:bg-[#fec312]/80">
                    {tool.icon && <tool.icon className="h-3 w-3" />}
                    {tool.label}
                  </Badge>
                ) : null;
              })}
            </>
          )}
        </div>

        {/* Auto-resize Textarea */}
        <div className="relative">
          <Textarea
            placeholder="Continue the conversation... (Press Enter to send)"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyPress={handleKeyPress}
            className="min-h-[40px] max-h-[200px] text-base px-3 py-2 pr-12 rounded-lg border border-gray-300 focus:border-[#1d12ad] focus:ring-1 focus:ring-[#1d12ad] transition-all resize-none bg-white"
            disabled={isLoading}
            rows={1}
            style={{ height: 'auto' }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = target.scrollHeight + 'px';
            }}
          />
          <div className="pointer-events-none absolute right-3 bottom-2 text-muted-foreground">
            <kbd className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium">↩</kbd>
          </div>
          
          {/* Loading indicator */}
          {isLoading && (
            <div className="absolute left-3 bottom-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#1d12ad]"/>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
