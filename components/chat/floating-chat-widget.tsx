"use client";

import { useCallback, useId, useState } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import { MessageSquare, X } from "lucide-react";
import { ChatProvider } from "@/components/chat/chat-provider";
import { ChatShell } from "@/components/chat/chat-shell";
import { cn } from "@/lib/utils";
import { type BotSummary } from "@/types/chat";

const containerVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.95,
    transformOrigin: "bottom right",
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      damping: 25,
      stiffness: 300,
      staggerChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    y: 20,
    scale: 0.95,
    transition: {
      duration: 0.2,
    },
  },
};

type FloatingChatWidgetProps = {
  initialBotKey?: string;
  initialBots?: BotSummary[];
};

export function FloatingChatWidget({
  initialBotKey,
  initialBots,
}: FloatingChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const widgetId = useId();

  const toggleOpen = useCallback(() => setIsOpen((previous) => !previous), []);

  return (
    <ChatProvider initialBotKey={initialBotKey} initialBots={initialBots}>
      <div className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] flex-col items-end gap-4 md:bottom-6 md:right-6">
        <AnimatePresence>
          {isOpen ? (
            <motion.div
              key={`chat-window-${widgetId}`}
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="w-[min(420px,calc(100vw-1rem))]"
            >
              <ChatShell onClose={() => setIsOpen(false)} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleOpen}
          className={cn(
            "group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-2xl transition-all duration-300",
            isOpen
              ? "rotate-90 bg-destructive text-destructive-foreground"
              : "bg-primary text-primary-foreground hover:shadow-primary/25",
          )}
          aria-label={isOpen ? "Chat schließen" : "Chat öffnen"}
        >
          <span className="absolute inset-0 -z-10 rounded-full bg-inherit opacity-20 blur-xl transition-opacity duration-300 group-hover:opacity-40" />
          {isOpen ? <X className="h-6 w-6 text-white" /> : <MessageSquare className="h-6 w-6" />}
        </motion.button>
      </div>
    </ChatProvider>
  );
}
