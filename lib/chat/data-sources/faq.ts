import { KnowledgeEntryKind } from "@prisma/client";
import { parseJsonValue } from "@/lib/chat/json";
import { prisma } from "@/lib/db/prisma";
import { botKnowledgeEntryIds } from "@/lib/chat/bots";
import { type ContextChunk, type DataSourceAdapter } from "@/lib/chat/data-sources/base";

function scoreEntry(query: string, title: string, content: string, topics: unknown) {
  const haystack = `${title} ${content} ${Array.isArray(topics) ? topics.join(" ") : ""}`.toLowerCase();
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter((term) => term.length > 2);

  return terms.reduce((score, term) => (haystack.includes(term) ? score + 1 : score), 0);
}

export const faqDataSource: DataSourceAdapter = {
  key: "faq",
  async search({ bot, query, limit = 4 }) {
    const knowledgeEntryIds = botKnowledgeEntryIds(bot as never);

    const entries = await prisma.knowledgeEntry.findMany({
      where: {
        isPublished: true,
        id: knowledgeEntryIds.length ? { in: knowledgeEntryIds } : undefined,
        kind: { in: [KnowledgeEntryKind.FAQ, KnowledgeEntryKind.GUIDE, KnowledgeEntryKind.POLICY] },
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
        score: scoreEntry(
          query,
          entry.title,
          entry.content,
          parseJsonValue<string[]>(entry.topics ?? undefined, []),
        ),
      }))
      .filter((entry) => entry.score > 0)
      .sort((left, right) => right.score - left.score)
      .slice(0, limit);
  },
};
