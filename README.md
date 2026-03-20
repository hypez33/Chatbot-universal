# Universal AI Chat for Next.js

Produktionsnaher, modularer AI-Chatbot für Next.js mit App Router, Prisma, SQLite, Tailwind CSS, Framer Motion, Zod und einer wiederverwendbaren Floating-Widget-UI auf Basis von `chatbot.tsx`.

## Überblick

Das Projekt trennt bewusst zwischen:

- `components/chat/*`: wiederverwendbare öffentliche UI-Komponenten wie `FloatingChatWidget`, `EmbeddedChat` und `ChatProvider`
- `lib/chat/*`: Chat-Engine, Guardrails, Flows, Datenquellen, Tools und Prompt-Bausteine
- `app/api/chat/*`: öffentliche Chat-API für Bot-Liste, Konversations-Resume und Streaming-Antworten
- `config/bots/*`: Seed- und Standardkonfigurationen für Bots
- `lib/db/*` und `prisma/*`: Persistenzschicht, Datenmodell und Seed-Daten
- `app/admin/*`: interne Admin-Strecke für Bots, Knowledge Entries, Leads, Terminanfragen, Konversationen und Tool-Logs

## Setup

1. Abhängigkeiten installieren:

```bash
npm install
```

2. ENV-Datei anlegen:

```bash
cp .env.example .env
```

Wenn der Projektpfad Leerzeichen enthält, setze `DATABASE_URL` besser explizit auf eine absolute SQLite-Datei wie `file:/absolute/path/to/project/prisma/dev.db`.

3. Datenbank initialisieren:

```bash
npm run prisma:generate
npm run prisma:push
npm run db:seed
```

4. Entwicklungsserver starten:

```bash
npm run dev
```

Die öffentliche Demo liegt unter `http://localhost:3000`, die Admin-Strecke unter `http://localhost:3000/admin`.

## ENV

- `DATABASE_URL`: Prisma-Datenbankverbindung, standardmäßig SQLite
- `OPENAI_API_KEY`: optional; wenn leer, nutzt der Bot einen kontrollierten Fallback ohne externes Modell
- `OPENAI_MODEL`: Modellname für die LLM-Antwortgenerierung
- `ADMIN_USERNAME` / `ADMIN_PASSWORD`: Basic-Auth für `/admin`
- `ENABLE_BASIC_ADMIN_AUTH`: `true` oder `false`
- `PUBLIC_APP_URL`: öffentliche Basis-URL
- `RATE_LIMIT_WINDOW_MS`: Fenster für einfaches In-Memory-Rate-Limit
- `RATE_LIMIT_MAX_REQUESTS`: maximale Requests pro Fenster

## Prisma und Seed

- Schema: [prisma/schema.prisma](/home/silas/universal%20ai%20chat/prisma/schema.prisma)
- Seed: [prisma/seed.ts](/home/silas/universal%20ai%20chat/prisma/seed.ts)

Enthalten sind:

- 3 Beispiel-Bots
- mehrere freigegebene Knowledge Entries
- Beispiel-Lead
- Beispiel-Terminanfrage
- Beispiel-Konversation

## Bot-Konfiguration

Bot-Defaults liegen in [config/bots/default-bots.ts](/home/silas/universal%20ai%20chat/config/bots/default-bots.ts) und werden in die Datenbank geseedet.

Wichtige Felder pro Bot:

- `key`, `name`, `description`
- Branding: `avatarUrl`, `accentColor`, `gradientFrom`, `gradientTo`
- Verhalten: `systemPrompt`, `responseStyle`, `fallbackMessage`
- Guardrails: `allowedTopics`, `forbiddenTopics`
- Aktivierung: `enabledToolKeys`, `enabledDataSourceKeys`
- Intake: `leadCaptureFields`, `suggestionChips`, `language`

## Neue Tools hinzufügen

1. Neue Tool-Datei in `lib/chat/tools/` anlegen.
2. Zod-Schema und `execute()` definieren.
3. Tool in [lib/chat/tools/registry.ts](/home/silas/universal%20ai%20chat/lib/chat/tools/registry.ts) registrieren.
4. Tool-Key dem gewünschten Bot in der Datenbank oder im Seed hinzufügen.

## Neue Datenquellen hinzufügen

1. Adapter nach dem Interface in [lib/chat/data-sources/base.ts](/home/silas/universal%20ai%20chat/lib/chat/data-sources/base.ts) implementieren.
2. Adapter in [lib/chat/data-sources/context-builder.ts](/home/silas/universal%20ai%20chat/lib/chat/data-sources/context-builder.ts) registrieren.
3. Datenquellen-Key im Bot freischalten.

## Guardrails anpassen

Zentrale Policy: [lib/chat/policies/guardrails.ts](/home/silas/universal%20ai%20chat/lib/chat/policies/guardrails.ts)

Hier werden unter anderem umgesetzt:

- verbotene Themen blockieren
- Antworten ohne freigegebenen Kontext kontrolliert ablehnen
- Flow-/Tool-Ausnahmen gezielt erlauben

Zusätzlich erzwingt [lib/chat/prompts/system-prompt.ts](/home/silas/universal%20ai%20chat/lib/chat/prompts/system-prompt.ts), dass das Modell nur auf Basis der bereitgestellten Quellen antwortet.

## Einbindung in Seiten

Floating Widget:

```tsx
import { FloatingChatWidget } from "@/chatbot";

export default function Page() {
  return <FloatingChatWidget />;
}
```

Embedded Chat:

```tsx
import { EmbeddedChat } from "@/chatbot";

export default function Page() {
  return <EmbeddedChat initialBotKey="support-assistant" />;
}
```

## Wichtige Architekturpunkte

- `chatbot.tsx` bleibt als öffentlicher Einstieg erhalten und exportiert die refaktorierten Komponenten
- echte Session-Persistenz läuft über `localStorage` plus `Conversation` in der Datenbank
- Termin-, Lead- und Kontakt-Flows laufen deterministisch serverseitig
- Tool-Ausführung ist pro Bot freischaltbar, validiert und geloggt
- Antworten können bei vorhandener `OPENAI_API_KEY` modellgestützt sein, ansonsten läuft ein sicherer Fallback
- Admin-Schutz ist absichtlich einfach gehalten und für echte Produktion austauschbar
