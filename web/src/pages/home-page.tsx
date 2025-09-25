import {ChatSidebar} from "../components/chat-sidebar";
import {ChatInputBox} from "../components/chat-input-box";
import {MessageContainer, MessageContent, AssistantLoadingIndicator} from "../components/message";
import {useChatUI} from "../contexts/ChatContext";
import {
    useChatsQuery,
    useChatQuery,
    useCreateChatMutation,
    useSendMessageMutation,
} from "../data/queries/chat";
import { Chat } from "../types/shared";

export function HomePage () {
    const { currentChatId, selectChat } = useChatUI();
    
    // React Query hooks
    const { data: chats = [] } = useChatsQuery();
    const { data: currentChat } = useChatQuery(currentChatId);
    const createChatMutation = useCreateChatMutation();
    const sendMessageMutation = useSendMessageMutation();

    const handleCreateChat = async () => {
        try {
            const newChat = await createChatMutation.mutateAsync();
            selectChat(newChat.id);
        } catch (error) {
            console.error('Failed to create chat:', error);
        }
    };

    const handleSendMessage = async (message: string) => {
        let chatId = currentChatId;
        
        // Create a new chat if none is selected
        if (!chatId) {
            try {
                const newChat = await createChatMutation.mutateAsync();
                chatId = newChat.id;
                selectChat(chatId);
            } catch (error) {
                console.error('Failed to create chat:', error);
                return;
            }
        }

        // Send the message
        try {
            await sendMessageMutation.mutateAsync({
                chatId,
                message,
                existingMessages: currentChat?.messages || [],
            });
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    };

    return <div className={"flex flex-col items-center"}>
        <ChatSidebar 
            chats={chats.map(chat => ({ id: chat.id, name: chat.name }))} 
            selectedChatId={currentChatId} 
            onSelectChat={selectChat}
            onCreateChat={handleCreateChat}
        />
        <div className={"flex flex-col pt-8 max-w-4xl ms-64 w-full px-4"}>
            <ChatWindow 
                currentChat={currentChat || null}
                onSendMessage={handleSendMessage}
                isLoading={sendMessageMutation.isPending}
                error={sendMessageMutation.error?.message || createChatMutation.error?.message || null}
            />
        </div>
    </div>
}

interface ChatWindowProps {
    currentChat: Chat | null;
    onSendMessage: (message: string) => Promise<void>;
    isLoading: boolean;
    error: string | null;
}

function ChatWindow ({ currentChat, onSendMessage, isLoading, error }: ChatWindowProps) {
    if (!currentChat) {
        return (
            <div className={"flex flex-col gap-4 items-center justify-center h-96"}>
                <div className={"text-center text-muted-foreground"}>
                    <h2 className={"text-2xl font-semibold mb-2"}>Welcome to AI Chat</h2>
                    <p>Create a new chat or select an existing one to start chatting with AI.</p>
                </div>
            </div>
        );
    }

    return <div className={"flex flex-col gap-4 min-h-[80vh]"}>
        <div className={"border-b pb-4"}>
            <h2 className={"text-2xl font-semibold"}>{currentChat.name}</h2>
            {error && (
                <div className={"mt-2 p-2 bg-red-100 border border-red-300 rounded text-red-700 text-sm"}>
                    Error: {error}
                </div>
            )}
        </div>
        
        <div className={"flex-1 flex flex-col gap-4 overflow-y-auto"}>
            {currentChat.messages.length === 0 ? (
                <div className={"text-center text-muted-foreground py-8"}>
                    <p>Start a conversation by typing a message below.</p>
                </div>
            ) : (
                currentChat.messages.map((message: any, index: number) => (
                    <MessageContainer role={message.role} key={index}>
                        <MessageContent content={message.content} />
                    </MessageContainer>
                ))
            )}
            
            {isLoading && <AssistantLoadingIndicator />}
        </div>
        
        <div className={"mt-auto pt-4 border-t"}>
            <ChatInputBox onSend={onSendMessage} isLoading={isLoading} />
        </div>
    </div>
}