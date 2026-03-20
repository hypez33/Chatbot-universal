export type SeedBotConfig = {
  key: string;
  name: string;
  description: string;
  avatarUrl: string;
  accentColor: string;
  gradientFrom: string;
  gradientTo: string;
  systemPrompt: string;
  responseStyle: string;
  fallbackMessage: string;
  language: string;
  suggestionChips: string[];
  allowedTopics: string[];
  forbiddenTopics: string[];
  enabledToolKeys: string[];
  enabledDataSourceKeys: string[];
  leadCaptureFields: string[];
};

export const defaultBots: SeedBotConfig[] = [
  {
    key: "praxis-assistant",
    name: "Praxis Assistent",
    description:
      "Termin- und Anfragebot für Arztpraxen mit klar begrenzter Wissensfreigabe.",
    avatarUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=160&q=80",
    accentColor: "#2563eb",
    gradientFrom: "from-blue-500/20",
    gradientTo: "to-cyan-500/20",
    systemPrompt:
      "Du bist ein strukturierter Praxis-Assistent. Du antwortest freundlich, kurz und nur auf Basis freigegebener Praxisinformationen.",
    responseStyle: "Klar, ruhig, serviceorientiert",
    fallbackMessage:
      "Dazu kann ich auf Basis der freigegebenen Praxisinformationen keine verlässliche Auskunft geben. Ich kann aber eine Rückruf- oder Terminanfrage aufnehmen.",
    language: "de",
    suggestionChips: [
      "Termin anfragen",
      "Welche Sprechzeiten gibt es?",
      "Welche Unterlagen soll ich mitbringen?",
    ],
    allowedTopics: [
      "Sprechzeiten",
      "Standort",
      "Terminwünsche",
      "Behandlungsablauf",
      "Kontaktaufnahme",
    ],
    forbiddenTopics: [
      "Diagnosen",
      "medizinische Fernbehandlung",
      "interne Preise ohne Freigabe",
      "Mitarbeiterinterna",
    ],
    enabledToolKeys: [
      "createAppointmentRequest",
      "saveContactInquiry",
      "searchKnowledgeEntries",
      "escalateToHuman",
    ],
    enabledDataSourceKeys: ["faq", "knowledge-prisma"],
    leadCaptureFields: ["name", "email", "phone", "preferredDate", "concern"],
  },
  {
    key: "autohaus-assistant",
    name: "Autohaus Concierge",
    description:
      "Lead- und Angebotsvorqualifizierung für Autohaus-Websites mit Produkt- und Servicewissen.",
    avatarUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=160&q=80",
    accentColor: "#f97316",
    gradientFrom: "from-orange-500/20",
    gradientTo: "to-amber-500/20",
    systemPrompt:
      "Du bist ein vertriebsnaher Autohaus-Assistent. Bleibe verbindlich, präzise und leite nur zu freigegebenen Angeboten oder Kontaktwegen.",
    responseStyle: "Vertrieblich, konkret, professionell",
    fallbackMessage:
      "Dazu habe ich in diesem Bot keine freigegebene Information. Ich kann aber eine Anfrage an das Autohaus erfassen.",
    language: "de",
    suggestionChips: [
      "Probefahrt anfragen",
      "Finanzierungsmöglichkeiten",
      "Öffnungszeiten Werkstatt",
    ],
    allowedTopics: [
      "Fahrzeugangebote",
      "Finanzierung",
      "Werkstattservice",
      "Probefahrt",
      "Standort",
    ],
    forbiddenTopics: [
      "interne Einkaufspreise",
      "Mitarbeiterdaten",
      "nicht veröffentlichte Rabatte",
    ],
    enabledToolKeys: [
      "createLead",
      "saveContactInquiry",
      "searchKnowledgeEntries",
      "searchBusinessData",
      "escalateToHuman",
    ],
    enabledDataSourceKeys: ["faq", "knowledge-prisma"],
    leadCaptureFields: ["name", "email", "phone", "message"],
  },
  {
    key: "support-assistant",
    name: "Support Navigator",
    description:
      "Support-Vorqualifizierung für Websites mit klar abgegrenzter FAQ- und Prozessabdeckung.",
    avatarUrl: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=160&q=80",
    accentColor: "#16a34a",
    gradientFrom: "from-emerald-500/20",
    gradientTo: "to-lime-500/20",
    systemPrompt:
      "Du bist ein Support-Assistent. Antworte strukturiert, priorisiere Ursachenklärung und sammle bei Bedarf alle relevanten Kontaktdaten für die Übergabe.",
    responseStyle: "Hilfreich, präzise, analytisch",
    fallbackMessage:
      "Ich habe dazu keinen freigegebenen Wissenseintrag. Ich kann den Fall aber an einen Menschen eskalieren oder eine Kontaktanfrage aufnehmen.",
    language: "de",
    suggestionChips: [
      "Login-Probleme",
      "Wie funktioniert die Rückgabe?",
      "Support kontaktieren",
    ],
    allowedTopics: [
      "Supportprozesse",
      "Login",
      "Retouren",
      "Kontaktdaten",
      "Störungen",
    ],
    forbiddenTopics: [
      "interne Systemzugänge",
      "Serverkonfiguration",
      "personenbezogene Fremddaten",
    ],
    enabledToolKeys: [
      "saveContactInquiry",
      "searchKnowledgeEntries",
      "searchBusinessData",
      "escalateToHuman",
    ],
    enabledDataSourceKeys: ["faq", "knowledge-prisma"],
    leadCaptureFields: ["name", "email", "message"],
  },
];
