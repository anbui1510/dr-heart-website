import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseQuickTakeaways } from "@/lib/constants";
import { getCategoryDisplayLabel } from "@/lib/keywords";
import { getCategorySection } from "@/lib/category-nav";
import { buildArticleSearchWhere } from "@/lib/search-articles";
import type { ArticleCategory } from "@prisma/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const categorySlug = searchParams.get("category")?.trim();
  const section = categorySlug ? getCategorySection(categorySlug) : undefined;

  if (q.length < 2) {
    return NextResponse.json([]);
  }

  const articles = await prisma.article.findMany({
    where: buildArticleSearchWhere({
      query: q,
      category: section?.category as ArticleCategory | undefined,
    }),
    orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
    take: 6,
    select: {
      slug: true,
      title: true,
      category: true,
      quickTakeaways: true,
    },
  });

  return NextResponse.json(
    articles.map((article) => ({
      slug: article.slug,
      title: article.title,
      categoryLabel: getCategoryDisplayLabel(article.category),
      excerpt: parseQuickTakeaways(article.quickTakeaways)[0] ?? "",
    }))
  );
}
