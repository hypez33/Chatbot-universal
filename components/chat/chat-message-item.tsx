"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type BotSummary, type ChatMessage } from "@/types/chat";

type ChatMessageItemProps = {
  message: ChatMessage;
  bot: BotSummary;
};

export function ChatMessageItem({ message, bot }: ChatMessageItemProps) {
  const isUser = message.role === "user";
  const isTool = message.role === "tool";

  return (
    <div
      className={cn(
        "flex gap-3",
        isUser ? "flex-row-reverse self-end" : "self-start",
      )}
    >
      <Avatar className="h-8 w-8 border border-border/40 shadow-sm">
        {isUser ? (
          <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
            ME
          </AvatarFallback>
        ) : (
          <>
            <AvatarImage src={bot.avatarUrl ?? undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">AI</AvatarFallback>
          </>
        )}
      </Avatar>
      <div
        className={cn(
          "flex max-w-[85%] flex-col gap-1",
          isUser ? "items-end" : "items-start",
        )}
      >
        {!isUser ? (
          <span className="text-xs font-medium text-muted-foreground">
            {isTool ? message.toolName ?? "Tool" : bot.name}
          </span>
        ) : null}
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm shadow-sm",
            isUser
              ? "rounded-tr-none bg-primary text-primary-foreground shadow-md"
              : "rounded-tl-none border border-border/20 bg-muted/50 backdrop-blur-sm",
          )}
        >
          <p className="whitespace-pre-wrap">{message.content || "…"}</p>
        </div>
        {message.references && message.references.length > 0 ? (
          <div className="flex flex-wrap gap-2 pt-1">
            {message.references.map((reference) => (
              <Badge key={reference.id} variant="muted">
                {reference.label}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
