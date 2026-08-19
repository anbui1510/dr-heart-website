import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { SearchBar } from "@/components/layout/SearchBar";
import { parseQuickTakeaways } from "@/lib/constants";
import {
  CATEGORY_SECTIONS,
  getCategorySection,
} from "@/lib/category-nav";
import { buildArticleSearchWhere } from "@/lib/search-articles";
import type { ArticleCategory } from "@prisma/client";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q = "", category: categorySlug } = await searchParams;
  const query = q.trim();
  const section = categorySlug ? getCategorySection(categorySlug) : undefined;
  const categoryFilter = section?.category as ArticleCategory | undefined;

  const articles = await prisma.article.findMany({
    where: buildArticleSearchWhere({
      query,
      category: categoryFilter,
    }),
    orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
    include: { media: { take: 1 } },
  });

  return (
    <>
      <SiteHeader />
      <main className="page-enter mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
        <h1 className="text-3xl font-bold text-[var(--color-primary)]">
          {query ? `Kết quả cho “${query}”` : "Tìm kiếm bài viết"}
        </h1>
        <p className="mt-2 text-[var(--color-text-muted)]">
          Tìm theo tiêu đề, từ khóa hoặc nội dung tóm tắt
        </p>

        <div className="mt-6 max-w-xl">
          <SearchBar defaultValue={query} category={categorySlug} />
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <Link
            href="/tim-kiem"
            className={`pressable rounded-full px-3 py-1.5 text-sm transition-colors ${
              !categorySlug
                ? "bg-[var(--color-teal-soft)] font-medium text-[var(--color-primary)]"
                : "border border-gray-200 text-[var(--color-text-muted)] hover:border-[var(--color-teal)]"
            }`}
          >
            Tất cả
          </Link>
          {CATEGORY_SECTIONS.map((item) => (
            <Link
              key={item.slug}
              href={`/tim-kiem?${new URLSearchParams({
                ...(query ? { q: query } : {}),
                category: item.slug,
              }).toString()}`}
              className={`pressable rounded-full px-3 py-1.5 text-sm transition-colors ${
                categorySlug === item.slug
                  ? "bg-[var(--color-teal-soft)] font-medium text-[var(--color-primary)]"
                  : "border border-gray-200 text-[var(--color-text-muted)] hover:border-[var(--color-teal)]"
              }`}
            >
              {item.shortLabel}
            </Link>
          ))}
        </div>

        <p className="mt-6 text-sm text-[var(--color-text-muted)]">
          {articles.length} bài viết
          {section ? ` · ${section.label}` : ""}
        </p>

        {articles.length > 0 ? (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <ArticleCard
                key={article.id}
                slug={article.slug}
                title={article.title}
                category={article.category}
                readTimeMinutes={article.readTimeMinutes}
                excerpt={parseQuickTakeaways(article.quickTakeaways)[0]}
                coverImage={article.media[0]?.url}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-[var(--radius-md)] border border-gray-100 bg-white p-12 text-center">
            <p className="text-[var(--color-text-muted)]">
              {query
                ? "Không tìm thấy bài viết phù hợp. Thử từ khóa khác như VSD, thông liên thất..."
                : "Nhập từ khóa để bắt đầu tìm kiếm."}
            </p>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
