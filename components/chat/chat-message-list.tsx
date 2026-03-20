"use client";

import { AnimatePresence, motion, type Variants } from "framer-motion";
import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { type BotSummary, type ChatMessage } from "@/types/chat";
import { ChatMessageItem } from "@/components/chat/chat-message-item";

const messageVariants: Variants = {
  hidden: { opacity: 0, y: 10, x: -10 },
  visible: {
    opacity: 1,
    y: 0,
    x: 0,
    transition: { type: "spring", stiffness: 500, damping: 30 },
  },
};

type ChatMessageListProps = {
  bot: BotSummary;
  messages: ChatMessage[];
  isLoading: boolean;
};

export function ChatMessageList({ bot, messages, isLoading }: ChatMessageListProps) {
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  return (
    <div className="flex h-[340px] flex-col gap-4 overflow-y-auto bg-gradient-to-b from-background/20 to-background/40 p-4">
      {messages.length === 0 ? (
        <motion.div variants={messageVariants} initial="hidden" animate="visible" className="flex gap-3">
          <Avatar className="h-8 w-8 border border-border/40 shadow-sm">
            <AvatarImage src={bot.avatarUrl ?? undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">AI</AvatarFallback>
          </Avatar>
          <div className="flex max-w-[85%] flex-col gap-1">
            <span className="text-xs font-medium text-muted-foreground">{bot.name}</span>
            <div className="rounded-2xl rounded-tl-none border border-border/20 bg-muted/50 px-4 py-2.5 text-sm shadow-sm backdrop-blur-sm">
              <p>Willkommen. Ich antworte nur in meinem freigegebenen Bereich und kann bei Bedarf Anfragen oder Termine aufnehmen.</p>
            </div>
          </div>
        </motion.div>
      ) : null}

      <AnimatePresence initial={false}>
        {messages.map((message) => (
          <motion.div key={message.id} variants={messageVariants} initial="hidden" animate="visible">
            <ChatMessageItem message={message} bot={bot} />
          </motion.div>
        ))}
      </AnimatePresence>

      {isLoading ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
          <Avatar className="h-8 w-8 border border-border/40 shadow-sm">
            <AvatarImage src={bot.avatarUrl ?? undefined} />
            <AvatarFallback className="bg-primary/10 text-primary">AI</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <div className="flex w-16 items-center justify-center gap-1 rounded-2xl rounded-tl-none border border-border/20 bg-muted/50 px-4 py-3 shadow-sm backdrop-blur-sm">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/40 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/40 [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-foreground/40" />
            </div>
          </div>
        </motion.div>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}
