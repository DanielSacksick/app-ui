/**
 * Types pour la persistance des événements de conversation (PHASE 4)
 * Structure préparée pour l'intégration avec la base de données PostgreSQL
 */

// Types de base pour la persistance
export interface ConversationEventDB {
  id: string;
  conversationId: string;
  userId: string;
  eventType: 'user' | 'assistant' | 'thinking' | 'plan' | 'tool' | 'answer' | 'error';
  eventData: Record<string, any>;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConversationDB {
  id: string;
  userId: string;
  title: string;
  model: string;
  status: 'active' | 'completed' | 'error';
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Types pour l'API de persistance
export interface CreateConversationRequest {
  title?: string;
  model: string;
  metadata?: Record<string, any>;
}

export interface CreateEventRequest {
  conversationId: string;
  eventType: ConversationEventDB['eventType'];
  eventData: Record<string, any>;
}

export interface ConversationListResponse {
  conversations: ConversationDB[];
  total: number;
  page: number;
  limit: number;
}

export interface ConversationEventsResponse {
  events: ConversationEventDB[];
  total: number;
  conversationId: string;
}

// Hooks pour la persistance (à implémenter en PHASE 4)
export interface UseConversationPersistence {
  // Conversations
  createConversation: (data: CreateConversationRequest) => Promise<ConversationDB>;
  getConversation: (id: string) => Promise<ConversationDB | null>;
  listConversations: (page?: number, limit?: number) => Promise<ConversationListResponse>;
  updateConversation: (id: string, updates: Partial<ConversationDB>) => Promise<ConversationDB>;
  deleteConversation: (id: string) => Promise<void>;

  // Événements
  createEvent: (data: CreateEventRequest) => Promise<ConversationEventDB>;
  getConversationEvents: (conversationId: string) => Promise<ConversationEventsResponse>;
  
  // État
  isLoading: boolean;
  error: Error | null;
}

// Configuration pour la migration des données existantes
export interface MigrationConfig {
  batchSize: number;
  preserveTimestamps: boolean;
  validateData: boolean;
}

// Utilitaires de conversion pour la migration
export interface ConversationMigrationUtils {
  chatMessageToEventData: (message: any) => Record<string, any>;
  eventDataToChatMessage: (eventData: Record<string, any>) => any;
  validateEventData: (data: Record<string, any>) => boolean;
}

// Schema Prisma suggéré (commentaire pour référence future)
/*
model Conversation {
  id        String   @id @default(cuid())
  userId    String
  title     String
  model     String
  status    String   @default("active")
  metadata  Json?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  events    ConversationEvent[]
  
  @@map("conversations")
}

model ConversationEvent {
  id             String   @id @default(cuid())
  conversationId String
  eventType      String
  eventData      Json
  timestamp      DateTime
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  
  conversation   Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  
  @@map("conversation_events")
  @@index([conversationId, timestamp])
}
*/
