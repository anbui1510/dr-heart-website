import { Clock } from "lucide-react";

interface MedicalMetadataProps {
  reviewerName?: string;
  reviewerTitle?: string;
  reviewerImage?: string | null;
  lastReviewedAt?: Date | null;
  guidelineVersion?: string | null;
  readTimeMinutes: number;
  headline?: string;
}

export function MedicalMetadata({
  lastReviewedAt,
  guidelineVersion,
  readTimeMinutes,
}: MedicalMetadataProps) {
  const dateStr = lastReviewedAt
    ? new Intl.DateTimeFormat("vi-VN", {
        month: "2-digit",
        year: "numeric",
      }).format(lastReviewedAt)
    : null;

  return (
    <div className="flex flex-wrap items-center gap-4 rounded-[var(--radius-md)] border border-gray-100 bg-white p-4 text-sm text-[var(--color-text-muted)] shadow-[var(--shadow-sm)]">
      {dateStr && (
        <span>
          Cập nhật: {dateStr}
          {guidelineVersion ? ` (${guidelineVersion})` : ""}
        </span>
      )}
      <span className="flex items-center gap-1">
        <Clock className="h-3.5 w-3.5" />
        {readTimeMinutes} phút đọc
      </span>
    </div>
  );
}
