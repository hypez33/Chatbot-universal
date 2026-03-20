"use client";

import { AlertCircle } from "lucide-react";
import { ChatBotSelector } from "@/components/chat/chat-bot-selector";
import { ChatHeader } from "@/components/chat/chat-header";
import { ChatInput } from "@/components/chat/chat-input";
import { ChatMessageList } from "@/components/chat/chat-message-list";
import { ChatSuggestionChips } from "@/components/chat/chat-suggestion-chips";
import { useChatContext } from "@/components/chat/chat-provider";
import { cn } from "@/lib/utils";

type ChatShellProps = {
  onClose?: () => void;
  className?: string;
};

export function ChatShell({ onClose, className }: ChatShellProps) {
  const {
    bots,
    currentBot,
    messages,
    isLoading,
    isBootstrapping,
    error,
    selectedBotKey,
    setSelectedBotKey,
    sendMessage,
  } = useChatContext();

  if (!currentBot) {
    return (
      <div className="rounded-2xl border border-border/40 bg-background/70 p-6 backdrop-blur-xl">
        <p className="text-sm text-muted-foreground">Keine Bot-Konfiguration verfügbar.</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-border/40 bg-background/60 shadow-2xl backdrop-blur-xl ring-1 ring-white/10",
        className,
      )}
    >
      <ChatHeader bot={currentBot} onClose={onClose} />
      <ChatBotSelector
        bots={bots}
        selectedBotKey={selectedBotKey}
        onSelect={setSelectedBotKey}
      />
      {error ? (
        <div className="flex items-center gap-2 border-b border-red-500/20 bg-red-500/10 px-4 py-2 text-sm text-red-100">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      ) : null}
      <ChatMessageList bot={currentBot} messages={messages} isLoading={isLoading || isBootstrapping} />
      <ChatSuggestionChips
        suggestions={currentBot.suggestionChips}
        onSelect={sendMessage}
        disabled={isLoading || isBootstrapping}
      />
      <ChatInput
        botName={currentBot.name}
        disabled={isLoading || isBootstrapping}
        onSubmit={sendMessage}
      />
    </div>
  );
}
