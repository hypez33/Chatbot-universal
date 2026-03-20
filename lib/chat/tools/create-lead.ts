import { prisma } from "@/lib/db/prisma";
import { type ToolDefinition } from "@/lib/chat/tools/base";
import { z } from "zod";

export const createLeadTool: ToolDefinition<
  z.ZodObject<{
    name: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    company: z.ZodOptional<z.ZodString>;
    message: z.ZodString;
  }>
> = {
  key: "createLead",
  description: "Erfasst einen qualifizierten Lead.",
  inputSchema: z.object({
    name: z.string().min(2),
    email: z.string().email().optional(),
    phone: z.string().min(6).optional(),
    company: z.string().optional(),
    message: z.string().min(5),
  }),
  async execute(input, context) {
    const lead = await prisma.lead.create({
      data: {
        tenantId: context.bot.tenantId,
        botId: context.bot.id,
        conversationId: context.conversationId,
        name: input.name,
        email: input.email,
        phone: input.phone,
        company: input.company,
        message: input.message,
        source: "website-chat",
      },
    });

    return {
      summary: "Lead gespeichert.",
      output: {
        leadId: lead.id,
      },
    };
  },
};
