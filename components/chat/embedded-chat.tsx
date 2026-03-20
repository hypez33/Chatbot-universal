"use client";

import { ChatProvider } from "@/components/chat/chat-provider";
import { ChatShell } from "@/components/chat/chat-shell";
import { type BotSummary } from "@/types/chat";

type EmbeddedChatProps = {
  initialBotKey?: string;
  initialBots?: BotSummary[];
};

export function EmbeddedChat({ initialBotKey, initialBots }: EmbeddedChatProps) {
  return (
    <ChatProvider initialBotKey={initialBotKey} initialBots={initialBots}>
      <ChatShell className="w-full" />
    </ChatProvider>
  );
}
