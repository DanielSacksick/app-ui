"use client";

import * as React from "react";
import { cn } from "../../lib/utils";

// Import des types depuis le fichier centralisé
import { AgentEvent } from "../../types/agent";

// Import des composants UI existants
import { Message, MessageContent, MessageAvatar } from "../ui/shadcn-io/ai/message";
import { Reasoning, ReasoningTrigger, ReasoningContent } from "../ui/shadcn-io/ai/reasoning";
import { ToolCall } from "../ui/shadcn-io/ai/tool-call";
import { Button } from "../ui/button";
import { Copy, Clock, AlertTriangle } from "lucide-react";

/**
 * AgentTimeline — Timeline discrète et élégante pour les événements agent
 * - Rail fin vertical avec dots pour chaque événement
 * - Reasoning collapsible (auto-ouvert en streaming)
 * - Tool calls avec statuts et outputs masqués si sensibles
 * - Timestamps discrets et boutons de copie
 */

// ---- Helpers -------------------------------------------------------------
const HIDDEN_TOOL_PATTERNS = [
  /qdrant/i,
  /knowledge[_-]?graph/i,
  /graphiti/i,
];

const shouldHideToolOutput = (toolName: string) =>
  HIDDEN_TOOL_PATTERNS.some((re) => re.test(toolName));

const TimeBadge: React.FC<{ ts?: string }> = ({ ts }) => {
  if (!ts) return null;
  const d = new Date(ts);
  const hh = d.getHours().toString().padStart(2, "0");
  const mm = d.getMinutes().toString().padStart(2, "0");
  return (
    <div className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
      <Clock className="h-3 w-3" />
      {hh}:{mm}
    </div>
  );
};

const CodeBlock: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <pre className={cn("mt-2 max-h-64 overflow-auto rounded-md bg-muted p-3 text-xs leading-relaxed", className)}>
    <code>{children}</code>
  </pre>
);

// ---- Timeline Root -------------------------------------------------------
export interface AgentTimelineProps {
  events: AgentEvent[];
  className?: string;
  userName?: string;
  userAvatarUrl?: string;
}

