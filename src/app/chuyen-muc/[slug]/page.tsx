import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { SearchBar } from "@/components/layout/SearchBar";
import { Button } from "@/components/ui/button";
import { parseQuickTakeaways } from "@/lib/constants";
import { getCategorySection } from "@/lib/category-nav";
import { isParent, isStaff } from "@/lib/permissions";

export const dynamic = "force-dynamic";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const section = getCategorySection(slug);
  if (!section) notFound();
  const session = await auth();

  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED", category: section.category },
    orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
    include: { media: { take: 1 } },
  });

  return (
    <>
      <SiteHeader />
      <main className="page-enter mx-auto max-w-6xl px-4 py-8 md:px-6 md:py-12">
        <nav className="mb-6 text-sm text-[var(--color-text-muted)]">
          <Link href="/" className="hover:text-[var(--color-accent)]">
            Trang chủ
          </Link>
          <span className="mx-2">/</span>
          <span className="text-[var(--color-primary)]">{section.label}</span>
        </nav>

        <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-3xl">{section.icon}</span>
            <h1 className="mt-2 text-3xl font-bold text-[var(--color-primary)]">
              {section.label}
            </h1>
            <p className="mt-2 max-w-2xl text-[var(--color-text-muted)]">
              {section.description}
            </p>
            {slug === "cau-chuyen" && (
              <div className="mt-4">
                <Button asChild>
                  <Link
                    href={
                      session?.user && isParent(session.user.role)
                        ? "/phu-huynh"
                        : session?.user && isStaff(session.user.role)
                          ? "/admin"
                          : "/dang-nhap-phu-huynh?callbackUrl=/phu-huynh"
                    }
                  >
                    {session?.user && isParent(session.user.role)
                      ? "Quản lý câu chuyện của tôi"
                      : "Đăng nhập Google để gửi bài"}
                  </Link>
                </Button>
              </div>
            )}
          </div>
          <SearchBar className="w-full max-w-md" />
        </div>

        {articles.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white p-12 text-center">
            <p className="text-[var(--color-text-muted)]">
              Chưa có bài viết trong chuyên mục này.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block text-sm text-[var(--color-accent)] hover:underline"
            >
              ← Về trang chủ
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
