import type { ArticleCategory } from "@prisma/client";
import { ArticleCard } from "./ArticleCard";

interface RelatedArticlesProps {
  articles: {
    slug: string;
    title: string;
    category: ArticleCategory;
    readTimeMinutes: number;
  }[];
}

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  if (articles.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="mb-6 text-xl font-semibold text-[var(--color-primary)]">
        Bài viết liên quan
      </h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.slug} {...article} />
        ))}
      </div>
    </section>
  );
}