export default function AgentTimeline({ events, className, userName = "You", userAvatarUrl }: AgentTimelineProps) {
  // Contrôle pour l'expansion/collapse du reasoning par ID d'événement
  const [openReasoningIds, setOpenReasoningIds] = React.useState<Record<string, boolean>>({});

  const toggleReasoning = (id: string, open: boolean) =>
    setOpenReasoningIds((s) => ({ ...s, [id]: open }));

  // Scroll automatique vers le dernier événement
  const timelineRef = React.useRef<HTMLDivElement>(null);
  
  React.useEffect(() => {
    if (timelineRef.current && events.length > 0) {
      timelineRef.current.scrollTop = timelineRef.current.scrollHeight;
    }
  }, [events.length]);

  return (
    <div ref={timelineRef} className={cn("relative max-h-96 overflow-y-auto", className)}>
      {/* Rail vertical */}
      <div className="absolute left-3 top-0 bottom-0 w-px bg-border" />

      <div className="space-y-4 pb-4">
        {events.map((ev, i) => (
          <div key={ev.id} className="relative pl-8">
            {/* Dot sur le rail */}
            <div className="absolute left-[9px] top-2 h-2 w-2 rounded-full bg-border" />

            <EventRow
              event={ev}
              isReasoningOpen={openReasoningIds[ev.id]}
              onToggleReasoning={(open) => toggleReasoning(ev.id, open)}
              userName={userName}
              userAvatarUrl={userAvatarUrl}
              isFirst={i === 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Row Renderers -------------------------------------------------------
const EventRow: React.FC<{
  event: AgentEvent;
  isReasoningOpen?: boolean;
  onToggleReasoning?: (open: boolean) => void;
  userName?: string;
  userAvatarUrl?: string;
  isFirst?: boolean;
}> = ({ event, isReasoningOpen = false, onToggleReasoning, userName, userAvatarUrl, isFirst }) => {
  switch (event.kind) {
    case "user": {
      const e = event as any; // UserEvent
      return (
        <Message from="user" className={cn(!isFirst && "mt-2")}>
          <MessageAvatar name={e.name || userName || "You"} src={e.avatarUrl || userAvatarUrl} />
          <MessageContent>
            <div className="flex items-start justify-between gap-3">
              <div className="whitespace-pre-wrap">{e.content}</div>
              <TimeBadge ts={e.ts} />
            </div>
          </MessageContent>
        </Message>
      );
    }

    case "assistant": {
      const e = event as any; // AssistantEvent
      return (
        <Message from="assistant" className="mt-2">
          <MessageAvatar name="AI" />
          <MessageContent>
            <div className="flex items-start justify-between gap-3">
              <div className="prose prose-sm max-w-none whitespace-pre-wrap">{e.content}</div>
              <TimeBadge ts={e.ts} />
            </div>
          </MessageContent>
        </Message>
      );
    }

    case "thinking":
    case "plan": {
      const e = event as any; // ThinkingEvent
      const open = e.streaming ? true : isReasoningOpen;
      return (
        <div className="ml-2">
          <div className="flex items-center gap-2">
            <ReasoningTrigger
              isOpen={open}
              onToggle={onToggleReasoning}
              aria-label="Toggle reasoning"
            />
            <span className="text-xs text-muted-foreground capitalize">{event.kind}</span>
            <TimeBadge ts={e.ts} />
          </div>
          {open && (
            <Reasoning className="mt-2" isStreaming={!!e.streaming}>
              <ReasoningContent>
                <div className="whitespace-pre-wrap">{e.content}</div>
              </ReasoningContent>
            </Reasoning>
          )}
        </div>
      );
    }

    case "tool": {
      const e = event as any; // ToolEvent
      const hideOutput = shouldHideToolOutput(e.toolName);
      return (
        <div className="ml-2">
          <ToolCall toolName={e.toolName} status={e.status} isStreaming={!!e.streaming}>
            {e.input && (
              <div>
                <div className="text-[10px] uppercase text-muted-foreground">Input</div>
                <CodeBlock>{e.input}</CodeBlock>
              </div>
            )}

            {!hideOutput && e.output && (
              <div className="mt-3">
                <div className="text-[10px] uppercase text-muted-foreground">Output</div>
                <CodeBlock>
                  {e.output}
                </CodeBlock>
                <div className="mt-2 flex justify-end">
                  <CopyButton text={e.output} />
                </div>
              </div>
            )}

            {hideOutput && (
              <div className="mt-2 inline-flex items-center gap-2 rounded-md border bg-muted/40 px-2 py-1 text-xs text-muted-foreground">
                <AlertTriangle className="h-3 w-3" />
                Output hidden for privacy (tool: {e.toolName})
              </div>
            )}
          </ToolCall>
        </div>
      );
    }

    case "answer": {
      const e = event as any; // AnswerEvent
      return (
        <Message from="assistant" className="mt-2">
          <MessageAvatar name="AI" />
          <MessageContent>
            <div className="flex items-start justify-between gap-3">
              <div className="prose prose-sm max-w-none whitespace-pre-wrap">{e.content}</div>
              <TimeBadge ts={e.ts} />
            </div>
          </MessageContent>
        </Message>
      );
    }

    case "error": {
      const e = event as any; // ErrorEvent
      return (
        <div className="ml-2 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <div className="flex items-center justify-between gap-2">
            <div className="font-medium">Error</div>
            <TimeBadge ts={e.ts} />
          </div>
          <div className="mt-1 whitespace-pre-wrap">{e.message}</div>
          {e.detail && <CodeBlock className="mt-2">{e.detail}</CodeBlock>}
        </div>
      );
    }

    default:
      return null;
  }
};

// ---- Copy Button ---------------------------------------------------------
const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = React.useState(false);
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className="h-7 gap-2 px-2 text-xs"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
    >
      <Copy className="h-3 w-3" />
      {copied ? "Copied" : "Copy"}
    </Button>
  );
};
