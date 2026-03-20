import { prisma } from "@/lib/db/prisma";
import { parseJsonValue } from "@/lib/chat/json";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function AdminBotsPage() {
  const bots = await prisma.bot.findMany({
    include: {
      knowledgeLinks: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bot-Konfigurationen</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-2">
        {bots.map((bot) => (
          <div key={bot.id} className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <p className="font-[family:var(--font-display)] text-2xl font-semibold text-white">
                  {bot.name}
                </p>
                <p className="text-sm text-muted-foreground">{bot.description}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge>{bot.key}</Badge>
                  <Badge variant="muted">{bot.language ?? "de"}</Badge>
                  <Badge variant={bot.isActive ? "success" : "warning"}>
                    {bot.isActive ? "aktiv" : "inaktiv"}
                  </Badge>
                </div>
              </div>
              <div
                className="h-14 w-14 rounded-2xl border border-white/10"
                style={{
                  background: `linear-gradient(135deg, ${bot.accentColor ?? "#2563eb"}33, rgba(255,255,255,0.05))`,
                }}
              />
            </div>
            <div className="mt-5 space-y-3 text-sm text-slate-300">
              <p>
                <span className="text-muted-foreground">System Prompt:</span> {bot.systemPrompt}
              </p>
              <p>
                <span className="text-muted-foreground">Fallback:</span> {bot.fallbackMessage}
              </p>
              <p>
                <span className="text-muted-foreground">Tools:</span>{" "}
                {parseJsonValue<string[]>(bot.enabledToolKeys ?? undefined, []).join(", ") || "Keine"}
              </p>
              <p>
                <span className="text-muted-foreground">Datenquellen:</span>{" "}
                {parseJsonValue<string[]>(bot.enabledDataSourceKeys ?? undefined, []).join(", ") || "Keine"}
              </p>
              <p>
                <span className="text-muted-foreground">Knowledge Links:</span> {bot.knowledgeLinks.length}
              </p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
