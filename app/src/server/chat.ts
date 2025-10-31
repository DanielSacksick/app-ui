import { type AuthUser } from 'wasp/auth';
import type { Request, Response } from 'express';

interface ChatRequest {
  message: string;
  conversation_id?: string;
  model?: string;
}

interface ChatResponse {
  id: string;
  content: string;
  role: 'assistant';
  timestamp: string;
  reasoning?: string;
  sources?: Array<{ title: string; url: string }>;
  conversation_id: string;
}

// Configuration for app-v4 agent API
const APP_V4_BASE_URL = process.env.APP_V4_BASE_URL || 'http://localhost:8003';

// Helper function to call app-v4 agent
async function callAppV4Agent(message: string, conversationId?: string, model: string = 'postgres-enhanced') {
  const runRequest = {
    agent_id: model,
    messages: [
      {
        role: 'user',
        content: message,
        metadata: {}
      }
    ],
    files: [],
    options: {},
    conversation_id: conversationId
  };

  const response = await fetch(`${APP_V4_BASE_URL}/chat/run/stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(runRequest),
  });

  if (!response.ok) {
    throw new Error(`App-v4 API error: ${response.status} ${response.statusText}`);
  }

  return response;
}

export const chatHandler = async (
  req: Request,
  res: Response,
  context: { user?: AuthUser }
) => {
  if (!context.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, conversation_id, model = 'postgres-enhanced' } = req.body as ChatRequest;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // For now, we'll use mock responses
    // TODO: Connect to app-v4 API when ready
    const mockResponse: ChatResponse = {
      id: `msg_${Date.now()}`,
      content: `I received your message: "${message}". I'm analyzing your data and will provide insights shortly.`,
      role: 'assistant',
      timestamp: new Date().toISOString(),
      reasoning: 'Processing the user query to determine the best approach for data analysis.',
      sources: [
        { title: 'PostgreSQL Schema', url: '#schema' },
        { title: 'Analysis Tools', url: '#tools' }
      ],
      conversation_id: conversation_id || `conv_${Date.now()}`
    };

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return res.status(200).json(mockResponse);
  } catch (error) {
    console.error('Chat API error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Streaming chat handler for Server-Sent Events
export const chatStreamHandler = async (
  req: Request,
  res: Response,
  context: { user?: AuthUser }
) => {
  if (!context.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, conversation_id, model = 'postgres-enhanced' } = req.body as ChatRequest;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Set up Server-Sent Events
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Cache-Control'
    });

    const conversationId = conversation_id || `conv_${Date.now()}`;

    // Send initial response
    const initialData = {
      type: 'start',
      conversation_id: conversationId,
      message_id: `msg_${Date.now()}`
    };
    res.write(`data: ${JSON.stringify(initialData)}\n\n`);

    try {
      // Call app-v4 agent
      const agentResponse = await callAppV4Agent(message, conversationId, model);
      
      if (!agentResponse.body) {
        throw new Error('No response body from agent');
      }

      const reader = agentResponse.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let currentContent = '';
      let reasoning = '';
      let sources: Array<{ title: string; url: string }> = [];

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const eventData = JSON.parse(line.slice(6));
              
              // Transform app-v4 events to our format
              switch (eventData.type) {
                case 'token':
                  currentContent += eventData.data;
                  res.write(`data: ${JSON.stringify({
                    type: 'content',
                    content: currentContent,
                    conversation_id: conversationId
                  })}\n\n`);
                  break;
                  
                case 'tool_call':
                  // Send tool call event
                  res.write(`data: ${JSON.stringify({
                    type: 'tool_call',
                    tool_name: eventData.meta?.tool || eventData.data?.tool_name || 'unknown',
                    input: eventData.data,
                    conversation_id: conversationId
                  })}\n\n`);
                  break;
                  
                case 'tool_result':
                  // Send tool result event
                  res.write(`data: ${JSON.stringify({
                    type: 'tool_result',
                    tool_name: eventData.meta?.tool || 'unknown',
                    result: eventData.data,
                    conversation_id: conversationId
                  })}\n\n`);
                  
                  // Also add to sources for reference
                  sources.push({
                    title: `${eventData.meta?.tool || 'Tool'} Result`,
                    url: '#tool-result'
                  });
                  break;
                  
                case 'status':
                  // Show status as reasoning
                  reasoning = eventData.data;
                  res.write(`data: ${JSON.stringify({
                    type: 'reasoning',
                    reasoning: reasoning,
                    conversation_id: conversationId
                  })}\n\n`);
                  break;
                  
                case 'done':
                  // Send sources if any
                  if (sources.length > 0) {
                    res.write(`data: ${JSON.stringify({
                      type: 'sources',
                      sources: sources,
                      conversation_id: conversationId
                    })}\n\n`);
                  }
                  
                  // Send completion
                  res.write(`data: ${JSON.stringify({
                    type: 'complete',
                    conversation_id: conversationId
                  })}\n\n`);
                  break;
                  
                case 'error':
                  res.write(`data: ${JSON.stringify({
                    type: 'error',
                    error: eventData.data,
                    conversation_id: conversationId
                  })}\n\n`);
                  break;
              }
            } catch (e) {
              console.warn('Failed to parse agent event:', line);
            }
          }
        }
      }
    } catch (agentError) {
      console.error('Agent connection error:', agentError);
      
      // Fallback to mock response if agent is unavailable
      const fallbackResponse = `I'm having trouble connecting to the analysis engine. Here's what I can tell you about your request: "${message}". Please try again in a moment.`;
      
      res.write(`data: ${JSON.stringify({
        type: 'content',
        content: fallbackResponse,
        conversation_id: conversationId
      })}\n\n`);
      
      res.write(`data: ${JSON.stringify({
        type: 'reasoning',
        reasoning: 'Agent connection failed, using fallback response.',
        conversation_id: conversationId
      })}\n\n`);
      
      res.write(`data: ${JSON.stringify({
        type: 'complete',
        conversation_id: conversationId
      })}\n\n`);
    }

    res.end();
  } catch (error) {
    console.error('Chat stream API error:', error);
    const errorData = {
      type: 'error',
      error: 'Internal server error'
    };
    res.write(`data: ${JSON.stringify(errorData)}\n\n`);
    res.end();
  }
};
