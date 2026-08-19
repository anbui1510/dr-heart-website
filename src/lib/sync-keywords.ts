import { prisma } from "@/lib/prisma";
import { normalizeKeyword } from "@/lib/keywords";

export async function syncKeywords(keywords: string[]) {
  const unique = [...new Set(keywords.map(normalizeKeyword).filter(Boolean))];
  for (const name of unique) {
    await prisma.keyword.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
  return unique;
}
