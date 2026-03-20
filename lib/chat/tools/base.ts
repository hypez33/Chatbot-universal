import { Bot } from "@prisma/client";
import { z, type ZodType } from "zod";

export type ToolExecutionContext = {
  bot: Bot;
  conversationId: string;
};

export type ToolDefinition<TSchema extends ZodType> = {
  key: string;
  description: string;
  inputSchema: TSchema;
  execute: (
    input: z.infer<TSchema>,
    context: ToolExecutionContext,
  ) => Promise<{
    summary: string;
    output: Record<string, unknown>;
  }>;
};
