"use client";

import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ArticleFormData } from "@/lib/validations/article";
import { validateForPublish } from "@/lib/validations/article";

interface ValidationChecklistProps {
  data: Partial<ArticleFormData>;
}

const checks = [
  { key: "title", label: "Tiêu đề bài viết", test: (d: Partial<ArticleFormData>) => !!d.title?.trim() },
  {
    key: "category",
    label: "Danh mục",
    test: (d: Partial<ArticleFormData>) => !!d.category,
  },
  {
    key: "takeaways",
    label: "≥ 3 điểm tóm tắt",
    test: (d: Partial<ArticleFormData>) => (d.quickTakeaways?.length ?? 0) >= 3,
  },
  {
    key: "body",
    label: "Nội dung thân bài",
    test: (d: Partial<ArticleFormData>) => !!d.body && d.body !== '{"type":"doc","content":[]}',
  },
  {
    key: "refs",
    label: "≥ 1 tài liệu tham khảo",
    test: (d: Partial<ArticleFormData>) =>
      (d.references?.length ?? 0) >= 1 &&
      d.references?.some((r) => r.citation.trim()),
  },
] as const;

export function ValidationChecklist({ data }: ValidationChecklistProps) {
  const publishReady = validateForPublish(data).success;

  return (
    <div className="rounded-[var(--radius-md)] border border-gray-100 bg-gray-50 p-4">
      <p className="mb-3 text-sm font-semibold text-[var(--color-primary)]">
        Checklist xuất bản
      </p>
      <ul className="space-y-2">
        {checks.map(({ key, label, test }) => {
          const ok = test(data);
          return (
            <li key={key} className="flex items-center gap-2 text-sm">
              {ok ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <X className="h-4 w-4 text-gray-400" />
              )}
              <span className={cn(ok ? "text-[var(--color-text)]" : "text-[var(--color-text-muted)]")}>
                {label}
              </span>
            </li>
          );
        })}
      </ul>
      {publishReady && (
        <p className="mt-3 text-xs font-medium text-green-700">
          ✓ Sẵn sàng xuất bản
        </p>
      )}
    </div>
  );
}
