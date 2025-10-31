/**
 * Contrats de types partagés pour l'Agent Timeline
 */

export type AgentEventKind = "user" | "assistant" | "thinking" | "plan" | "tool" | "answer" | "error";
export type ToolStatus = "running" | "completed" | "error";

export interface AgentEventBase {
  id: string;
  ts?: string;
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
  content: string;
  streaming?: boolean;
}

export interface ToolEvent extends AgentEventBase {
  kind: "tool";
  toolName: string;
  status: ToolStatus;
  input?: string;
  output?: string;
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

export type AgentEvent = UserEvent | AssistantEvent | ThinkingEvent | ToolEvent | AnswerEvent | ErrorEvent;

// Types pour le streaming SSE
export interface SSEPayload {
  type: "thinking" | "plan" | "tool" | "answer" | "error";
  ts?: string;
  data?: {
    content?: string;
    toolName?: string;
    status?: "running" | "completed" | "error";
    input?: string;
    output?: string;
    detail?: string;
    streaming?: boolean;
  };
}

// Configuration du hook de streaming
export interface AgentStreamConfig {
  url: string;
  conversationId: string;
  headers?: Record<string, string>;
}

export interface AgentStreamState {
  events: AgentEvent[];
  status: 'idle' | 'connecting' | 'connected' | 'error';
  error?: string;
}
