import type { AuthUser } from "wasp/auth";

// Types pour les pages
export interface DataAnalystPageProps {
  user: AuthUser;
}

export interface ConnectorsPageProps {
  user: AuthUser;
}

// Types pour les connecteurs
export interface ConnectorConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  sslmode?: 'disable' | 'prefer' | 'require';
  application_name?: string;
}

export interface Connector {
  id: string;
  name: string;
  kind: 'postgres';
  host: string;
  port: number;
  database: string;
  user: string;
  status: 'connected' | 'error' | 'testing';
  createdAt: Date;
  updatedAt: Date;
  error?: string;
}

// Types pour les dashboards
export interface DashboardCardProps {
  id: string;
  title: string;
  description: string;
  embedUrl?: string;
  thumbnailUrl?: string;
  createdAt: Date;
  updatedAt: Date;
  state: "loading" | "success" | "error" | "idle";
  error?: string;
  className?: string;
  onEdit?: (id: string) => void;
  onRefresh?: (id: string) => void;
  onDelete?: (id: string) => void;
  onShare?: (id: string) => void;
  onClick?: () => void;
}

// Types pour les messages de chat
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  reasoning?: string;
  toolCalls?: ToolCall[];
}

export interface ToolCall {
  id: string;
  name: string;
  status: 'running' | 'completed' | 'error';
  input?: any;
  output?: any;
  error?: string;
}

// Types pour la navigation
export interface NavigationItem {
  name: string;
  to: string;
}
