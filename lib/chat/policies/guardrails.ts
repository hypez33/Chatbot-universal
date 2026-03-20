import { Bot } from "@prisma/client";
import { botAllowedTopics, botForbiddenTopics } from "@/lib/chat/bots";

export type GuardrailDecision =
  | { type: "allow" }
  | { type: "block"; message: string }
  | { type: "fallback"; message: string };

const greetingPattern =
  /\b(hallo|hi|guten tag|servus|moin|hey|hello|greetings|danke|thanks)\b/i;

export function evaluateGuardrails(params: {
  bot: Bot;
  message: string;
  contextCount: number;
  hasActiveFlow: boolean;
  hasToolIntent: boolean;
}) {
  const { bot, message, contextCount, hasActiveFlow, hasToolIntent } = params;
  const content = message.toLowerCase();

  for (const forbiddenTopic of botForbiddenTopics(bot)) {
    if (content.includes(forbiddenTopic.toLowerCase())) {
      return {
        type: "block",
        message:
          "Dieses Thema ist für diesen Assistenten nicht freigegeben. Ich kann dazu keine Auskunft geben.",
      } satisfies GuardrailDecision;
    }
  }

  if (hasActiveFlow || hasToolIntent || greetingPattern.test(message)) {
    return { type: "allow" } satisfies GuardrailDecision;
  }

  if (contextCount > 0) {
    return { type: "allow" } satisfies GuardrailDecision;
  }

  const allowedTopics = botAllowedTopics(bot);
  if (allowedTopics.length === 0) {
    return { type: "fallback", message: bot.fallbackMessage } satisfies GuardrailDecision;
  }

  const topicMatch = allowedTopics.some((topic) => content.includes(topic.toLowerCase()));
  if (!topicMatch) {
    return { type: "fallback", message: bot.fallbackMessage } satisfies GuardrailDecision;
  }

  return { type: "allow" } satisfies GuardrailDecision;
}
