import { z } from "zod";
import { buildContext } from "@/lib/chat/data-sources/context-builder";
import { type ToolDefinition } from "@/lib/chat/tools/base";

export const searchKnowledgeEntriesTool: ToolDefinition<
  z.ZodObject<{
    query: z.ZodString;
  }>
> = {
  key: "searchKnowledgeEntries",
  description: "Sucht in freigegebenen Wissenseinträgen.",
  inputSchema: z.object({
    query: z.string().min(2),
  }),
  async execute(input, context) {
    const results = await buildContext(context.bot, input.query);

    return {
      summary: `Es wurden ${results.length} Wissenseinträge gefunden.`,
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
