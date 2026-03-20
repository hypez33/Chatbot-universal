"use client";

import { createContext, useContext, type ReactNode } from "react";
import { type BotSummary } from "@/types/chat";
import { useChatbot } from "@/components/chat/use-chatbot";

type ChatProviderProps = {
  children: ReactNode;
  initialBotKey?: string;
  initialBots?: BotSummary[];
};

const ChatContext = createContext<ReturnType<typeof useChatbot> | null>(null);

export function ChatProvider({ children, initialBotKey, initialBots }: ChatProviderProps) {
  const chatbot = useChatbot({ initialBotKey, initialBots });
  return <ChatContext.Provider value={chatbot}>{children}</ChatContext.Provider>;
}

export function useChatContext() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChatContext muss innerhalb des ChatProvider verwendet werden.");
  }
  return context;
}
