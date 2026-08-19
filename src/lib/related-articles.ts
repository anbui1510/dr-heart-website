import { prisma } from "@/lib/prisma";
import { parseKeywords } from "@/lib/keywords";
import type { ArticleCategory } from "@prisma/client";

export async function findRelatedArticles(
  articleId: string,
  slug: string,
  category: ArticleCategory,
  keywordsJson: string,
  limit = 3
) {
  const keywords = parseKeywords(keywordsJson);
  const published = await prisma.article.findMany({
    where: { status: "PUBLISHED", slug: { not: slug } },
    include: { media: { take: 1 } },
    orderBy: { publishedAt: "desc" },
  });

  const scored = published
    .map((article) => {
      const articleKeywords = parseKeywords(article.keywords);
      const sharedTags = keywords.filter((k) =>
        articleKeywords.some((ak) => ak.toLowerCase() === k.toLowerCase())
      );
      const score =
        sharedTags.length * 10 + (article.category === category ? 5 : 0);
      return { article, score, sharedTags };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const picked = scored.slice(0, limit).map(({ article }) => article);

  if (picked.length >= limit) return picked;

  const fallback = await prisma.article.findMany({
    where: {
      category,
      status: "PUBLISHED",
      slug: { not: slug },
      id: { notIn: picked.map((a) => a.id) },
    },
    take: limit - picked.length,
    include: { media: { take: 1 } },
    orderBy: { publishedAt: "desc" },
  });

  return [...picked, ...fallback];
}
