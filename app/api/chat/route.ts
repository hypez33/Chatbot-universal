import { MessageRole } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getBotByKey, serializeMessage, toBotSummary } from "@/lib/chat/bots";
import { buildContext } from "@/lib/chat/data-sources/context-builder";
import { prisma } from "@/lib/db/prisma";
import { generateAssistantResponse } from "@/lib/chat/agents/generate-assistant-response";
import { parseJsonValue, stringifyJsonValue } from "@/lib/chat/json";
import { evaluateGuardrails } from "@/lib/chat/policies/guardrails";
import {
  continueFlow,
  detectFlowIntent,
  initialFlowPrompt,
  isFlowCancelled,
  startFlow,
  type ActiveFlow,
} from "@/lib/chat/session/flow";
import { buildSystemPrompt } from "@/lib/chat/prompts/system-prompt";
import { checkRateLimit } from "@/lib/chat/rate-limit";

const querySchema = z.object({
  botKey: z.string().min(1),
  sessionId: z.string().min(1),
});

const sendMessageSchema = z.object({
  botKey: z.string().min(1),
  sessionId: z.string().min(1),
  message: z.string().min(1).max(4000),
});

function getClientKey(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const remote = forwarded?.split(",")[0]?.trim() ?? "local";
  return `chat:${remote}`;
}

function streamReply(params: {
  conversationId: string;
  assistantTextStream: AsyncIterable<string>;
  onComplete: (text: string) => Promise<{
    id: string;
    role: MessageRole;
    content: string;
    createdAt: Date;
    toolName: string | null;
    metadata: unknown;
  }>;
}) {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      const messageId = crypto.randomUUID();
      let fullText = "";

      const enqueue = (event: unknown) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };

      enqueue({ type: "meta", conversationId: params.conversationId });
      enqueue({ type: "message-start", messageId });

      try {
        for await (const chunk of params.assistantTextStream) {
          fullText += chunk;
          enqueue({ type: "message-delta", delta: chunk });
        }

        const persistedMessage = await params.onComplete(fullText.trim());
        enqueue({
          type: "message-end",
          message: serializeMessage(persistedMessage),
        });
      } catch (error) {
        enqueue({
          type: "error",
          error: error instanceof Error ? error.message : "Die Antwort konnte nicht erstellt werden.",
        });
      } finally {
        controller.close();
      }
    },
  });
}

function toTextStream(text: string) {
  return (async function* stream() {
    const words = text.split(" ");
    for (const word of words) {
      yield `${word} `;
    }
  })();
}

