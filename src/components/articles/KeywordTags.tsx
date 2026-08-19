import Link from "next/link";
import { cn } from "@/lib/utils";

interface KeywordTagsProps {
  keywords: string[];
  className?: string;
}

export function KeywordTags({ keywords, className }: KeywordTagsProps) {
  if (keywords.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {keywords.map((keyword) => (
        <span
          key={keyword}
          className="inline-flex items-center rounded-full border border-[var(--color-teal)]/30 bg-[var(--color-teal-soft)] px-3 py-1 text-xs font-medium text-[var(--color-primary-light)]"
        >
          {keyword}
        </span>
      ))}
    </div>
  );
}
