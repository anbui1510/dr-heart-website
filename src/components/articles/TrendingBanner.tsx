import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseQuickTakeaways } from "@/lib/constants";

interface TrendingBannerProps {
  slug: string;
  title: string;
  quickTakeaways: string;
  viewCount: number;
}

export function TrendingBanner({
  slug,
  title,
  quickTakeaways,
  viewCount,
}: TrendingBannerProps) {
  const subtitle =
    parseQuickTakeaways(quickTakeaways)[0] ??
    "Bài viết được đọc nhiều nhất tuần này";

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 md:px-6">
      <div className="pressable flex flex-col gap-3 rounded-[var(--radius-md)] border-l-4 border-[var(--color-accent-warn)] bg-[var(--color-accent-warn)]/5 p-5 transition-shadow hover:shadow-[var(--shadow-sm)] md:flex-row md:items-center md:justify-between">
        <div className="flex gap-3">
          <AlertTriangle className="h-6 w-6 shrink-0 text-[var(--color-accent-warn)]" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-accent-warn)]">
              Đọc nhiều nhất · {viewCount.toLocaleString("vi-VN")} lượt
            </p>
            <p className="font-semibold text-[var(--color-primary)]">{title}</p>
            <p className="text-sm text-[var(--color-text-muted)]">{subtitle}</p>
          </div>
        </div>
        <Button asChild variant="warn" size="sm" className="shrink-0">
          <Link href={`/bai-viet/${slug}`}>Đọc ngay</Link>
        </Button>
      </div>
    </section>
  );
}
