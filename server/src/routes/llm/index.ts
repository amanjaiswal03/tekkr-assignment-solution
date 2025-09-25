import { FastifyPluginAsync } from 'fastify';
import { LLMService } from '../../domain/llm-service';
import { ChatCompletionRequest } from '../../types/shared';

const llmService = new LLMService();

const chatRequestSchema = {
  type: 'object',
  required: ['messages'],
  properties: {
    messages: {
      type: 'array',
      items: {
        type: 'object',
        required: ['role', 'content'],
        properties: {
          role: { type: 'string', enum: ['user', 'assistant', 'system'] },
          content: { type: 'string' }
        }
      }
    },
    model: { type: 'string' },
    temperature: { type: 'number', minimum: 0, maximum: 1 },
    max_tokens: { type: 'number', minimum: 1, maximum: 4000 }
  }
};

const chatResponseSchema = {
  type: 'object',
  properties: {
    message: { type: 'string' },
  }
};

const errorResponseSchema = {
  type: 'object',
  properties: {
    error: { type: 'string' },
    message: { type: 'string' }
  }
};

const llm: FastifyPluginAsync = async (fastify, opts): Promise<void> => {
  
  // Health check endpoint
  fastify.get('/', async function (request, reply) {
    return { 
      status: 'ok', 
      service: 'llm',
      endpoints: [
        'POST /chat - Chat completion',
      ]
    };
  });

  // Chat completion endpoint
  fastify.post('/chat', {
    schema: {
      body: chatRequestSchema,
      response: {
        200: chatResponseSchema,
        500: errorResponseSchema
      }
    }
  }, async function (request, reply) {
    try {
      const chatRequest = request.body as ChatCompletionRequest;
      
      // Validate API key is configured
      if (!process.env.OPENAI_API_KEY) {
        return reply.code(500).send({
          error: 'OpenAI API key not configured',
          message: 'Please set OPENAI_API_KEY environment variable'
        });
      }

      const response = await llmService.chatCompletion(chatRequest);
      return response;
      
    } catch (error: any) {
      fastify.log.error('Chat completion error:', error);
      return reply.code(500).send({
        error: 'Chat completion failed',
        message: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    }
  });
};

export default llm;
