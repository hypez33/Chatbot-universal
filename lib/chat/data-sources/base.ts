import { Bot } from "@prisma/client";

export type ContextChunk = {
  id: string;
  title: string;
  content: string;
  kind: string;
  sourceLabel: string;
  score: number;
};

export type DataSourceQuery = {
  bot: Bot;
  query: string;
  limit?: number;
};

export interface DataSourceAdapter {
  key: string;
  search(input: DataSourceQuery): Promise<ContextChunk[]>;
}
