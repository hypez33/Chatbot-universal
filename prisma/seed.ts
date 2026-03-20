import { KnowledgeEntryKind } from "@prisma/client";
import { defaultBots } from "@/config/bots/default-bots";
import { stringifyJsonValue } from "@/lib/chat/json";
import { prisma } from "@/lib/db/prisma";

async function main() {
  const tenant = await prisma.tenant.upsert({
    where: { slug: "demo-workspace" },
    update: { name: "Demo Workspace" },
    create: {
      slug: "demo-workspace",
      name: "Demo Workspace",
    },
  });

  const bots = await Promise.all(
    defaultBots.map((bot) =>
      prisma.bot.upsert({
        where: { key: bot.key },
        update: {
          ...bot,
          suggestionChips: stringifyJsonValue(bot.suggestionChips),
          allowedTopics: stringifyJsonValue(bot.allowedTopics),
          forbiddenTopics: stringifyJsonValue(bot.forbiddenTopics),
          enabledToolKeys: stringifyJsonValue(bot.enabledToolKeys),
          enabledDataSourceKeys: stringifyJsonValue(bot.enabledDataSourceKeys),
          leadCaptureFields: stringifyJsonValue(bot.leadCaptureFields),
          tenantId: tenant.id,
        },
        create: {
          ...bot,
          suggestionChips: stringifyJsonValue(bot.suggestionChips),
          allowedTopics: stringifyJsonValue(bot.allowedTopics),
          forbiddenTopics: stringifyJsonValue(bot.forbiddenTopics),
          enabledToolKeys: stringifyJsonValue(bot.enabledToolKeys),
          enabledDataSourceKeys: stringifyJsonValue(bot.enabledDataSourceKeys),
          leadCaptureFields: stringifyJsonValue(bot.leadCaptureFields),
          tenantId: tenant.id,
        },
      }),
    ),
  );

  const knowledgeEntries = await Promise.all([
    prisma.knowledgeEntry.upsert({
      where: { slug: "praxis-sprechzeiten" },
      update: {},
      create: {
        tenantId: tenant.id,
        slug: "praxis-sprechzeiten",
        title: "Sprechzeiten der Praxis",
        kind: KnowledgeEntryKind.FAQ,
        summary: "Reguläre Sprechzeiten und Akutsprechstunde.",
        content:
          "Die Praxis ist Montag bis Donnerstag von 08:00 bis 18:00 Uhr geöffnet, Freitag von 08:00 bis 14:00 Uhr. Die Akutsprechstunde findet werktags von 08:00 bis 09:00 Uhr statt.",
        topics: stringifyJsonValue(["Sprechzeiten", "Praxis", "Termin"]),
        sourceLabel: "Praxis FAQ",
      },
    }),
    prisma.knowledgeEntry.upsert({
      where: { slug: "praxis-unterlagen" },
      update: {},
      create: {
        tenantId: tenant.id,
        slug: "praxis-unterlagen",
        title: "Unterlagen für Ersttermine",
        kind: KnowledgeEntryKind.GUIDE,
        summary: "Welche Dokumente Patienten zum ersten Termin mitbringen sollen.",
        content:
          "Für einen Ersttermin sollen Versichertenkarte, vorhandene Arztbriefe, eine aktuelle Medikamentenliste und falls vorhanden Vorbefunde mitgebracht werden.",
        topics: stringifyJsonValue(["Unterlagen", "Ersttermin"]),
        sourceLabel: "Praxis Leitfaden",
      },
    }),
    prisma.knowledgeEntry.upsert({
      where: { slug: "autohaus-probefahrt" },
      update: {},
      create: {
        tenantId: tenant.id,
        slug: "autohaus-probefahrt",
        title: "Probefahrt anfragen",
        kind: KnowledgeEntryKind.FAQ,
        summary: "Rahmenbedingungen für Probefahrten.",
        content:
          "Probefahrten können während der Öffnungszeiten des Autohauses angefragt werden. Erforderlich sind Name, E-Mail, Telefonnummer und das gewünschte Fahrzeugmodell.",
        topics: stringifyJsonValue(["Probefahrt", "Autohaus"]),
        sourceLabel: "Vertrieb FAQ",
      },
    }),
    prisma.knowledgeEntry.upsert({
      where: { slug: "autohaus-servicezeiten" },
      update: {},
      create: {
        tenantId: tenant.id,
        slug: "autohaus-servicezeiten",
        title: "Werkstatt- und Servicezeiten",
        kind: KnowledgeEntryKind.BUSINESS,
        summary: "Öffnungszeiten für Werkstatt und Verkauf.",
        content:
          "Die Werkstatt ist Montag bis Freitag von 07:30 bis 17:30 Uhr geöffnet. Der Verkauf ist Montag bis Freitag von 09:00 bis 18:30 Uhr und Samstag von 10:00 bis 14:00 Uhr erreichbar.",
        topics: stringifyJsonValue(["Werkstatt", "Öffnungszeiten", "Service"]),
        sourceLabel: "Autohaus Stammdaten",
      },
    }),
    prisma.knowledgeEntry.upsert({
      where: { slug: "support-retoure" },
      update: {},
      create: {
        tenantId: tenant.id,
        slug: "support-retoure",
        title: "Retourenprozess",
        kind: KnowledgeEntryKind.FAQ,
        summary: "Ablauf für Rücksendungen im Support-Bot.",
        content:
          "Rücksendungen können innerhalb von 14 Tagen nach Zustellung angemeldet werden. Für die Bearbeitung werden Bestellnummer, Grund der Rückgabe und Kontaktdaten benötigt.",
        topics: stringifyJsonValue(["Retoure", "Rückgabe", "Support"]),
        sourceLabel: "Support FAQ",
      },
    }),
    prisma.knowledgeEntry.upsert({
      where: { slug: "support-login" },
      update: {},
      create: {
        tenantId: tenant.id,
        slug: "support-login",
        title: "Login-Hilfe",
        kind: KnowledgeEntryKind.GUIDE,
        summary: "Erste Schritte bei Login-Problemen.",
        content:
          "Bei Login-Problemen soll zuerst das Passwort zurückgesetzt werden. Falls weiterhin kein Zugriff möglich ist, benötigt der Support die betroffene E-Mail-Adresse und eine Kurzbeschreibung des Problems.",
        topics: stringifyJsonValue(["Login", "Passwort", "Support"]),
        sourceLabel: "Support Guide",
      },
    }),
  ]);

  const linkMap: Record<string, string[]> = {
    "praxis-assistant": ["praxis-sprechzeiten", "praxis-unterlagen"],
    "autohaus-assistant": ["autohaus-probefahrt", "autohaus-servicezeiten"],
    "support-assistant": ["support-retoure", "support-login"],
  };

  for (const bot of bots) {
    const slugs = linkMap[bot.key] ?? [];
    for (const slug of slugs) {
      const entry = knowledgeEntries.find((item) => item.slug === slug);
      if (!entry) continue;
      await prisma.botKnowledgeEntry.upsert({
        where: {
          botId_knowledgeEntryId: {
            botId: bot.id,
            knowledgeEntryId: entry.id,
          },
        },
        update: {},
        create: {
          botId: bot.id,
          knowledgeEntryId: entry.id,
        },
      });
    }
  }

  const practiceBot = bots.find((bot) => bot.key === "praxis-assistant");
  const autoBot = bots.find((bot) => bot.key === "autohaus-assistant");

  if (practiceBot) {
    const conversation = await prisma.conversation.upsert({
      where: {
        botId_sessionId: {
          botId: practiceBot.id,
          sessionId: "seed-session-practice",
        },
      },
      update: {},
      create: {
        botId: practiceBot.id,
        tenantId: tenant.id,
        sessionId: "seed-session-practice",
      },
    });

    await prisma.message.deleteMany({
      where: {
        conversationId: conversation.id,
      },
    });

    await prisma.message.createMany({
      data: [
        {
          conversationId: conversation.id,
          role: "USER",
          content: "Ich möchte einen Termin für nächste Woche anfragen.",
        },
        {
          conversationId: conversation.id,
          role: "ASSISTANT",
          content: "Gerne. Nennen Sie mir bitte Ihren vollständigen Namen.",
        },
      ],
    });

    await prisma.appointmentRequest.deleteMany({
      where: {
        botId: practiceBot.id,
        name: "Anna Keller",
        preferredDateText: "Nächsten Dienstag am Vormittag",
      },
    });

    await prisma.appointmentRequest.create({
      data: {
        tenantId: tenant.id,
        botId: practiceBot.id,
        conversationId: conversation.id,
        name: "Anna Keller",
        email: "anna.keller@example.com",
        phone: "+49 171 5550101",
        preferredDateText: "Nächsten Dienstag am Vormittag",
        concern: "Kontrolltermin nach Befund",
        notes: "Bevorzugt telefonisch bestätigt werden.",
      },
    });
  }

  if (autoBot) {
    await prisma.lead.deleteMany({
      where: {
        botId: autoBot.id,
        email: "lukas.berger@example.com",
        source: "website-chat",
      },
    });

    await prisma.lead.create({
      data: {
        tenantId: tenant.id,
        botId: autoBot.id,
        status: "QUALIFIED",
        name: "Lukas Berger",
        email: "lukas.berger@example.com",
        phone: "+49 160 4442211",
        company: "Berger Logistik GmbH",
        message: "Interesse an einer Probefahrt mit dem neuen SUV-Modell.",
        source: "website-chat",
      },
    });
  }
}

main()
  .catch(async (error) => {
    console.error(error);
    process.exitCode = 1;
    await prisma.$disconnect();
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
