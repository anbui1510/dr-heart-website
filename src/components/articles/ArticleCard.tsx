import Link from "next/link";
import Image from "next/image";
import { Clock } from "lucide-react";
import type { ArticleCategory } from "@prisma/client";
import { CategoryTag } from "./CategoryTag";
import { getCategoryDisplayLabel } from "@/lib/keywords";

interface ArticleCardProps {
  slug: string;
  title: string;
  category: ArticleCategory;
  readTimeMinutes: number;
  excerpt?: string;
  coverImage?: string | null;
  index?: number;
}

export function ArticleCard({
  slug,
  title,
  category,
  readTimeMinutes,
  excerpt,
  coverImage,
  index = 0,
}: ArticleCardProps) {
  const staggerClass = `stagger-${Math.min(index + 1, 5)}`;

  return (
    <Link
      href={`/bai-viet/${slug}`}
      className={`card-hover pressable group flex animate-fade-in-up flex-col overflow-hidden rounded-[var(--radius-md)] border border-gray-100 bg-white shadow-[var(--shadow-sm)] ${staggerClass}`}
    >
      <div className="relative h-40 overflow-hidden bg-[var(--color-teal-soft)]">
        {coverImage ? (
          <Image
            src={coverImage}
            alt=""
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <svg
              viewBox="0 0 64 64"
              className="h-16 w-16 text-[var(--color-teal)] opacity-80"
              fill="currentColor"
              aria-hidden
            >
              <path d="M32 58C32 58 8 38 8 22C8 14 14 8 22 8C26 8 30 10 32 14C34 10 38 8 42 8C50 8 56 14 56 22C56 38 32 58 32 58Z" />
            </svg>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <CategoryTag
          category={category}
          label={getCategoryDisplayLabel(category)}
          className="mb-2 w-fit"
        />
        <h3 className="mb-2 font-semibold text-[var(--color-primary)] transition-colors duration-300 group-hover:text-[var(--color-teal)]">
          {title}
        </h3>
        {excerpt && (
          <p className="mb-3 line-clamp-2 flex-1 text-sm text-[var(--color-text-muted)]">
            {excerpt}
          </p>
        )}
        <span className="flex items-center gap-1 text-xs text-[var(--color-text-muted)]">
          <Clock className="h-3.5 w-3.5" />
          {readTimeMinutes} phút đọc
        </span>
      </div>
    </Link>
  );
}
