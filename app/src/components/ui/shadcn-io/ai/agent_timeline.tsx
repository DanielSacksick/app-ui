"use client";

import * as React from "react";
import { cn } from "../../../../lib/utils";

// ⬇️ Reuse existing shadcn-io/ai components
import { Message, MessageContent, MessageAvatar } from "./message";
import { Reasoning, ReasoningTrigger, ReasoningContent } from "./reasoning";
import { ToolCall } from "./tool-call";
import { Button } from "../../button";
import { AlertTriangle } from 'lucide-react';

/**
 * AgentTimeline — Cursor/Lovable-style event stream for thinking → tools → answer
 * - Discrete, elegant timeline with a thin rail on the left
 * - Collapsible reasoning (auto-open when streaming)
 * - Tool calls rendered as chips + expandable content
 * - Supports streaming states and status chips
 * - Hides outputs for selected tools (e.g. Qdrant / Knowledge Graph)
 */

// ---- Types ---------------------------------------------------------------
export type AgentEventKind =
  | "user"
  | "assistant"
  | "thinking"
  | "plan"
  | "tool"
  | "answer"
  | "error";

export type ToolStatus = "running" | "completed" | "error";

export interface AgentEventBase {
  id: string;
  ts?: string; // ISO date
  kind: AgentEventKind;
}

export interface UserEvent extends AgentEventBase {
  kind: "user";
  name?: string;
  avatarUrl?: string;
  content: string;
}

export interface AssistantEvent extends AgentEventBase {
  kind: "assistant";
  content: string;
}

export interface ThinkingEvent extends AgentEventBase {
  kind: "thinking" | "plan";
  content: string; // model rationale / plan
  streaming?: boolean;
}

export interface ToolEvent extends AgentEventBase {
  kind: "tool";
  toolName: string;
  status: ToolStatus;
  input?: string;   // the prompt or query sent to the tool
  output?: string;  // tool response (can be long)
  streaming?: boolean;
}

export interface AnswerEvent extends AgentEventBase {
  kind: "answer";
  content: string;
}

export interface ErrorEvent extends AgentEventBase {
  kind: "error";
  message: string;
  detail?: string;
}

export type AgentEvent =
  | UserEvent
  | AssistantEvent
  | ThinkingEvent
  | ToolEvent
  | AnswerEvent
  | ErrorEvent;

// ---- Helpers -------------------------------------------------------------
const HIDDEN_TOOL_PATTERNS = [
  /qdrant/i,
  /knowledge[_-]?graph/i,
  /graphiti/i,
];
const shouldHideToolOutput = (toolName: string) =>
  HIDDEN_TOOL_PATTERNS.some((re) => re.test(toolName));

// Removed TimeBadge and CodeBlock to match ChatInterface style

// ---- Timeline Root -------------------------------------------------------
export interface AgentTimelineProps {
  events: AgentEvent[];
  className?: string;
  userName?: string;
  userAvatarUrl?: string;
}

