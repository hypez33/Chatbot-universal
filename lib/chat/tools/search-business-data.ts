import { prismaDataSource } from "@/lib/chat/data-sources/prisma";
import { type ToolDefinition } from "@/lib/chat/tools/base";
import { z } from "zod";

export const searchBusinessDataTool: ToolDefinition<
  z.ZodObject<{
    query: z.ZodString;
  }>
> = {
  key: "searchBusinessData",
  description: "Sucht in freigegebenen geschäftlichen Stammdaten.",
  inputSchema: z.object({
    query: z.string().min(2),
  }),
  async execute(input, context) {
    const results = await prismaDataSource.search({
      bot: context.bot,
      query: input.query,
      limit: 4,
    });

    return {
      summary: `Es wurden ${results.length} geschäftliche Datensätze gefunden.`,
      output: {
        results: results.map((result) => ({
          id: result.id,
          title: result.title,
          sourceLabel: result.sourceLabel,
        })),
      },
    };
  },
};
