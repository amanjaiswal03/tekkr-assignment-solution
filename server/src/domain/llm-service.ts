import OpenAI from 'openai';
import { ChatCompletionRequest, ChatCompletionResponse } from '../types/shared';

export class LLMService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async chatCompletion(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    try {
      const systemPrompt = {
        role: 'system' as const,
         content: `You are an assistant that answers normally, but if the user requests a project plan, output the plan inside <project-plan> tags with JSON of the following shape:
         {
           "project_workstreams": [
             { 
               "title": "Workstream 1 Title", 
               "description": "Workstream 1 description", 
               "deliverables": [
                 {"title": "Deliverable 1", "description": "Deliverable 1 description"}, 
                 {"title": "Deliverable 2", "description": "Deliverable 2 description"},
                 ...
                 {"title": "Deliverable N", "description": "Deliverable N description"}
               ]
             },
             { 
               "title": "Workstream 2 Title", 
               "description": "Workstream 2 description", 
               "deliverables": [
                 {"title": "Deliverable 1", "description": "Deliverable 1 description"}, 
                 {"title": "Deliverable 2", "description": "Deliverable 2 description"},
                 ...
                 {"title": "Deliverable N", "description": "Deliverable N description"}
               ]
             },
             ...
           ]
         }
         Do not wrap the JSON in code blocks. Text before or after is allowed.`
      };
  
      const messages = [systemPrompt, ...request.messages];
      
      const completion = await this.client.responses.create({
        model: request.model || 'gpt-4o-mini',
        input: messages,
        temperature: request.temperature || 0.7,
      });

      const message = completion.output_text || '';

      return {
        message,
      };
    } catch (error) {
        throw new Error(`LLM API error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
