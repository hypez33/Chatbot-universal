import { Bot, MessageRole } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { parseJsonValue } from "@/lib/chat/json";
import { type BotSummary, type ChatMessage } from "@/types/chat";

type BotWithLinks = Bot & {
  knowledgeLinks?: {
    knowledgeEntry: {
      id: string;
      title: string;
      slug: string;
    };
  }[];
};

export async function getActiveBots() {
  const bots = await prisma.bot.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });

  return bots.map(toBotSummary);
}

export async function getBotByKey(botKey: string) {
  return prisma.bot.findUnique({
    where: { key: botKey, isActive: true },
    include: {
      knowledgeLinks: {
        include: {
          knowledgeEntry: true,
        },
      },
    },
  });
}

export function toBotSummary(bot: Bot): BotSummary {
  return {
    id: bot.id,
    key: bot.key,
    name: bot.name,
    description: bot.description,
    avatarUrl: bot.avatarUrl,
    statusLabel: "Online",
    language: bot.language ?? "de",
    theme: {
      accentColor: bot.accentColor ?? "#2563eb",
      gradientFrom: bot.gradientFrom ?? "from-blue-500/20",
      gradientTo: bot.gradientTo ?? "to-cyan-500/20",
    },
    suggestionChips: parseJsonValue<string[]>(bot.suggestionChips ?? undefined, []),
  };
}

export function parseStringArray(value: unknown) {
  if (typeof value !== "string") {
    return [];
  }

  return parseJsonValue<unknown[]>(value, []).filter(
    (item): item is string => typeof item === "string",
  );
}

export function botAllowsTool(bot: Bot, toolKey: string) {
  return parseStringArray(bot.enabledToolKeys).includes(toolKey);
}

export function botAllowsDataSource(bot: Bot, dataSourceKey: string) {
  return parseStringArray(bot.enabledDataSourceKeys).includes(dataSourceKey);
}

export function botAllowedTopics(bot: Bot) {
  return parseStringArray(bot.allowedTopics);
}

export function botForbiddenTopics(bot: Bot) {
  return parseStringArray(bot.forbiddenTopics);
}

export function botLeadCaptureFields(bot: Bot) {
  return parseStringArray(bot.leadCaptureFields);
}

export function serializeMessage(message: {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: Date;
  toolName: string | null;
  metadata: unknown;
}): ChatMessage {
  const metadata =
    typeof message.metadata === "string"
      ? parseJsonValue<Record<string, unknown> | null>(message.metadata, null)
      : null;
  const references = Array.isArray(metadata?.references)
    ? metadata.references.filter(
        (item): item is { id: string; label: string; kind: string } =>
          typeof item === "object" &&
          item !== null &&
          typeof (item as { id?: unknown }).id === "string" &&
          typeof (item as { label?: unknown }).label === "string" &&
          typeof (item as { kind?: unknown }).kind === "string",
      )
    : [];

  return {
    id: message.id,
    role: message.role.toLowerCase() as ChatMessage["role"],
    content: message.content,
    createdAt: message.createdAt.toISOString(),
    toolName: message.toolName,
    metadata,
    references,
  };
}

export function botKnowledgeEntryIds(bot: BotWithLinks) {
  return bot.knowledgeLinks?.map((link) => link.knowledgeEntry.id) ?? [];
}
