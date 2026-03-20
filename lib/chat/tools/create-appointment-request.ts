import { prisma } from "@/lib/db/prisma";
import { type ToolDefinition } from "@/lib/chat/tools/base";
import { z } from "zod";

export const createAppointmentRequestTool: ToolDefinition<
  z.ZodObject<{
    name: z.ZodString;
    email: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    preferredDate: z.ZodOptional<z.ZodString>;
    concern: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
  }>
> = {
  key: "createAppointmentRequest",
  description: "Speichert eine Terminanfrage mit Kontaktdaten.",
  inputSchema: z.object({
    name: z.string().min(2),
    email: z.string().email().optional(),
    phone: z.string().min(6).optional(),
    preferredDate: z.string().min(2).optional(),
    concern: z.string().min(5),
    notes: z.string().optional(),
  }),
  async execute(input, context) {
    const appointment = await prisma.appointmentRequest.create({
      data: {
        tenantId: context.bot.tenantId,
        botId: context.bot.id,
        conversationId: context.conversationId,
        name: input.name,
        email: input.email,
        phone: input.phone,
        preferredDateText: input.preferredDate,
        concern: input.concern,
        notes: input.notes,
      },
    });

    return {
      summary: "Terminanfrage gespeichert.",
      output: {
        appointmentRequestId: appointment.id,
      },
    };
  },
};
