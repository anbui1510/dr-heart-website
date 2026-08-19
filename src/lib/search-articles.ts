import type { ArticleCategory } from "@prisma/client";

export interface SearchArticleFilters {
  query: string;
  category?: ArticleCategory;
}

export function buildArticleSearchWhere({
  query,
  category,
}: SearchArticleFilters) {
  const trimmed = query.trim();

  return {
    status: "PUBLISHED" as const,
    ...(category ? { category } : {}),
    ...(trimmed
      ? {
          OR: [
            { title: { contains: trimmed } },
            { keywords: { contains: trimmed } },
            { quickTakeaways: { contains: trimmed } },
          ],
        }
      : {}),
  };
}
