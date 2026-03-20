import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/db/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function AdminToolsPage() {
  const logs = await prisma.toolExecutionLog.findMany({
    include: { bot: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tool-Ausführungslogs</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tool</TableHead>
              <TableHead>Bot</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Input Preview</TableHead>
              <TableHead>Output Preview</TableHead>
              <TableHead>Erstellt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map((log) => (
              <TableRow key={log.id}>
                <TableCell>{log.toolName}</TableCell>
                <TableCell>{log.bot.name}</TableCell>
                <TableCell>{log.status}</TableCell>
                <TableCell className="max-w-[260px] truncate">{log.inputPreview ?? "—"}</TableCell>
                <TableCell className="max-w-[260px] truncate">{log.outputPreview ?? log.errorMessage ?? "—"}</TableCell>
                <TableCell>{formatDateTime(log.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
