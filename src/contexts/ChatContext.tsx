import React, { createContext, useCallback, useEffect, useRef, useState } from 'react';
import { Client, Conversation, CreateConversationOptions, Message } from '@twilio/conversations';
import { useVideoContext } from '../hooks/useCustomContexts';

type ChatContextType = {
    isChatWindowOpen: boolean;
    setIsChatWindowOpen: (isChatWindowOpen: boolean) => void;
    connect: (token: string) => void;
    hasUnreadMessages: boolean;
    messages: Message[];
    conversation: Conversation | null;
};

export const ChatContext = createContext<ChatContextType>(null!);

export const ChatProvider: React.FC = ({ children }) => {

    const { room } = useVideoContext();
    const isChatWindowOpenRef = useRef(false);
    const [isChatWindowOpen, setIsChatWindowOpen] = useState(false);
    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [hasUnreadMessages, setHasUnreadMessages] = useState(false);
    const [chatClient, setChatClient] = useState<Client>();

    const connect = useCallback((token: string) => {
        try {
            const client = new Client(token)
            //@ts-ignore
            window.chatClient = client
            setChatClient(client)
        } catch (e) {
            console.error(e)
        }
    }, [])

    useEffect(() => {
        if (conversation) {
            const handleMessageAdded = (message: Message) => setMessages(oldMessages => [...oldMessages, message]);
            conversation.getMessages()  
                .then(newMessages => setMessages(newMessages.items))
                .catch((e) => console.log(e));
            conversation.on('messageAdded', handleMessageAdded);
            return () => {
                conversation.off('messageAdded', handleMessageAdded);
            };
        }
    }, [conversation]);

    useEffect(() => {
        if (!isChatWindowOpenRef.current && messages.length) {
            setHasUnreadMessages(true);
        }
    }, [messages]);

    useEffect(() => {
        isChatWindowOpenRef.current = isChatWindowOpen;
        if (isChatWindowOpen) { 
            setHasUnreadMessages(false) 
        }
    }, [isChatWindowOpen]);

    useEffect(() => {
        if (room && chatClient) {
            const connect = async () => {
                let conversation: any | undefined;
                try {
                    conversation = await chatClient.getConversationByUniqueName(room.sid);                    
                  } 
                  catch(e: any){
                    if (e.message === "Not Found") {
                        const options: CreateConversationOptions = {
                            uniqueName: room.sid
                        }
                        conversation = await chatClient.createConversation(options);
                        
                    }
                }
                finally
                {
                    if(conversation){  
                        //@ts-ignore
                        window.chatConversation = conversation
                        setConversation(conversation)
                    }
                }
            
            }

            connect();
        }
    }, [room, chatClient])

    return (
        <ChatContext.Provider value={{ isChatWindowOpen, setIsChatWindowOpen, connect, hasUnreadMessages, messages, conversation }}>
            {children}
        </ChatContext.Provider>
    );
};
