import Link from "next/link";
import { ArrowRight, Bot, Database, ShieldCheck, Wrench } from "lucide-react";
import { EmbeddedChat } from "@/components/chat/embedded-chat";
import { FloatingChatWidget } from "@/components/chat/floating-chat-widget";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getActiveBots } from "@/lib/chat/bots";

const capabilities = [
  {
    title: "Bot-Konfiguration",
    description:
      "Markenauftritt, Systemprompt, erlaubte Themen, verbotene Themen und Verhalten pro Bot in der Datenbank definierbar.",
    icon: Bot,
  },
  {
    title: "Datenquellen",
    description:
      "Freigegebene Wissensquellen werden über Adapter-Schichten zusammengesetzt und begrenzen die Antwortfläche des Bots.",
    icon: Database,
  },
  {
    title: "Guardrails",
    description:
      "Antworten außerhalb des Kontextes werden abgefangen, verbotene Themen blockiert und Tool-Rechte pro Bot geprüft.",
    icon: ShieldCheck,
  },
  {
    title: "Tools",
    description:
      "Leads, Kontaktanfragen, Terminanfragen und Eskalationen laufen validiert, serverseitig und mit Logging.",
    icon: Wrench,
  },
];

export default async function HomePage() {
  const bots = await getActiveBots();

  return (
    <main className="min-h-screen">
      <section className="mx-auto flex max-w-7xl flex-col gap-10 px-6 py-12 md:px-10 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.28em] text-sky-100/80">
              Reusable Next.js AI Chat Layer
            </span>
            <div className="space-y-4">
              <h1 className="max-w-3xl font-[family:var(--font-display)] text-4xl font-semibold tracking-tight text-white md:text-6xl">
                Produktionsnaher AI-Chatbot mit modularer Architektur und wiederverwendbarer Widget-UI.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
                Dieses Projekt kombiniert eine strikte Chat-Engine, konfigurierbare Bots,
                Knowledge-Layer, serverseitige Tools, Prisma-Persistenz und eine Floating-Widget-UI,
                die direkt aus `chatbot.tsx` refaktoriert wurde.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-6">
                <Link href="/admin">
                  Admin öffnen
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-white/10 bg-white/5 px-6"
              >
                <Link href="https://nextjs.org/docs" target="_blank">
                  Next.js App Router
                </Link>
              </Button>
            </div>
          </div>

          <Card className="border-white/12 bg-white/[0.045]">
            <CardHeader>
              <CardTitle>Embedded Chat Preview</CardTitle>
              <CardDescription>
                Dieselbe Chat-Engine wie im Floating Widget, aber direkt eingebettet für Landingpages,
                Support-Center oder Dashboard-Kontexte.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EmbeddedChat initialBots={bots} initialBotKey={bots[0]?.key} />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {capabilities.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.title}>
                <CardHeader className="space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                    <Icon className="h-5 w-5 text-sky-200" />
                  </div>
                  <div className="space-y-2">
                    <CardTitle>{item.title}</CardTitle>
                    <CardDescription>{item.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </section>

      <FloatingChatWidget initialBots={bots} initialBotKey={bots[0]?.key} />
    </main>
  );
}
