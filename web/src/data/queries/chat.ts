import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../client';
import { ChatMessage, ChatCompletionRequest, ChatCompletionResponse, Chat } from '../../types/shared';

// API functions
const chatAPI = {
  async sendMessage(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    const response = await apiClient.post('/llm/chat', request);
    return response.data;
  },

  async getChats(): Promise<Chat[]> {
    const stored = localStorage.getItem('chats');
    return stored ? JSON.parse(stored) : [];
  },

  async getChat(chatId: string): Promise<Chat | null> {
    const chats = await this.getChats();
    return chats.find(chat => chat.id === chatId) || null;
  },

  async saveChat(chat: Chat): Promise<Chat> {
    const chats = await this.getChats();
    const existingIndex = chats.findIndex(c => c.id === chat.id);
    
    if (existingIndex >= 0) {
      chats[existingIndex] = chat;
    } else {
      chats.unshift(chat);
    }
    
    localStorage.setItem('chats', JSON.stringify(chats));
    return chat;
  }
};

// React Query hooks
export function useChatsQuery() {
  return useQuery({
    queryKey: ['chats'],
    queryFn: chatAPI.getChats,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useChatQuery(chatId: string | null) {
  return useQuery({
    queryKey: ['chat', chatId],
    queryFn: () => chatId ? chatAPI.getChat(chatId) : null,
    enabled: !!chatId,
  });
}

export function useSendMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      chatId,
      message, 
      existingMessages = [] 
    }: { 
      chatId: string;
      message: string; 
      existingMessages?: ChatMessage[];
    }) => {
      // Add user message to the conversation
      const userMessage: ChatMessage = {
        role: 'user',
        content: message,
      };

      const allMessages = [...existingMessages, userMessage];

      // Send to LLM API
      const response = await chatAPI.sendMessage({
        messages: allMessages
      });

      // Add assistant response
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.message,
      };

      return {
        userMessage,
        assistantMessage,
        allMessages: [...allMessages, assistantMessage],
      };
    },
    onSuccess: async (data, variables) => {
      const { chatId } = variables;
      const { allMessages } = data;

      // Update the chat with new messages
      const existingChat = await chatAPI.getChat(chatId);
      const now = new Date().toISOString();
      
      const updatedChat: Chat = existingChat ? {
        ...existingChat,
        name: (existingChat.messages.length === 0 || existingChat.name === 'New Chat') 
          ? generateChatName(variables.message) 
          : existingChat.name,
        messages: allMessages,
        updatedAt: now,
      } : {
        id: chatId,
        name: generateChatName(variables.message),
        messages: allMessages,
        createdAt: now,
        updatedAt: now,
      };

      await chatAPI.saveChat(updatedChat);

      // Invalidate and refetch queries
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      queryClient.invalidateQueries({ queryKey: ['chat', chatId] });
    },
  });
}

export function useCreateChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (): Promise<Chat> => {
      const newChat: Chat = {
        id: generateId(),
        name: 'New Chat',
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      return await chatAPI.saveChat(newChat);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
  });
}

// Utility functions
function generateChatName(firstMessage: string): string {
  const words = firstMessage.trim().split(' ').slice(0, 4);
  return words.join(' ') + (firstMessage.length > words.join(' ').length ? '...' : '');
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
