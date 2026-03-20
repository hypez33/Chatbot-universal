"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type BotSummary } from "@/types/chat";
import { X } from "lucide-react";

type ChatHeaderProps = {
  bot: BotSummary;
  onClose?: () => void;
};

export function ChatHeader({ bot, onClose }: ChatHeaderProps) {
  return (
    <div className="relative overflow-hidden border-b border-border/40 bg-muted/30 p-4">
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br opacity-50",
          bot.theme.gradientFrom,
          bot.theme.gradientTo,
        )}
      />
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
              <AvatarImage src={bot.avatarUrl ?? undefined} alt={bot.name} />
              <AvatarFallback>AI</AvatarFallback>
            </Avatar>
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{bot.name}</h3>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">{bot.description}</span>
            </div>
          </div>
        </div>
        {onClose ? (
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full hover:bg-background/50"
            onClick={onClose}
            aria-label="Chat schließen"
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>
    </div>
  );
}
