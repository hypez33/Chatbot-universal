import Link from "next/link";
import { createKnowledgeEntry } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { prisma } from "@/lib/db/prisma";
import { formatDateTime } from "@/lib/utils";

export default async function AdminKnowledgePage() {
  const entries = await prisma.knowledgeEntry.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      botLinks: {
        include: {
          bot: true,
        },
      },
    },
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Card>
        <CardHeader>
          <CardTitle>Knowledge Entry anlegen</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createKnowledgeEntry} className="space-y-4">
            <Input name="title" placeholder="Titel" required />
            <Input name="slug" placeholder="slug-fuer-eintrag" required />
            <Input name="sourceLabel" placeholder="Quellenlabel" />
            <Input name="topics" placeholder="Themen, kommasepariert" />
            <select
              name="kind"
              defaultValue="FAQ"
              className="flex h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
            >
              <option value="FAQ">FAQ</option>
              <option value="BUSINESS">BUSINESS</option>
              <option value="POLICY">POLICY</option>
              <option value="GUIDE">GUIDE</option>
            </select>
            <Textarea name="summary" placeholder="Kurzbeschreibung" />
            <Textarea name="content" placeholder="Inhalt" required className="min-h-40" />
            <Button type="submit" className="rounded-full px-6">
              Eintrag speichern
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vorhandene Wissenseinträge</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Titel</TableHead>
                <TableHead>Typ</TableHead>
                <TableHead>Bots</TableHead>
                <TableHead>Aktualisiert</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium text-white">{entry.title}</p>
                      <p className="text-xs text-muted-foreground">{entry.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>{entry.kind}</TableCell>
                  <TableCell>{entry.botLinks.map((link) => link.bot.name).join(", ") || "Nicht verknüpft"}</TableCell>
                  <TableCell>{formatDateTime(entry.updatedAt)}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild variant="outline" size="sm" className="rounded-full">
                      <Link href={`/admin/knowledge/${entry.id}`}>Bearbeiten</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
