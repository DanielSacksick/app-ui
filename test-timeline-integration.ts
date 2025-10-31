#!/usr/bin/env tsx

/**
 * Test de compilation TypeScript pour l'intégration AgentTimeline
 * Valide que tous les types et imports sont corrects
 */

import { ChatMessage, ToolCall } from './app/src/client/hooks/useChat';
import { 
  AgentEvent, 
  AgentEventKind, 
  ToolStatus,
  UserEvent,
  AssistantEvent,
  ThinkingEvent,
  ToolEvent,
  AnswerEvent,
  ErrorEvent
} from './app/src/components/ui/shadcn-io/ai/agent_timeline';
import { 
  chatMessageToAgentEvents,
  chatMessagesToAgentEvents,
  useTimelineAdapter
} from './app/src/components/ui/shadcn-io/ai/chat-to-timeline-adapter';

// Test des types
function testTypes() {
  console.log('🔍 Test des types TypeScript...');

  // Test ChatMessage
  const chatMessage: ChatMessage = {
    id: 'test-1',
    content: 'Test message',
    role: 'user',
    timestamp: new Date(),
    thinking: 'Test thinking',
    plan: 'Test plan',
    reasoning: 'Test reasoning',
    sources: [{ title: 'Test', url: 'http://test.com' }],
    toolCalls: [{
      id: 'tool-1',
      name: 'test_tool',
      status: 'completed',
      input: 'test input',
      output: 'test output'
    }],
    isStreaming: false
  };

  // Test AgentEvent
  const userEvent: UserEvent = {
    id: 'user-1',
    kind: 'user',
    ts: new Date().toISOString(),
    content: 'Test user message'
  };

  const thinkingEvent: ThinkingEvent = {
    id: 'thinking-1',
    kind: 'thinking',
    ts: new Date().toISOString(),
    content: 'Test thinking',
    streaming: false
  };

  const toolEvent: ToolEvent = {
    id: 'tool-1',
    kind: 'tool',
    ts: new Date().toISOString(),
    toolName: 'test_tool',
    status: 'completed',
    input: 'test input',
    output: 'test output'
  };

  console.log('✅ Types validés avec succès');
  return { chatMessage, userEvent, thinkingEvent, toolEvent };
}

// Test de l'adaptateur
function testAdapter() {
  console.log('🔄 Test de l\'adaptateur...');

  const messages: ChatMessage[] = [
    {
      id: 'msg-1',
      content: 'Hello',
      role: 'user',
      timestamp: new Date()
    },
    {
      id: 'msg-2',
      content: 'Hi there!',
      role: 'assistant',
      timestamp: new Date(),
      thinking: 'User is greeting me',
      toolCalls: [{
        id: 'tool-1',
        name: 'get_greeting',
        status: 'completed',
        input: 'greeting request',
        output: 'friendly response'
      }]
    }
  ];

  // Test conversion
  const events = chatMessagesToAgentEvents(messages);
  console.log(`✅ Conversion réussie: ${messages.length} messages → ${events.length} événements`);

  // Vérifier les types d'événements
  const eventTypes = events.map(e => e.kind);
  console.log(`📊 Types d'événements: ${eventTypes.join(', ')}`);

  return events;
}

// Test principal
function main() {
  console.log('🚀 Démarrage des tests d\'intégration AgentTimeline\n');

  try {
    testTypes();
    console.log('');
    
    const events = testAdapter();
    console.log('');

    console.log('🎉 Tous les tests sont passés avec succès!');
    console.log(`📈 Résumé: ${events.length} événements générés`);
    
    return 0;
  } catch (error) {
    console.error('❌ Erreur lors des tests:', error);
    return 1;
  }
}

// Export pour utilisation externe
export { testTypes, testAdapter, main };
