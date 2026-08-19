"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileText,
  FilePen,
  CheckCircle,
  Clock,
  Plus,
  Heart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/admin", label: "Bài viết", icon: FileText },
  { href: "/admin?status=DRAFT", label: "Nháp", icon: FilePen },
  { href: "/admin?status=PUBLISHED", label: "Xuất bản", icon: CheckCircle },
  { href: "/admin?status=PENDING_REVIEW", label: "Chờ duyệt", icon: Clock },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col bg-[var(--color-primary)] text-white md:w-56 md:min-h-screen">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-5">
        <Heart className="h-5 w-5 fill-[var(--color-teal)] text-[var(--color-teal)]" />
        <span className="font-semibold">CMS Dr. Heart</span>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm transition-colors hover:bg-white/10",
              pathname === "/admin" && href === "/admin" && "bg-white/15"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Button
          asChild
          variant="accent"
          size="sm"
          className="w-full bg-[var(--color-teal)] hover:opacity-90"
        >
          <Link href="/admin/posts/new">
            <Plus className="h-4 w-4" />
            Bài viết mới
          </Link>
        </Button>
      </div>
    </aside>
  );
}
