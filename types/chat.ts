export type ChatMessageRole = "system" | "user" | "assistant" | "tool";

export type SourceReference = {
  id: string;
  label: string;
  kind: string;
};

export type ChatMessage = {
  id: string;
  role: ChatMessageRole;
  content: string;
  createdAt: string;
  toolName?: string | null;
  metadata?: Record<string, unknown> | null;
  references?: SourceReference[];
};

export type BotTheme = {
  accentColor: string;
  gradientFrom: string;
  gradientTo: string;
};

export type BotSummary = {
  id: string;
  key: string;
  name: string;
  description: string;
  avatarUrl?: string | null;
  statusLabel: string;
  language: string;
  theme: BotTheme;
  suggestionChips: string[];
};

export type ChatConversationPayload = {
  conversationId: string;
  bot: BotSummary;
  messages: ChatMessage[];
};

export type ChatStreamEvent =
  | { type: "meta"; conversationId: string }
  | { type: "message-start"; messageId: string }
  | { type: "message-delta"; delta: string }
  | { type: "message-end"; message: ChatMessage }
  | { type: "error"; error: string };
