import { type ToolDefinition } from "@/lib/chat/tools/base";
import { z } from "zod";

export const escalateToHumanTool: ToolDefinition<
  z.ZodObject<{
    reason: z.ZodString;
  }>
> = {
  key: "escalateToHuman",
  description: "Kennzeichnet eine Unterhaltung für menschliche Nachbearbeitung.",
  inputSchema: z.object({
    reason: z.string().min(4),
  }),
  async execute(input) {
    return {
      summary: "Der Vorgang wurde zur menschlichen Bearbeitung markiert.",
      output: {
        escalated: true,
        reason: input.reason,
      },
    };
  },
};
