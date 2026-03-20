"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { type BotSummary, type ChatConversationPayload, type ChatMessage, type ChatStreamEvent } from "@/types/chat";

const SESSION_KEY = "universal-ai-chat-session-id";
const BOT_KEY = "universal-ai-chat-selected-bot";

function getOrCreateSessionId() {
  if (typeof window === "undefined") {
    return "";
  }

  const existing = window.localStorage.getItem(SESSION_KEY);
  if (existing) {
    return existing;
  }

  const sessionId = crypto.randomUUID();
  window.localStorage.setItem(SESSION_KEY, sessionId);
  return sessionId;
}

async function parseNdjsonStream(
  response: Response,
  handlers: {
    onEvent: (event: ChatStreamEvent) => void;
  },
) {
  const reader = response.body?.getReader();
  if (!reader) {
    throw new Error("Kein Stream verfügbar.");
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.trim()) continue;
      handlers.onEvent(JSON.parse(line) as ChatStreamEvent);
    }
  }

  if (buffer.trim()) {
    handlers.onEvent(JSON.parse(buffer) as ChatStreamEvent);
  }
}

type UseChatbotOptions = {
  initialBotKey?: string;
  initialBots?: BotSummary[];
};

export function useChatbot({ initialBotKey, initialBots = [] }: UseChatbotOptions) {
  const [bots, setBots] = useState<BotSummary[]>(initialBots);
  const [selectedBotKey, setSelectedBotKey] = useState<string>(initialBotKey ?? initialBots[0]?.key ?? "");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const sessionIdRef = useRef<string>("");

  useEffect(() => {
    sessionIdRef.current = getOrCreateSessionId();

    const storedBot = window.localStorage.getItem(BOT_KEY);
    if (!initialBotKey && storedBot) {
      setSelectedBotKey(storedBot);
    }
  }, [initialBotKey]);

  useEffect(() => {
    if (selectedBotKey) {
      window.localStorage.setItem(BOT_KEY, selectedBotKey);
    }
  }, [selectedBotKey]);

  useEffect(() => {
    if (initialBots.length > 0) {
      return;
    }

    let isMounted = true;
    fetch("/api/chat/bots")
      .then((response) => response.json())
      .then((payload: { bots: BotSummary[] }) => {
        if (!isMounted) return;
        setBots(payload.bots);
        if (!selectedBotKey && payload.bots[0]) {
          setSelectedBotKey(payload.bots[0].key);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setError("Bots konnten nicht geladen werden.");
      });

    return () => {
      isMounted = false;
    };
  }, [initialBots.length, selectedBotKey]);

  useEffect(() => {
    if (!selectedBotKey || !sessionIdRef.current) {
      return;
    }

    setIsBootstrapping(true);
    setError(null);
    fetch(
      `/api/chat?botKey=${encodeURIComponent(selectedBotKey)}&sessionId=${encodeURIComponent(sessionIdRef.current)}`,
    )
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("Konversation konnte nicht geladen werden.");
        }
        return (await response.json()) as ChatConversationPayload;
      })
      .then((payload) => {
        setMessages(payload.messages);
        setConversationId(payload.conversationId);
      })
      .catch((fetchError: unknown) => {
        setError(fetchError instanceof Error ? fetchError.message : "Unbekannter Fehler");
      })
      .finally(() => {
        setIsBootstrapping(false);
      });
  }, [selectedBotKey]);

  const currentBot = useMemo(
    () => bots.find((bot) => bot.key === selectedBotKey) ?? bots[0] ?? null,
    [bots, selectedBotKey],
  );

  async function sendMessage(content: string) {
    if (!content.trim() || !currentBot || isLoading) {
      return;
    }

    setError(null);
    setIsLoading(true);

    const optimisticUserMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    setMessages((current) => [...current, optimisticUserMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          botKey: currentBot.key,
          sessionId: sessionIdRef.current,
          message: content,
          conversationId,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Nachricht konnte nicht gesendet werden.");
      }

      let streamingMessageId: string | null = null;

      await parseNdjsonStream(response, {
        onEvent: (event) => {
          if (event.type === "meta") {
            setConversationId(event.conversationId);
            return;
          }

          if (event.type === "message-start") {
            streamingMessageId = event.messageId;
            setMessages((current) => [
              ...current,
              {
                id: event.messageId,
                role: "assistant",
                content: "",
                createdAt: new Date().toISOString(),
              },
            ]);
            return;
          }

          if (event.type === "message-delta" && streamingMessageId) {
            setMessages((current) =>
              current.map((message) =>
                message.id === streamingMessageId
                  ? {
                      ...message,
                      content: `${message.content}${event.delta}`,
                    }
                  : message,
              ),
            );
            return;
          }

          if (event.type === "message-end") {
            setMessages((current) =>
              current.map((message) => (message.id === event.message.id ? event.message : message)),
            );
            return;
          }

          if (event.type === "error") {
            setError(event.error);
          }
        },
      });
    } catch (sendError) {
      setMessages((current) => current.filter((message) => message.id !== optimisticUserMessage.id));
      setError(sendError instanceof Error ? sendError.message : "Unbekannter Fehler");
    } finally {
      setIsLoading(false);
    }
  }

  return {
    bots,
    currentBot,
    messages,
    isLoading,
    isBootstrapping,
    error,
    selectedBotKey: currentBot?.key ?? selectedBotKey,
    setSelectedBotKey,
    sendMessage,
  };
}
