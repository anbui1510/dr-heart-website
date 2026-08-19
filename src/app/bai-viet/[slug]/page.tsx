import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  CATEGORY_LABELS,
  parseQuickTakeaways,
} from "@/lib/constants";
import { getCategoryDisplayLabel, parseKeywords } from "@/lib/keywords";
import { findRelatedArticles } from "@/lib/related-articles";
import { renderArticleHtml, renderProfessionalHtml } from "@/lib/tiptap-render";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Breadcrumb } from "@/components/articles/Breadcrumb";
import { CategoryTag } from "@/components/articles/CategoryTag";
import { MedicalMetadata } from "@/components/articles/MedicalMetadata";
import { QuickTakeawayBox } from "@/components/articles/QuickTakeawayBox";
import { RedFlagBox } from "@/components/articles/RedFlagBox";
import { ProfessionalAccordion } from "@/components/articles/ProfessionalAccordion";
import { MedicalDisclaimer } from "@/components/articles/MedicalDisclaimer";
import { ReferencesList } from "@/components/articles/ReferencesList";
import { RelatedArticles } from "@/components/articles/RelatedArticles";
import { KeywordTags } from "@/components/articles/KeywordTags";

export const dynamic = "force-dynamic";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

export default async function ArticlePage({
  params,
  searchParams,
}: ArticlePageProps) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const session = await auth();

  const article = await prisma.article.findUnique({
    where: { slug },
    include: {
      author: true,
      reviewer: true,
      references: true,
      media: true,
    },
  });

  if (!article) notFound();

  const isPreview = preview === "true";
  if (article.status !== "PUBLISHED" && !isPreview) notFound();
  if (isPreview && !session?.user?.id) notFound();

  if (article.status === "PUBLISHED" && !isPreview) {
    await prisma.article.update({
      where: { id: article.id },
      data: { viewCount: { increment: 1 } },
    });
  }

  const takeaways = parseQuickTakeaways(article.quickTakeaways);
  const keywords = parseKeywords(article.keywords);
  const bodyHtml = renderArticleHtml(article.body);
  const proHtml = renderProfessionalHtml(article.professionalSection);

  const related = await findRelatedArticles(
    article.id,
    slug,
    article.category,
    article.keywords
  );

  const categoryLabel = getCategoryDisplayLabel(article.category);
  const isStory = article.category === "TRUYEN_CAM_HUNG";

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-12">
        {isPreview && (
          <div className="mb-4 rounded-[var(--radius-md)] bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
            Chế độ xem trước — bài viết chưa công khai
          </div>
        )}

        <Breadcrumb
          items={[
            { label: "Trang chủ", href: "/" },
            {
              label: CATEGORY_LABELS[article.category],
              href: isStory ? "/chuyen-muc/cau-chuyen" : "/#thu-vien",
            },
            { label: article.title },
          ]}
        />

        <CategoryTag
          category={article.category}
          label={categoryLabel}
          className="mb-4"
        />

        <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--color-primary)] md:text-4xl">
          {article.title}
        </h1>

        <div className="mt-6">
          <MedicalMetadata
            reviewerName={
              isStory
                ? (article.author.name ?? "Phụ huynh")
                : (article.reviewer?.name ?? article.author.name ?? "Bác sĩ")
            }
            reviewerTitle={
              isStory ? "Câu chuyện phụ huynh" : undefined
            }
            headline={isStory ? "Chia sẻ bởi" : undefined}
            reviewerImage={
              isStory
                ? article.author.image
                : (article.reviewer?.image ?? article.author.image)
            }
            lastReviewedAt={article.lastReviewedAt}
            guidelineVersion={isStory ? null : article.guidelineVersion}
            readTimeMinutes={article.readTimeMinutes}
          />
        </div>

        {!isStory && takeaways.length > 0 && (
          <div className="mt-8">
            <QuickTakeawayBox items={takeaways} />
          </div>
        )}

        {keywords.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
              Từ khóa
            </p>
            <KeywordTags keywords={keywords} />
          </div>
        )}

        <article
          className="prose-article mx-auto mt-8 max-w-[720px] text-base leading-relaxed"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />

        {article.media.length > 0 && (
          <div className="mx-auto mt-8 max-w-[720px] space-y-6">
            {article.media.map((m) => (
              <figure key={m.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.url}
                  alt={m.alt ?? ""}
                  className="w-full rounded-[var(--radius-md)]"
                />
                {m.caption && (
                  <figcaption className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
                    {m.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {!isStory && (
          <div className="mx-auto mt-8 max-w-[720px]">
            <RedFlagBox>
              <strong>Cần cấp cứu ngay nếu:</strong> Trẻ tím tái đột ngột, ngất
              xỉu, thở rất nhanh kèm bú kém hoặc không bú được — hãy đưa trẻ đến
              cơ sở y tế gần nhất.
            </RedFlagBox>
          </div>
        )}

        {!isStory && (
          <div className="mx-auto max-w-[720px]">
            <ProfessionalAccordion html={proHtml} />
          </div>
        )}

        <div className="mx-auto mt-8 max-w-[720px]">
          <MedicalDisclaimer />
        </div>

        {!isStory && (
          <div className="mx-auto max-w-[720px]">
            <ReferencesList references={article.references} />
          </div>
        )}

        <div className="mx-auto max-w-[720px]">
          <RelatedArticles
            articles={related.map((a) => ({
              slug: a.slug,
              title: a.title,
              category: a.category,
              readTimeMinutes: a.readTimeMinutes,
            }))}
          />
        </div>

        <div className="mx-auto mt-8 max-w-[720px]">
          <Link
            href="/"
            className="text-sm text-[var(--color-accent)] hover:underline"
          >
            ← Về trang chủ
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
