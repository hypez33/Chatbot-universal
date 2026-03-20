import { notFound } from "next/navigation";
import { updateKnowledgeEntry } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseJsonValue } from "@/lib/chat/json";
import { prisma } from "@/lib/db/prisma";

type KnowledgeEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function KnowledgeEditPage({ params }: KnowledgeEditPageProps) {
  const { id } = await params;
  const entry = await prisma.knowledgeEntry.findUnique({
    where: { id },
  });

  if (!entry) {
    notFound();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Knowledge Entry bearbeiten</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={updateKnowledgeEntry} className="space-y-4">
          <input type="hidden" name="id" value={entry.id} />
          <Input name="title" defaultValue={entry.title} required />
          <Input name="slug" defaultValue={entry.slug} required />
          <Input name="sourceLabel" defaultValue={entry.sourceLabel ?? ""} />
          <Input
            name="topics"
            defaultValue={parseJsonValue<string[]>(entry.topics ?? undefined, []).join(", ")}
          />
          <select
            name="kind"
            defaultValue={entry.kind}
            className="flex h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
          >
            <option value="FAQ">FAQ</option>
            <option value="BUSINESS">BUSINESS</option>
            <option value="POLICY">POLICY</option>
            <option value="GUIDE">GUIDE</option>
          </select>
          <Textarea name="summary" defaultValue={entry.summary ?? ""} />
          <Textarea name="content" defaultValue={entry.content} required className="min-h-56" />
          <Button type="submit" className="rounded-full px-6">
            Änderungen speichern
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
