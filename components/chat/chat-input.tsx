"use client";

import { FormEvent, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

type ChatInputProps = {
  botName: string;
  disabled?: boolean;
  onSubmit: (message: string) => Promise<void> | void;
};

export function ChatInput({ botName, disabled, onSubmit }: ChatInputProps) {
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = message.trim();
    if (!value) return;
    setMessage("");
    await onSubmit(value);
  }

  return (
    <div className="border-t border-border/40 bg-background/60 p-3 backdrop-blur-md">
      <form className="relative flex items-center gap-2" onSubmit={handleSubmit}>
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              return;
            }
          }}
          placeholder={`Nachricht an ${botName}...`}
          className="flex-1 rounded-full border border-border/40 bg-background/50 px-4 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary/50 focus:bg-background focus:ring-2 focus:ring-primary/10"
          disabled={disabled}
        />
        <Button
          type="submit"
          size="icon"
          className="h-10 w-10 rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:shadow-primary/25"
          disabled={disabled || !message.trim()}
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
