import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai";
import { env } from "@/lib/env";

const provider = createOpenAI({
  apiKey: env.OPENAI_API_KEY || undefined,
});

function createFallbackStream(text: string) {
  return (async function* fallback() {
    const words = text.split(" ");
    for (const word of words) {
      yield `${word} `;
    }
  })();
}

export function generateAssistantResponse(params: {
  system: string;
  prompt: string;
  fallback: string;
}) {
  if (!env.OPENAI_API_KEY) {
    return createFallbackStream(params.fallback);
  }

  const result = streamText({
    model: provider(env.OPENAI_MODEL),
    system: params.system,
    prompt: params.prompt,
    temperature: 0.2,
  });

  return result.textStream;
}
