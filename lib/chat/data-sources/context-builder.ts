import { Bot } from "@prisma/client";
import { botAllowsDataSource } from "@/lib/chat/bots";
import { type ContextChunk } from "@/lib/chat/data-sources/base";
import { faqDataSource } from "@/lib/chat/data-sources/faq";
import { prismaDataSource } from "@/lib/chat/data-sources/prisma";

const registry = [faqDataSource, prismaDataSource];

export async function buildContext(bot: Bot, query: string) {
  const chunks: ContextChunk[] = [];

  for (const source of registry) {
    if (!botAllowsDataSource(bot, source.key)) {
      continue;
    }

    const results = await source.search({ bot, query, limit: 4 });
    chunks.push(...results);
  }

  const deduped = new Map<string, ContextChunk>();
  for (const chunk of chunks.sort((left, right) => right.score - left.score)) {
    if (!deduped.has(chunk.id)) {
      deduped.set(chunk.id, chunk);
    }
  }

  return Array.from(deduped.values()).slice(0, 6);
}
