import { Pin } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuickTakeawayBoxProps {
  items: string[];
  className?: string;
}

export function QuickTakeawayBox({ items, className }: QuickTakeawayBoxProps) {
  if (items.length === 0) return null;

  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border-l-4 border-[var(--color-teal)] bg-[var(--color-teal-soft)] p-6",
        className
      )}
    >
      <div className="mb-3 flex items-center gap-2 font-semibold text-[var(--color-primary)]">
        <Pin className="h-4 w-4 text-[var(--color-teal)]" />
        Tóm tắt nhanh
      </div>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex gap-2 text-[var(--color-text)]">
            <span className="text-[var(--color-teal)]">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
