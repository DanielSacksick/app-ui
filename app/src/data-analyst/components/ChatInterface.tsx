import React, { useEffect, useState, useRef } from "react";
import { Sparkles, Send, Loader2, Database, BarChart3, FileSpreadsheet, Search, Globe, Zap, Settings, User, Bot, ChevronDown, ChevronRight, Copy } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Badge } from "../../components/ui/badge";
import { Textarea } from "../../components/ui/textarea";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuLabel, DropdownMenuSeparator } from "../../components/ui/dropdown-menu";
import { useChatV4, type ChatMessage, type ToolCall, type StatusUpdate } from "../../client/hooks/useChatV4";
import MessageContent from "../../components/ui/MessageContent";
import ThinkingIndicator from "../../components/ui/ThinkingIndicator";
import StatusUpdateBadge from "../../components/ui/StatusUpdateBadge";

// ---------- Types
interface Source {
  title: string;
  url: string;
}

// Utilitaire pour copier du JSON
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    // Fallback pour les navigateurs plus anciens
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  }
};

// Composant pour les détails d'un tool run (Arguments/Result)
const ToolRunDetails: React.FC<{ toolCall: ToolCall }> = ({ toolCall }) => {
  const [argumentsExpanded, setArgumentsExpanded] = useState(false);
  const [resultExpanded, setResultExpanded] = useState(false);
  
  // Parser le résultat pour extraire la structure tool/arguments/result
  const parseToolResult = (output: any) => {
    try {
      if (typeof output === 'string') {
        const parsed = JSON.parse(output);
        return parsed;
      }
      return output;
    } catch {
      return output;
    }
  };

  const parsedOutput = toolCall.output ? parseToolResult(toolCall.output) : null;
  const hasStructuredOutput = parsedOutput && 
    typeof parsedOutput === 'object' && 
    (parsedOutput.tool || parsedOutput.arguments || parsedOutput.result);

  if (!hasStructuredOutput && !toolCall.input && !toolCall.output) {
    return null;
  }

  return (
    <div className="mt-2 ml-6 space-y-2">
      {/* Tool Name */}
      {hasStructuredOutput && parsedOutput.tool && (
        <div className="text-sm font-bold text-gray-900">
          {parsedOutput.tool}
        </div>
      )}
      
      {/* Arguments - Collapsible */}
      {(hasStructuredOutput ? parsedOutput.arguments : toolCall.input) && (
        <div>
          <div 
            className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900 py-1"
            onClick={() => setArgumentsExpanded(!argumentsExpanded)}
            role="button"
            aria-expanded={argumentsExpanded}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setArgumentsExpanded(!argumentsExpanded);
              }
            }}
          >
            {argumentsExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
            Arguments
          </div>
          {argumentsExpanded && (
            <div className="mt-2 rounded-md bg-gray-50 border border-gray-200 p-2 font-mono text-xs overflow-auto max-h-48">
              <div className="flex justify-between items-start mb-2">
                <span className="text-gray-500">Arguments</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => copyToClipboard(JSON.stringify(hasStructuredOutput ? parsedOutput.arguments : toolCall.input, null, 2))}
                  title="Copy JSON"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(hasStructuredOutput ? parsedOutput.arguments : toolCall.input, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
      
      {/* Result - Collapsible */}
      {(hasStructuredOutput ? parsedOutput.result : toolCall.output) && (
        <div>
          <div 
            className="flex items-center gap-2 cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900 py-1"
            onClick={() => setResultExpanded(!resultExpanded)}
            role="button"
            aria-expanded={resultExpanded}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setResultExpanded(!resultExpanded);
              }
            }}
          >
            {resultExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
            Result
          </div>
          {resultExpanded && (
            <div className="mt-2 rounded-md bg-gray-50 border border-gray-200 p-2 font-mono text-xs overflow-auto max-h-48">
              <div className="flex justify-between items-start mb-2">
                <span className="text-gray-500">Result</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => copyToClipboard(JSON.stringify(hasStructuredOutput ? parsedOutput.result : toolCall.output, null, 2))}
                  title="Copy JSON"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(hasStructuredOutput ? parsedOutput.result : toolCall.output, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
      
      {/* Erreurs */}
      {toolCall.error && (
        <div className="mt-2 rounded-md bg-red-50 border border-red-200 p-2">
          <div className="text-xs font-medium text-red-500 mb-1">Error:</div>
          <div className="text-xs text-red-700">
            {toolCall.error}
          </div>
        </div>
      )}
    </div>
  );
};

// Composant pour une ligne de tool run dans la top-bar
const ToolRunRow: React.FC<{ toolCall: ToolCall }> = ({ toolCall }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Parser le résultat pour déterminer le statut
  const parseToolResult = (output: any) => {
    try {
      if (typeof output === 'string') {
        const parsed = JSON.parse(output);
        return parsed;
      }
      return output;
    } catch {
      return output;
    }
  };

  const parsedOutput = toolCall.output ? parseToolResult(toolCall.output) : null;
  const isSuccess = parsedOutput?.result?.success !== false;
  const hasDetails = toolCall.input || toolCall.output || toolCall.error;

  return (
    <div>
      {/* Ligne principale du run - Grid layout */}
      <div 
        className="grid grid-cols-[auto_1fr_auto] gap-3 items-center py-2 px-4 hover:bg-[#FAFBFC] cursor-pointer transition-colors"
        onClick={() => hasDetails && setIsExpanded(!isExpanded)}
        role="button"
        aria-expanded={isExpanded}
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && hasDetails) {
            e.preventDefault();
            setIsExpanded(!isExpanded);
          }
        }}
      >
        {/* Pastille de statut */}
        <div className="flex items-center">
          {toolCall.status === 'running' ? (
            <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
          ) : toolCall.status === 'completed' ? (
            <div className="w-3 h-3 rounded-full bg-green-500" />
          ) : (
            <div className="w-3 h-3 rounded-full bg-red-500" />
          )}
        </div>
        
        {/* Nom de l'outil + durée */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-sm text-gray-600 truncate">
            {toolCall.name}
          </span>
          {toolCall.duration !== undefined && (
            <span className="text-xs text-gray-400 whitespace-nowrap">
              ({toolCall.duration.toFixed(2)}s)
            </span>
          )}
        </div>
        
        {/* Badge de statut + chevron */}
        <div className="flex items-center gap-2">
          {toolCall.status === 'completed' && (
            <Badge 
              variant="outline" 
              className={`text-xs ${isSuccess ? 'border-green-500 text-green-700 bg-green-50' : 'border-red-500 text-red-700 bg-red-50'}`}
            >
              {isSuccess ? 'success' : 'error'}
            </Badge>
          )}
          
          {/* Flèche dropdown */}
          {hasDetails && (
            <div>
              {isExpanded ? (
                <ChevronDown className="h-3 w-3 text-gray-400" />
              ) : (
                <ChevronRight className="h-3 w-3 text-gray-400" />
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Détails extensibles */}
      {isExpanded && hasDetails && (
        <div className="px-4 pb-3">
          <ToolRunDetails toolCall={toolCall} />
        </div>
      )}
    </div>
  );
};

// Composant pour les tool executions dans un message
const ToolExecutionsBar: React.FC<{ allToolCalls: ToolCall[] }> = ({ allToolCalls }) => {
  const [isExpanded, setIsExpanded] = useState(() => {
    // Par défaut fermé pour minimiser le bruit visuel
    return false;
  });

  // Toggle l'état d'expansion
  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  // Calculer les statistiques
  const stats = allToolCalls.reduce((acc, tool) => {
    if (tool.status === 'running') acc.pending++;
    else if (tool.status === 'completed') {
      // Vérifier si c'est un succès ou une erreur
      try {
        const parsed = tool.output ? JSON.parse(typeof tool.output === 'string' ? tool.output : JSON.stringify(tool.output)) : null;
        if (parsed?.result?.success === false) {
          acc.error++;
        } else {
          acc.success++;
        }
      } catch {
        acc.success++;
      }
    } else {
      acc.error++;
    }
    return acc;
  }, { success: 0, error: 0, pending: 0 });

  if (allToolCalls.length === 0) return null;

  return (
    <div className="border border-gray-200 rounded-lg bg-gray-50/30">
      {/* Header */}
      <div 
        className="flex items-center justify-between py-3 px-4 cursor-pointer hover:bg-gray-50 transition-colors rounded-t-lg"
        onClick={toggleExpanded}
        role="button"
        aria-expanded={isExpanded}
        aria-controls="tool-executions-list"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleExpanded();
          }
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Tool executions</span>
          <Badge variant="secondary" className="inline-flex items-center px-2 py-0.5 text-xs rounded-full bg-white border border-gray-200 text-gray-600">
            {allToolCalls.length}
          </Badge>
          {/* Mini-récap des statuts */}
          {(stats.success > 0 || stats.error > 0 || stats.pending > 0) && (
            <div className="flex items-center gap-2 text-xs text-gray-500">
              {stats.success > 0 && <span className="text-green-600">{stats.success} success</span>}
              {stats.error > 0 && <span className="text-red-600">{stats.error} error</span>}
              {stats.pending > 0 && <span className="text-blue-600">{stats.pending} pending</span>}
            </div>
          )}
        </div>
        
        {/* Chevron d'état */}
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 text-gray-500" />
        ) : (
          <ChevronRight className="h-4 w-4 text-gray-500" />
        )}
      </div>
      
      {/* Liste des runs */}
      {isExpanded && (
        <div id="tool-executions-list" className="border-t border-gray-200 bg-white rounded-b-lg">
          {allToolCalls.map((toolCall, index) => (
            <div key={toolCall.id}>
              <ToolRunRow toolCall={toolCall} />
              {index < allToolCalls.length - 1 && (
                <div className="border-b border-gray-100" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


interface ChatInterfaceV3Props {
  className?: string;
  onArtifactCreate?: (type: 'dashboard' | 'analysis', data: any) => void;
  onMessagesChange?: (hasMessages: boolean) => void;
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
  { value: "knowledge_graph", label: "Knowledge Graph", icon: Zap },
  { value: "web_search", label: "Web Search", icon: Globe },
];

const QUICK_ACTIONS = [
  "Create a weekly sales dashboard",
  "Explain the margin drop", 
  "Export CSV: top 50 clients 2025"
];

export default function ChatInterfaceV3({ className, onArtifactCreate, onMessagesChange }: ChatInterfaceV3Props) {
  const [activeSuggestion, setActiveSuggestion] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [selectedTools, setSelectedTools] = useState<string[]>([
    "sql", "chart", "dashboard"
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
      // TODO: Show user-friendly error message
    },
    agentId: 'postgres_enhanced'
  });

  const isFirstMessage = messages.length === 0;

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  // Debug: Detect page refresh/navigation
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      console.log('🚨 Page is about to refresh/navigate!');
      console.trace('Refresh triggered by:');
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveSuggestion((i) => (i + 1) % SUGGESTIONS.length);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  const handleUseSuggestion = () => setPrompt(SUGGESTIONS[activeSuggestion]);

  const onSubmit = async (e?: React.FormEvent) => {
    console.log('🚀 onSubmit called with event:', e?.type);
    
    // Empêcher toute soumission de formulaire
    if (e) {
      console.log('🛡️ Preventing default and stopping propagation');
      e.preventDefault();
      e.stopPropagation();
    }
    
    if (!prompt.trim() || isLoading) {
      console.log('⚠️ Exiting early - empty prompt or loading');
      return;
    }
    
    console.log('📝 Processing message:', prompt.trim());
    console.log('📊 Current messages count:', messages.length);
    
    try {
      const message = prompt.trim();
      console.log('🧹 Clearing prompt');
      setPrompt("");
      
      // Reset textarea height
      if (textareaRef.current) {
        console.log('📏 Resetting textarea height');
        textareaRef.current.style.height = 'auto';
      }
      
      // Déclencher immédiatement le changement de mode si c'est le premier message
      const isFirstMessage = messages.length === 0;
      if (isFirstMessage && onMessagesChange) {
        console.log('🔄 Triggering mode change to chat');
        onMessagesChange(true);
      }
      
      // Call the real chat API
      console.log('📡 About to call sendMessage API');
      try {
        await sendMessage(message, 'postgres_enhanced');
        console.log('✅ sendMessage completed successfully');
      } catch (apiError) {
        console.error('❌ API call failed:', apiError);
        // Error is now handled gracefully in useChatV4, no need to re-throw
      }
      
      // Simulate artifact creation if dashboard is mentioned
      if (onArtifactCreate && message.toLowerCase().includes('dashboard')) {
        setTimeout(() => {
          onArtifactCreate('dashboard', {
            title: 'Sales Analysis Dashboard',
            description: 'Generated from your query: ' + message
          });
        }, 2000);
      }
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      console.log('🔍 Enter key pressed, preventing default behavior');
      e.preventDefault();
      e.stopPropagation();
      e.nativeEvent.preventDefault();
      e.nativeEvent.stopImmediatePropagation();
      onSubmit(e as any);
    }
  };

  const handleTextareaInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const target = e.target as HTMLTextAreaElement;
    target.style.height = 'auto';
    target.style.height = Math.min(target.scrollHeight, 200) + 'px';
  };

  // Landing page mode (no messages yet)
  if (messages.length === 0) {
    return (
      <div 
        className={`w-full ${className}`}
        onSubmit={(e) => {
          console.log('🔍 Form submission detected in wrapper, preventing');
          e.preventDefault();
          e.stopPropagation();
        }}
      >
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
          <form 
            onSubmit={(e) => {
              console.log('🛡️ Form submit prevented in landing mode');
              e.preventDefault();
              e.stopPropagation();
              onSubmit(e);
            }}
            className="relative mb-6"
          >
            {/* Tools Button - Left side */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute left-3 bottom-3 h-8 px-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 z-10"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  <span className="text-xs">Tools</span>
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

            <Textarea
              placeholder={`${SUGGESTIONS[activeSuggestion]} (Press Enter to send)`}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[120px] text-lg pl-16 py-4 pr-16 rounded-xl border-2 border-gray-200 focus:border-[#1d12ad] focus:ring-2 focus:ring-[#fec312]/20 transition-all shadow-sm resize-none bg-white"
              disabled={isLoading}
            />
            <div className="pointer-events-none absolute right-4 top-4 text-muted-foreground">
              <kbd className="rounded-lg bg-gray-100 px-2 py-1 text-sm font-medium">↩</kbd>
            </div>
            
            {/* Loading indicator inside textarea */}
            {isLoading && (
              <div className="absolute left-20 top-4">
                <Loader2 className="h-4 w-4 animate-spin text-black"/>
              </div>
            )}
          </form>

        </div>
      </div>
    );
  }

  // Chat mode (messages exist) - Style Claude/GPT
  return (
    <div 
      className={`flex flex-col h-full ${className}`}
      onSubmit={(e) => {
        console.log('🔍 Form submission detected in chat wrapper, preventing');
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {/* Messages Area - Scrollable */}
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="max-w-4xl mx-auto px-6 py-8">
          {messages.map((message, index) => (
            <div 
              key={message.id} 
              className="mb-6 animate-in fade-in slide-in-from-bottom-2 duration-300"
            >
              {message.role === 'user' ? (
                /* Message Utilisateur - Bulle à droite */
                <div className="flex justify-end">
                  <div className="max-w-2xl">
                    <div className="bg-[#f3f6ff] text-gray-900 rounded-2xl px-4 py-3 shadow-sm border border-blue-100">
                      <div className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                        {message.content}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Message Assistant - Aligné à gauche, sans bulle */
                <div className="max-w-full">
                  {/* Thinking Indicator - Discrete and collapsible */}
                  {message.thinking && (
                    <ThinkingIndicator
                      thinkingText={message.thinking}
                      reasoning={message.reasoning}
                    />
                  )}

                  {/* Timeline chronologique - Mélange texte + status updates */}
                  {message.timeline && message.timeline.length > 0 ? (
                    <div className="space-y-2">
                      {(() => {
                        const renderedItems: JSX.Element[] = [];
                        let i = 0;
                        
                        while (i < message.timeline.length) {
                          const item = message.timeline[i];
                          
                          if (item.type === 'text') {
                            // Accumuler TOUT le texte consécutif
                            let textContent = item.data as string;
                            let startIndex = i;
                            i++;
                            
                            while (i < message.timeline.length && message.timeline[i].type === 'text') {
                              textContent += message.timeline[i].data as string;
                              i++;
                            }
                            
                            // Rendre tout le bloc de texte accumulé
                            renderedItems.push(
                              <div key={`text-${startIndex}`} className="py-1">
                                <MessageContent content={textContent} />
                              </div>
                            );
                          } else if (item.type === 'status_update') {
                            const status = item.data as StatusUpdate;
                            renderedItems.push(
                              <StatusUpdateBadge
                                key={item.id}
                                text={status.text}
                                timestamp={status.timestamp}
                                status={status.status}
                                details={status.details}
                                duration={status.duration}
                              />
                            );
                            i++;
                          } else {
                            i++;
                          }
                        }
                        
                        return renderedItems;
                      })()}
                    </div>
                  ) : (
                    /* Fallback: affichage classique si pas de timeline */
                    <>
                      {message.isStreaming && message.content === '' && !message.thinking ? (
                        <div className="flex items-center gap-2 text-gray-500">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="italic">Thinking...</span>
                        </div>
                      ) : message.content ? (
                        <MessageContent content={message.content} />
                      ) : null}
                    </>
                  )}

                  {/* Sources */}
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Globe className="h-4 w-4 text-green-700" />
                        <span className="font-medium text-sm text-green-900">
                          Sources ({message.sources.length})
                        </span>
                      </div>
                      <div className="space-y-1">
                        {message.sources.map((source, index) => (
                          <div key={index} className="text-xs">
                            <a 
                              href={source.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-green-800 hover:text-green-900 underline"
                            >
                              {source.title}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-3xl mx-auto px-4 py-4">

          {/* Input Box */}
          <form 
            onSubmit={(e) => {
              console.log('🛡️ Form submit prevented in chat mode');
              e.preventDefault();
              e.stopPropagation();
              onSubmit(e);
            }}
            className="relative"
          >
            {/* Tools Button - Left side */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute left-2 bottom-2 h-8 px-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                >
                  <Settings className="h-4 w-4 mr-1" />
                  <span className="text-xs">Tools</span>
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

            <Textarea
              ref={textareaRef}
              placeholder="Message Assistant..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              onInput={handleTextareaInput}
              className="min-h-[52px] max-h-[200px] text-[15px] pl-16 pr-12 py-3 rounded-xl border-2 border-gray-200 focus:border-[#1d12ad] focus:ring-0 transition-all resize-none bg-white shadow-sm"
              disabled={isLoading}
              rows={1}
            />
            
            {/* Send Button */}
            <Button
              type="submit"
              disabled={!prompt.trim() || isLoading}
              size="sm"
              className="absolute right-2 bottom-2 h-8 w-8 rounded-lg bg-[#1d12ad] hover:bg-[#1d12ad]/90 disabled:opacity-50 p-0"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>

          {/* Footer hint */}
          <div className="text-center mt-2">
            <span className="text-xs text-gray-400">
              Press Enter to send, Shift+Enter for new line
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}