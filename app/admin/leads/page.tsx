import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { prisma } from "@/lib/db/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function AdminLeadsPage() {
  const leads = await prisma.lead.findMany({
    include: { bot: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Leads und Kontaktanfragen</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Bot</TableHead>
              <TableHead>Kontakt</TableHead>
              <TableHead>Nachricht</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Erstellt</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell>{lead.name}</TableCell>
                <TableCell>{lead.bot.name}</TableCell>
                <TableCell>
                  <div className="text-sm text-slate-300">
                    <p>{lead.email ?? "keine E-Mail"}</p>
                    <p>{lead.phone ?? "keine Nummer"}</p>
                  </div>
                </TableCell>
                <TableCell>{lead.message ?? "—"}</TableCell>
                <TableCell>{lead.status}</TableCell>
                <TableCell>{formatDateTime(lead.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
