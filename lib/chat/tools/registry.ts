import { ToolExecutionStatus } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { botAllowsTool } from "@/lib/chat/bots";
import { stringifyJsonValue } from "@/lib/chat/json";
import { createAppointmentRequestTool } from "@/lib/chat/tools/create-appointment-request";
import { createLeadTool } from "@/lib/chat/tools/create-lead";
import { escalateToHumanTool } from "@/lib/chat/tools/escalate-to-human";
import { saveContactInquiryTool } from "@/lib/chat/tools/save-contact-inquiry";
import { searchBusinessDataTool } from "@/lib/chat/tools/search-business-data";
import { searchKnowledgeEntriesTool } from "@/lib/chat/tools/search-knowledge-entries";
import { type ToolDefinition, type ToolExecutionContext } from "@/lib/chat/tools/base";

const registry = new Map<string, ToolDefinition<any>>([
  [createAppointmentRequestTool.key, createAppointmentRequestTool],
  [createLeadTool.key, createLeadTool],
  [saveContactInquiryTool.key, saveContactInquiryTool],
  [searchKnowledgeEntriesTool.key, searchKnowledgeEntriesTool],
  [searchBusinessDataTool.key, searchBusinessDataTool],
  [escalateToHumanTool.key, escalateToHumanTool],
]);

function previewPayload(value: unknown) {
  try {
    const serialized = JSON.stringify(value);
    return serialized.length > 350 ? `${serialized.slice(0, 349)}…` : serialized;
  } catch {
    return "[unserializable]";
  }
}

export async function executeTool(
  toolKey: string,
  rawInput: unknown,
  context: ToolExecutionContext,
) {
  const tool = registry.get(toolKey);

  if (!tool) {
    throw new Error(`Unknown tool: ${toolKey}`);
  }

  if (!botAllowsTool(context.bot, toolKey)) {
    await prisma.toolExecutionLog.create({
      data: {
        tenantId: context.bot.tenantId,
        botId: context.bot.id,
        conversationId: context.conversationId,
        toolName: toolKey,
        status: ToolExecutionStatus.BLOCKED,
        inputPreview: previewPayload(rawInput),
        errorMessage: "Tool ist für diesen Bot nicht freigegeben.",
      },
    });

    throw new Error("Dieses Tool ist für den gewählten Bot nicht freigegeben.");
  }

  const input = tool.inputSchema.parse(rawInput);

  try {
    const result = await tool.execute(input, context);
    await prisma.toolExecutionLog.create({
      data: {
        tenantId: context.bot.tenantId,
        botId: context.bot.id,
        conversationId: context.conversationId,
        toolName: toolKey,
        status: ToolExecutionStatus.SUCCESS,
        inputPreview: previewPayload(input),
        outputPreview: previewPayload(result.output),
      },
    });

    await prisma.message.create({
      data: {
        conversationId: context.conversationId,
        role: "TOOL",
        toolName: toolKey,
        content: result.summary,
        metadata: stringifyJsonValue(result.output),
      },
    });

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unbekannter Tool-Fehler";
    await prisma.toolExecutionLog.create({
      data: {
        tenantId: context.bot.tenantId,
        botId: context.bot.id,
        conversationId: context.conversationId,
        toolName: toolKey,
        status: ToolExecutionStatus.FAILED,
        inputPreview: previewPayload(input),
        errorMessage: message,
      },
    });
    throw error;
  }
}
