import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/db/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function AdminConversationsPage() {
  const conversations = await prisma.conversation.findMany({
    include: {
      bot: true,
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Konversationen</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bot</TableHead>
              <TableHead>Session</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Letzte Nachricht</TableHead>
              <TableHead>Aktualisiert</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {conversations.map((conversation) => (
              <TableRow key={conversation.id}>
                <TableCell>{conversation.bot.name}</TableCell>
                <TableCell className="font-mono text-xs text-slate-300">{conversation.sessionId}</TableCell>
                <TableCell>{conversation.status}</TableCell>
                <TableCell>{conversation.messages[0]?.content ?? "—"}</TableCell>
                <TableCell>{formatDateTime(conversation.updatedAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
