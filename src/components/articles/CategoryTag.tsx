import { cn } from "@/lib/utils";
import type { ArticleCategory } from "@prisma/client";
import { isCommunityCategory } from "@/lib/constants";

interface CategoryTagProps {
  category: ArticleCategory;
  label: string;
  className?: string;
}

export function CategoryTag({ category, label, className }: CategoryTagProps) {
  const isCommunity = isCommunityCategory(category);

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-medium",
        isCommunity
          ? "bg-[var(--color-community)]/10 text-[var(--color-community)]"
          : "bg-[var(--color-pro)]/10 text-[var(--color-pro)]",
        className
      )}
    >
      {label}
    </span>
  );
}
