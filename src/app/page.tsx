import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ArticleCard } from "@/components/articles/ArticleCard";
import { TrendingBanner } from "@/components/articles/TrendingBanner";
import { Button } from "@/components/ui/button";
import { Heart, Stethoscope, Users } from "lucide-react";
import { parseQuickTakeaways } from "@/lib/constants";
import { CATEGORY_SECTIONS, categoryHref } from "@/lib/category-nav";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let articles: {
    id: string;
    slug: string;
    title: string;
    category: import("@prisma/client").ArticleCategory;
    readTimeMinutes: number;
    quickTakeaways: string;
    media: { url: string }[];
  }[] = [];
  let trending: {
    slug: string;
    title: string;
    quickTakeaways: string;
    viewCount: number;
  } | null = null;

  try {
    const [list, top] = await Promise.all([
      prisma.article.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        take: 6,
        include: { media: { take: 1 } },
      }),
      prisma.article.findFirst({
        where: { status: "PUBLISHED" },
        orderBy: [{ viewCount: "desc" }, { publishedAt: "desc" }],
        select: {
          slug: true,
          title: true,
          quickTakeaways: true,
          viewCount: true,
        },
      }),
    ]);
    articles = list;
    trending = top;
  } catch {
    articles = [];
    trending = null;
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-gradient-to-br from-[var(--color-primary)]/5 via-[var(--color-teal-soft)] to-white">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:px-6 md:py-24">
            <div className="animate-fade-in-up flex flex-col justify-center">
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-[var(--color-primary)] md:text-4xl">
                Kiến thức tim bẩm sinh từ chuyên gia bạn tin tưởng
              </h1>
              <p className="mt-4 text-lg text-[var(--color-text-muted)]">
                Thông tin y khoa chứng cứ, ngôn ngữ dễ hiểu dành cho phụ huynh.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild variant="default">
                  <Link href="#thu-vien">Khám phá Thư viện</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/tim-kiem">Tìm kiếm bài viết</Link>
                </Button>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="flex h-64 w-64 items-center justify-center rounded-full bg-[var(--color-teal-soft)]">
                <Heart className="h-32 w-32 text-[var(--color-teal)] opacity-80" />
              </div>
            </div>
          </div>
        </section>

        {trending && (
          <TrendingBanner
            slug={trending.slug}
            title={trending.title}
            quickTakeaways={trending.quickTakeaways}
            viewCount={trending.viewCount}
          />
        )}

        <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Link
              href={categoryHref("benh-hoc")}
              className="card-hover pressable group rounded-[var(--radius-lg)] border border-gray-100 bg-white p-8 shadow-[var(--shadow-sm)]"
            >
              <Users className="mb-4 h-10 w-10 text-[var(--color-teal)]" />
              <h2 className="text-xl font-semibold text-[var(--color-primary)] group-hover:text-[var(--color-teal)]">
                Dành cho Phụ huynh
              </h2>
              <p className="mt-2 text-[var(--color-text-muted)]">
                Bệnh học dễ hiểu, hướng dẫn chăm sóc và nhận diện triệu chứng sớm
              </p>
              <span className="mt-4 inline-block text-sm font-medium text-[var(--color-accent)]">
                Vào thư viện →
              </span>
            </Link>
            <Link
              href={categoryHref("chuyen-gia")}
              className="card-hover pressable group rounded-[var(--radius-lg)] border border-[var(--color-pro)]/20 bg-[var(--color-pro)]/5 p-8"
            >
              <Stethoscope className="mb-4 h-10 w-10 text-[var(--color-pro)]" />
              <h2 className="text-xl font-semibold text-[var(--color-pro)]">
                Dành cho Nhân viên Y tế
              </h2>
              <p className="mt-2 text-[var(--color-text-muted)]">
                Phác đồ điều trị, ca lâm sàng và tài liệu y văn cập nhật
              </p>
              <span className="mt-4 inline-block text-sm font-medium text-[var(--color-pro)]">
                Góc chuyên gia →
              </span>
            </Link>
          </div>
        </section>

        <section id="thu-vien" className="bg-white py-12">
          <div className="mx-auto max-w-6xl px-4 md:px-6">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[var(--color-primary)]">
                Bài viết nổi bật
              </h2>
              <Link
                href="/tim-kiem"
                className="text-sm font-medium text-[var(--color-accent)] hover:underline"
              >
                Xem tất cả →
              </Link>
            </div>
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
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
          <h2 className="mb-6 text-2xl font-bold text-[var(--color-primary)]">
            Chuyên mục
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {CATEGORY_SECTIONS.map((item) => (
              <Link
                key={item.slug}
                href={categoryHref(item.slug)}
                className="card-hover pressable rounded-[var(--radius-md)] border border-gray-100 bg-white p-6 text-center shadow-[var(--shadow-sm)]"
              >
                <span className="text-2xl">{item.icon}</span>
                <p className="mt-2 font-medium text-[var(--color-primary)]">
                  {item.shortLabel}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--color-text-muted)]">
                  {item.description}
                </p>
              </Link>
            ))}
          </div>
        </section>

        <section id="ve-bac-si" className="bg-[var(--color-teal-soft)]/50 py-12">
          <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
            <h2 className="text-2xl font-bold text-[var(--color-primary)]">
              Về Bác sĩ
            </h2>
            <p className="mt-4 text-[var(--color-text-muted)]">
              BS.CKII Nguyễn Văn A — hơn 15 năm kinh nghiệm can thiệp tim mạch
              nhi, tốt nghiệp chuyên khoa II tại Bệnh viện Nhi Trung ương.
            </p>
          </div>
        </section>

        <section id="lien-he" className="py-12">
          <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
            <h2 className="text-2xl font-bold text-[var(--color-primary)]">
              Liên hệ
            </h2>
            <p className="mt-4 text-[var(--color-text-muted)]">
              Email: contact@drheart.vn · Hotline: 1900 xxxx
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
