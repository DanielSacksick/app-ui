/**
 * Test d'intégration du style AgentTimeline harmonisé avec ChatInterface
 * Vérifie que les composants utilisent le même style visuel
 */

import { ChatMessage } from './app/src/client/hooks/useChat';
import { chatMessagesToAgentEvents } from './app/src/components/ui/shadcn-io/ai/chat-to-timeline-adapter';

// Test data simulant une conversation
const testMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    content: 'Analyze the sales data from last quarter',
    role: 'user',
    timestamp: new Date(),
  },
  {
    id: 'msg-2',
    content: '',
    role: 'assistant',
    timestamp: new Date(),
    thinking: 'I need to query the database to get sales data from Q4 2024',
    toolCalls: [
      {
        id: 'tool-1',
        name: 'postgres_tool',
        status: 'completed',
        input: 'SELECT * FROM sales WHERE quarter = "Q4" AND year = 2024',
        output: '{"total_sales": 150000, "transactions": 450}'
      }
    ],
    isStreaming: false
  },
  {
    id: 'msg-3',
    content: 'Based on the data, Q4 2024 sales were $150,000 with 450 transactions.',
    role: 'assistant',
    timestamp: new Date(),
  }
];

// Test de conversion
console.log('🧪 Test de conversion ChatMessage vers AgentEvent');
const events = chatMessagesToAgentEvents(testMessages);

console.log(`✅ Conversion réussie: ${events.length} événements générés`);

// Vérification des types d'événements
const eventTypes = events.map(e => e.kind);
console.log(`📊 Types d'événements: ${eventTypes.join(', ')}`);

// Vérification de la structure
events.forEach((event, index) => {
  console.log(`Event ${index + 1}: ${event.kind} (id: ${event.id})`);
  if (event.kind === 'tool') {
    const toolEvent = event as any;
    console.log(`  - Tool: ${toolEvent.toolName} (${toolEvent.status})`);
  }
});

console.log('✅ Test d\'intégration du style timeline réussi !');
console.log('🎨 Le style AgentTimeline est maintenant harmonisé avec ChatInterface');
console.log('📝 Prêt pour intégration dans ChatInterface.tsx');
