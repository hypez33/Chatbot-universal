import { prisma } from "@/lib/db/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [botCount, knowledgeCount, leadCount, appointmentCount, conversationCount, recentLogs] =
    await Promise.all([
      prisma.bot.count(),
      prisma.knowledgeEntry.count(),
      prisma.lead.count(),
      prisma.appointmentRequest.count(),
      prisma.conversation.count(),
      prisma.toolExecutionLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { bot: true },
      }),
    ]);

  const stats = [
    { label: "Bots", value: botCount },
    { label: "Knowledge", value: knowledgeCount },
    { label: "Leads", value: leadCount },
    { label: "Appointments", value: appointmentCount },
    { label: "Conversations", value: conversationCount },
  ];

  return (
    <>
      <div>
        <p className="text-xs uppercase tracking-[0.24em] text-sky-100/70">Dashboard</p>
        <h1 className="mt-2 font-[family:var(--font-display)] text-4xl font-semibold text-white">
          Überblick über Bots, Wissensquellen und Vorgänge
        </h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-semibold text-white">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Neueste Tool-Ausführungen</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentLogs.map((log) => (
            <div key={log.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-white">
                    {log.toolName} · {log.bot.name}
                  </p>
                  <p className="text-sm text-muted-foreground">{log.status}</p>
                </div>
                <p className="text-xs text-muted-foreground">{formatDateTime(log.createdAt)}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
