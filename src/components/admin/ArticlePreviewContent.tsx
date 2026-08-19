import {
  parseQuickTakeaways,
} from "@/lib/constants";
import { getCategoryDisplayLabel, parseKeywords } from "@/lib/keywords";
import { renderArticleHtml, renderProfessionalHtml } from "@/lib/tiptap-render";
import { CategoryTag } from "@/components/articles/CategoryTag";
import { MedicalMetadata } from "@/components/articles/MedicalMetadata";
import { QuickTakeawayBox } from "@/components/articles/QuickTakeawayBox";
import { RedFlagBox } from "@/components/articles/RedFlagBox";
import { ProfessionalAccordion } from "@/components/articles/ProfessionalAccordion";
import { MedicalDisclaimer } from "@/components/articles/MedicalDisclaimer";
import { ReferencesList } from "@/components/articles/ReferencesList";
import { KeywordTags } from "@/components/articles/KeywordTags";
import type { Article, Media, Reference, User } from "@prisma/client";

type ArticleWithRelations = Article & {
  author: User;
  reviewer: User | null;
  references: Reference[];
  media: Media[];
};

interface ArticlePreviewContentProps {
  article: ArticleWithRelations;
}

export function ArticlePreviewContent({ article }: ArticlePreviewContentProps) {
  const takeaways = parseQuickTakeaways(article.quickTakeaways);
  const keywords = parseKeywords(article.keywords);
  const bodyHtml = renderArticleHtml(article.body);
  const proHtml = renderProfessionalHtml(article.professionalSection);
  const categoryLabel = getCategoryDisplayLabel(article.category);
  const isStory = article.category === "TRUYEN_CAM_HUNG";

  return (
    <div className="animate-fade-in mx-auto max-w-4xl px-4 py-6 md:px-6">
      <div className="mb-4 rounded-[var(--radius-md)] border border-yellow-200 bg-yellow-50 px-4 py-2 text-sm text-yellow-800">
        Chế độ xem trước — bài viết hiển thị như người đọc sẽ thấy
      </div>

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
          reviewerTitle={isStory ? "Câu chuyện phụ huynh" : undefined}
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
    </div>
  );
}
