import { Bot } from "@prisma/client";
import { botAllowsTool, botLeadCaptureFields } from "@/lib/chat/bots";
import { executeTool } from "@/lib/chat/tools/registry";

export type FlowField =
  | "name"
  | "email"
  | "phone"
  | "preferredDate"
  | "concern"
  | "company"
  | "message";

export type FlowType = "appointment" | "lead" | "contact";

export type ActiveFlow = {
  type: FlowType;
  currentField: FlowField;
  fields: FlowField[];
  collected: Partial<Record<FlowField, string>>;
};

const appointmentKeywords = /\b(termin|appointment|reservier|sprechstunde|rueckruf|rückruf)\b/i;
const leadKeywords = /\b(probefahrt|angebot|beratung|angebot anfragen|lead|interesse)\b/i;
const contactKeywords = /\b(kontakt|anfrage|support kontaktieren|rueckmeldung|rückmeldung)\b/i;
const cancelKeywords = /\b(abbrechen|stopp|stop|cancel|verwerfen)\b/i;

const fieldQuestions: Record<FlowField, string> = {
  name: "Bitte nennen Sie mir Ihren vollständigen Namen.",
  email: "Welche E-Mail-Adresse soll ich für die Anfrage hinterlegen?",
  phone: "Unter welcher Telefonnummer sind Sie erreichbar?",
  preferredDate: "Welches Wunschdatum oder welcher Zeitraum passt Ihnen?",
  concern: "Worum geht es bei Ihrem Terminwunsch?",
  company: "Von welchem Unternehmen oder welcher Organisation kommen Sie?",
  message: "Beschreiben Sie Ihr Anliegen bitte in ein bis zwei Sätzen.",
};

function normalizeFieldSequence(type: FlowType, bot: Bot): FlowField[] {
  if (type === "appointment") {
    return ["name", "email", "phone", "preferredDate", "concern"];
  }

  const configured = botLeadCaptureFields(bot).filter((field): field is FlowField =>
    ["name", "email", "phone", "company", "message"].includes(field),
  );

  if (configured.length > 0) {
    return configured;
  }

  return type === "lead" ? ["name", "email", "phone", "message"] : ["name", "email", "message"];
}

function nextField(flow: ActiveFlow) {
  return flow.fields.find((field) => !flow.collected[field]) ?? null;
}

function validateField(field: FlowField, value: string) {
  const trimmed = value.trim();

  switch (field) {
    case "email":
      return /\S+@\S+\.\S+/.test(trimmed);
    case "phone":
      return trimmed.replace(/[^\d+]/g, "").length >= 6;
    default:
      return trimmed.length >= 2;
  }
}

function successMessage(type: FlowType) {
  if (type === "appointment") {
    return "Vielen Dank. Ich habe Ihre Terminanfrage gespeichert. Das Team meldet sich zur Bestätigung bei Ihnen.";
  }

  if (type === "lead") {
    return "Vielen Dank. Ich habe Ihre Anfrage als Lead aufgenommen. Das Team meldet sich zeitnah bei Ihnen.";
  }

  return "Vielen Dank. Ich habe Ihre Kontaktanfrage gespeichert und an das zuständige Team weitergegeben.";
}

export function detectFlowIntent(message: string, bot: Bot): FlowType | null {
  if (appointmentKeywords.test(message) && botAllowsTool(bot, "createAppointmentRequest")) {
    return "appointment";
  }

  if (leadKeywords.test(message) && botAllowsTool(bot, "createLead")) {
    return "lead";
  }

  if (contactKeywords.test(message) && botAllowsTool(bot, "saveContactInquiry")) {
    return "contact";
  }

  return null;
}

export function startFlow(type: FlowType, bot: Bot): ActiveFlow {
  const fields = normalizeFieldSequence(type, bot);

  return {
    type,
    fields,
    currentField: fields[0],
    collected: {},
  };
}

export function isFlowCancelled(message: string) {
  return cancelKeywords.test(message);
}

export async function continueFlow(params: {
  bot: Bot;
  conversationId: string;
  flow: ActiveFlow;
  userMessage: string;
}) {
  const { bot, conversationId, flow, userMessage } = params;
  const value = userMessage.trim();

  if (!validateField(flow.currentField, value)) {
    return {
      completed: false,
      flow,
      reply: `Die Angabe für ${flow.currentField} ist noch nicht valide. ${fieldQuestions[flow.currentField]}`,
    };
  }

  const updatedFlow: ActiveFlow = {
    ...flow,
    collected: {
      ...flow.collected,
      [flow.currentField]: value,
    },
  };

  const next = nextField(updatedFlow);

  if (next) {
    updatedFlow.currentField = next;
    return {
      completed: false,
      flow: updatedFlow,
      reply: fieldQuestions[next],
    };
  }

  if (updatedFlow.type === "appointment") {
    await executeTool(
      "createAppointmentRequest",
      {
        name: updatedFlow.collected.name,
        email: updatedFlow.collected.email,
        phone: updatedFlow.collected.phone,
        preferredDate: updatedFlow.collected.preferredDate,
        concern: updatedFlow.collected.concern,
      },
      { bot, conversationId },
    );
  } else if (updatedFlow.type === "lead") {
    await executeTool(
      "createLead",
      {
        name: updatedFlow.collected.name,
        email: updatedFlow.collected.email,
        phone: updatedFlow.collected.phone,
        company: updatedFlow.collected.company,
        message: updatedFlow.collected.message,
      },
      { bot, conversationId },
    );
  } else {
    await executeTool(
      "saveContactInquiry",
      {
        name: updatedFlow.collected.name,
        email: updatedFlow.collected.email,
        phone: updatedFlow.collected.phone,
        message: updatedFlow.collected.message,
      },
      { bot, conversationId },
    );
  }

  return {
    completed: true,
    flow: null,
    reply: successMessage(updatedFlow.type),
  };
}

export function initialFlowPrompt(flow: ActiveFlow) {
  return fieldQuestions[flow.currentField];
}
