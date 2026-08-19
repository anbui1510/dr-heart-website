import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RedFlagBoxProps {
  children: React.ReactNode;
  className?: string;
}

export function RedFlagBox({ children, className }: RedFlagBoxProps) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-md)] border-l-4 border-[var(--color-accent-warn)] bg-[var(--color-accent-warn)]/5 p-5",
        className
      )}
    >
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-warn)]" />
        <div className="text-[var(--color-text)]">{children}</div>
      </div>
    </div>
  );
}
