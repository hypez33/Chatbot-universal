import { KnowledgeEntryKind } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { botKnowledgeEntryIds } from "@/lib/chat/bots";
import { type ContextChunk, type DataSourceAdapter } from "@/lib/chat/data-sources/base";

function scoreBusinessEntry(query: string, title: string, content: string, summary?: string | null) {
  const haystack = `${title} ${summary ?? ""} ${content}`.toLowerCase();
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 2);

  return terms.reduce((score, term) => (haystack.includes(term) ? score + 1 : score), 0);
}

export const prismaDataSource: DataSourceAdapter = {
  key: "knowledge-prisma",
  async search({ bot, query, limit = 3 }) {
    const knowledgeEntryIds = botKnowledgeEntryIds(bot as never);
    const entries = await prisma.knowledgeEntry.findMany({
      where: {
        isPublished: true,
        id: knowledgeEntryIds.length ? { in: knowledgeEntryIds } : undefined,
        kind: { in: [KnowledgeEntryKind.BUSINESS, KnowledgeEntryKind.GUIDE, KnowledgeEntryKind.FAQ] },
      },
      take: 24,
      orderBy: { updatedAt: "desc" },
    });

    return entries
      .map((entry) => ({
        id: entry.id,
        title: entry.title,
        content: entry.content,
        kind: entry.kind,
        sourceLabel: entry.sourceLabel ?? entry.title,
        score: scoreBusinessEntry(query, entry.title, entry.content, entry.summary),
      }))
      .filter((entry) => entry.score > 0)
      .sort((left, right) => right.score - left.score)
      .slice(0, limit);
  },
};
