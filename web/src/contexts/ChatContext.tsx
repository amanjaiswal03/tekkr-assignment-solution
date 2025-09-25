import { createContext, useContext, useState, ReactNode } from 'react';


interface ChatUIContextType{
    currentChatId: string | null;
    selectChat: (chatId: string | null) => void;
}

const ChatUIContext = createContext<ChatUIContextType | undefined>(undefined);

interface ChatUIProviderProps {
    children: ReactNode;
}

export function ChatUIProvider({ children }: ChatUIProviderProps) {
    const [currentChatId, setCurrentChatId] = useState<string | null>(() => {
        return localStorage.getItem('currentChatId');
    });


    const selectChat = (chatId: string | null) => {
        setCurrentChatId(chatId);
        // Persist to localStorage
        if (chatId) {
            localStorage.setItem('currentChatId', chatId);
        } else {
            localStorage.removeItem('currentChatId');
        }
    };

    return (
    <ChatUIContext.Provider
        value={{
            currentChatId,
            selectChat,
        }}
    >
        {children}
    </ChatUIContext.Provider>
    );
}

export function useChatUI() {
    const context = useContext(ChatUIContext);
    if (context === undefined) {
        throw new Error('useChatUI must be used within a ChatUIProvider');
    }
    return context;
}