export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse({
    botKey: request.nextUrl.searchParams.get("botKey"),
    sessionId: request.nextUrl.searchParams.get("sessionId"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Ungültige Parameter." }, { status: 400 });
  }

  const bot = await getBotByKey(parsed.data.botKey);
  if (!bot) {
    return NextResponse.json({ error: "Bot nicht gefunden." }, { status: 404 });
  }

  const conversation = await prisma.conversation.findUnique({
    where: {
      botId_sessionId: {
        botId: bot.id,
        sessionId: parsed.data.sessionId,
      },
    },
    include: {
      messages: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  return NextResponse.json({
    conversationId: conversation?.id ?? null,
    bot: toBotSummary(bot),
    messages: conversation?.messages.map(serializeMessage) ?? [],
  });
}

export async function POST(request: NextRequest) {
  const parsed = sendMessageSchema.safeParse(await request.json().catch(() => null));

  if (!parsed.success) {
    return NextResponse.json({ error: "Ungültige Anfrage." }, { status: 400 });
  }

  const rateLimit = checkRateLimit(getClientKey(request));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Zu viele Anfragen. Bitte versuche es gleich erneut." },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rateLimit.retryAfterMs ?? 0) / 1000)),
        },
      },
    );
  }

  const bot = await getBotByKey(parsed.data.botKey);
  if (!bot) {
    return NextResponse.json({ error: "Bot nicht gefunden." }, { status: 404 });
  }

  const conversation = await prisma.conversation.upsert({
    where: {
      botId_sessionId: {
        botId: bot.id,
        sessionId: parsed.data.sessionId,
      },
    },
    update: {
      updatedAt: new Date(),
    },
    create: {
      botId: bot.id,
      tenantId: bot.tenantId,
      sessionId: parsed.data.sessionId,
      locale: bot.language ?? "de",
    },
  });

  await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: "USER",
      content: parsed.data.message.trim(),
    },
  });

  const metadata = parseJsonValue<Record<string, unknown>>(conversation.metadata ?? undefined, {});
  const activeFlow = (metadata.activeFlow as ActiveFlow | undefined) ?? null;

  if (activeFlow && isFlowCancelled(parsed.data.message)) {
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
          metadata: stringifyJsonValue({
            ...metadata,
            activeFlow: null,
          }),
      },
    });

    const stream = streamReply({
      conversationId: conversation.id,
      assistantTextStream: toTextStream("Der aktuelle Vorgang wurde abgebrochen. Wobei kann ich sonst helfen?"),
      onComplete: (text) =>
        prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "ASSISTANT",
            content: text,
          },
        }),
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  }

  if (activeFlow) {
    const flowResult = await continueFlow({
      bot,
      conversationId: conversation.id,
      flow: activeFlow,
      userMessage: parsed.data.message,
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
          metadata: stringifyJsonValue({
            ...metadata,
            activeFlow: flowResult.flow,
          }),
      },
    });

    const stream = streamReply({
      conversationId: conversation.id,
      assistantTextStream: toTextStream(flowResult.reply),
      onComplete: (text) =>
        prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "ASSISTANT",
            content: text,
          },
        }),
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  }

  const detectedFlow = detectFlowIntent(parsed.data.message, bot);
  if (detectedFlow) {
    const flow = startFlow(detectedFlow, bot);
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
          metadata: stringifyJsonValue({
            ...metadata,
            activeFlow: flow,
          }),
      },
    });

    const stream = streamReply({
      conversationId: conversation.id,
      assistantTextStream: toTextStream(initialFlowPrompt(flow)),
      onComplete: (text) =>
        prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "ASSISTANT",
            content: text,
          },
        }),
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  }

  const context = await buildContext(bot, parsed.data.message);
  const guardrailDecision = evaluateGuardrails({
    bot,
    message: parsed.data.message,
    contextCount: context.length,
    hasActiveFlow: false,
    hasToolIntent: false,
  });

  if (guardrailDecision.type !== "allow") {
    const stream = streamReply({
      conversationId: conversation.id,
      assistantTextStream: toTextStream(guardrailDecision.message),
      onComplete: (text) =>
        prisma.message.create({
          data: {
            conversationId: conversation.id,
            role: "ASSISTANT",
            content: text,
          },
        }),
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  }

  const priorMessages = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: "asc" },
    take: 12,
  });

  const systemPrompt = buildSystemPrompt(bot, context);
  const prompt = [
    ...priorMessages.map((message) => `${message.role.toLowerCase()}: ${message.content}`),
    `user: ${parsed.data.message}`,
  ].join("\n");

  const assistantTextStream = generateAssistantResponse({
    system: systemPrompt,
    prompt,
    fallback:
      context.length > 0
        ? `${context[0].content}\n\nQuelle: ${context[0].sourceLabel}`
        : bot.fallbackMessage,
  });

  const references = context.map((item) => ({
    id: item.id,
    label: item.sourceLabel,
    kind: item.kind,
  }));

  const stream = streamReply({
    conversationId: conversation.id,
    assistantTextStream,
    onComplete: (text) =>
      prisma.message.create({
        data: {
          conversationId: conversation.id,
          role: "ASSISTANT",
          content: text,
          metadata: stringifyJsonValue({
            references,
          }),
        },
      }),
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
