"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { stringifyJsonValue } from "@/lib/chat/json";
import { prisma } from "@/lib/db/prisma";

const knowledgeSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3),
  slug: z.string().min(3),
  summary: z.string().optional(),
  content: z.string().min(10),
  sourceLabel: z.string().optional(),
  kind: z.enum(["FAQ", "BUSINESS", "POLICY", "GUIDE"]),
  topics: z.string().optional(),
});

export async function createKnowledgeEntry(formData: FormData) {
  const parsed = knowledgeSchema.parse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    summary: formData.get("summary"),
    content: formData.get("content"),
    sourceLabel: formData.get("sourceLabel"),
    kind: formData.get("kind"),
    topics: formData.get("topics"),
  });

  const tenant = await prisma.tenant.findFirst({
    orderBy: { createdAt: "asc" },
  });

  await prisma.knowledgeEntry.create({
    data: {
      tenantId: tenant?.id,
      title: parsed.title,
      slug: parsed.slug,
      summary: parsed.summary,
      content: parsed.content,
      sourceLabel: parsed.sourceLabel,
      kind: parsed.kind,
      topics: stringifyJsonValue(
        parsed.topics
          ? parsed.topics
              .split(",")
              .map((topic) => topic.trim())
              .filter(Boolean)
          : [],
      ),
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/knowledge");
}

export async function updateKnowledgeEntry(formData: FormData) {
  const parsed = knowledgeSchema.parse({
    id: formData.get("id"),
    title: formData.get("title"),
    slug: formData.get("slug"),
    summary: formData.get("summary"),
    content: formData.get("content"),
    sourceLabel: formData.get("sourceLabel"),
    kind: formData.get("kind"),
    topics: formData.get("topics"),
  });

  if (!parsed.id) {
    throw new Error("KnowledgeEntry-ID fehlt.");
  }

  await prisma.knowledgeEntry.update({
    where: { id: parsed.id },
    data: {
      title: parsed.title,
      slug: parsed.slug,
      summary: parsed.summary,
      content: parsed.content,
      sourceLabel: parsed.sourceLabel,
      kind: parsed.kind,
      topics: stringifyJsonValue(
        parsed.topics
          ? parsed.topics
              .split(",")
              .map((topic) => topic.trim())
              .filter(Boolean)
          : [],
      ),
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/knowledge");
  revalidatePath(`/admin/knowledge/${parsed.id}`);
}