export default function AgentTimeline({ events, className, userName = "You", userAvatarUrl }: AgentTimelineProps) {
  // control for reasoning expand/collapse keyed by event id
  const [openReasoningIds, setOpenReasoningIds] = React.useState<Record<string, boolean>>({});

  const toggleReasoning = (id: string, open: boolean) =>
    setOpenReasoningIds((s) => ({ ...s, [id]: open }));

  return (
    <div className={cn("space-y-4", className)}>
      {events.map((ev, i) => (
        <div key={ev.id} className="space-y-3">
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
      const e = event as UserEvent;
      return (
        <Message from="user" className={cn(!isFirst && "mt-2")}>
          <MessageContent>
            {e.content}
          </MessageContent>
          <MessageAvatar name={e.name || userName || "You"} src={e.avatarUrl || userAvatarUrl} />
        </Message>
      );
    }

    case "assistant": {
      const e = event as AssistantEvent;
      return (
        <Message from="assistant">
          <MessageContent>
            {e.content}
          </MessageContent>
          <MessageAvatar name="AI" src="https://github.com/vercel.png" />
        </Message>
      );
    }

    case "thinking":
    case "plan": {
      const e = event as ThinkingEvent;
      const open = e.streaming ? true : isReasoningOpen;
      return (
        <div className="ml-10">
          <Reasoning isStreaming={!!e.streaming} defaultOpen={open}>
            <ReasoningTrigger />
            <ReasoningContent>{e.content}</ReasoningContent>
          </Reasoning>
        </div>
      );
    }

    case "tool": {
      const e = event as ToolEvent;
      const hideOutput = shouldHideToolOutput(e.toolName);
      return (
        <div className="ml-10 space-y-2">
          <ToolCall
            toolName={e.toolName}
            status={e.status}
            isStreaming={!!e.streaming}
            defaultOpen={e.status === 'running'}
          >
            {e.input && (
              <div className="mb-2">
                <div className="font-medium text-xs mb-1">Input:</div>
                <pre className="text-xs bg-background/50 p-2 rounded border overflow-x-auto">
                  {e.input}
                </pre>
              </div>
            )}
            {!hideOutput && e.output && (
              <div className="mb-2">
                <div className="font-medium text-xs mb-1">Output:</div>
                <pre className="text-xs bg-background/50 p-2 rounded border overflow-x-auto">
                  {e.output}
                </pre>
              </div>
            )}
            {hideOutput && e.output && (
              <div className="mb-2">
                <div className="font-medium text-xs mb-1 text-muted-foreground">Output:</div>
                <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded border">
                  Output hidden for privacy (tool: {e.toolName})
                </div>
              </div>
            )}
            {e.status === 'error' && e.output && (
              <div className="mb-2">
                <div className="font-medium text-xs mb-1 text-red-600">Error:</div>
                <div className="text-xs text-red-600 bg-red-50 p-2 rounded border">
                  {e.output}
                </div>
              </div>
            )}
          </ToolCall>
        </div>
      );
    }

    case "answer": {
      const e = event as AnswerEvent;
      return (
        <Message from="assistant">
          <MessageContent>
            {e.content}
          </MessageContent>
          <MessageAvatar name="AI" src="https://github.com/vercel.png" />
        </Message>
      );
    }

    case "error": {
      const e = event as ErrorEvent;
      return (
        <div className="ml-10 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          <div className="font-medium mb-2">Error</div>
          <div className="whitespace-pre-wrap">{e.message}</div>
          {e.detail && (
            <pre className="mt-2 text-xs bg-red-100 p-2 rounded border overflow-x-auto">
              {e.detail}
            </pre>
          )}
        </div>
      );
    }

    default:
      return null;
  }
};

// CopyButton removed - not needed for ChatInterface style

// ---- Example Usage (paste in your Chat panel) ---------------------------
// This is how you would feed your provided transcript into the timeline.
// Replace with your live event feed.
export const ExampleAgentTimeline: React.FC = () => {
  const events: AgentEvent[] = [
    {
      id: "e1",
      kind: "user",
      ts: new Date().toISOString(),
      content:
        "Obtiens des infos sur les réunions et la collaboration dans Qdrant / collection meeting_transcripts (ou table postgres).",
    },
    {
      id: "e2",
      kind: "thinking",
      ts: new Date().toISOString(),
      content:
        "L'utilisateur parle de Qdrant, mais en SQL nous avons des tables. Probable table meeting_transcripts. Plan: 1) lister les tables 2) inspecter le schéma 3) requêter.",
    },
    {
      id: "e3",
      kind: "tool",
      ts: new Date().toISOString(),
      toolName: "list_tables",
      status: "completed",
      input: "SELECT * FROM pg_catalog.pg_tables WHERE schemaname='public';",
      output:
        "analyses, dashboards, elements, feedbacks, memberships, messages, orgs, projects, steps, threads, users",
    },
    {
      id: "e4",
      kind: "thinking",
      ts: new Date().toISOString(),
      content:
        "Pas de meeting_transcripts. Je tente une table 'meetings'. Si absente, rediriger vers 'messages' + 'projects'.",
    },
    {
      id: "e5",
      kind: "tool",
      ts: new Date().toISOString(),
      toolName: "get_table_schema",
      status: "error",
      input: "SELECT * FROM information_schema.columns WHERE table_name='meetings';",
      output: "Table 'public.meetings' not found",
    },
    {
      id: "e6",
      kind: "answer",
      ts: new Date().toISOString(),
      content:
        "Je ne vois pas de table 'meeting_transcripts' ni 'meetings'. On peut investiguer 'messages' (contenus) et 'projects' (contexte) pour dériver les réunions. Souhaitez‑vous que je construise une vue 'v_meetings_from_threads' ?",
    },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <AgentTimeline events={events} />
    </div>
  );
};
