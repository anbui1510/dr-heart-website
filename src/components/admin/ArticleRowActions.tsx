"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Role, ArticleStatus } from "@prisma/client";

interface ArticleRowActionsProps {
  articleId: string;
  status: ArticleStatus;
  authorId: string;
  userId: string;
  userRole: Role;
}

export function ArticleRowActions({
  articleId,
  status,
  authorId,
  userId,
  userRole,
}: ArticleRowActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);

  const canDelete = userRole === "ADMIN" || authorId === userId;
  const canApprove = userRole === "ADMIN" && status === "PENDING_REVIEW";

  const run = async (action: "delete" | "approve") => {
    const label = action === "delete" ? "xóa" : "duyệt";
    if (!confirm(`Bạn có chắc muốn ${label} bài viết này?`)) return;

    setLoading(action);
    try {
      const url =
        action === "approve"
          ? `/api/articles/${articleId}/approve`
          : `/api/articles/${articleId}`;
      const res = await fetch(url, {
        method: action === "approve" ? "POST" : "DELETE",
      });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        alert(err.error ?? "Thao tác thất bại");
        return;
      }
      router.refresh();
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {canApprove && (
        <Button
          type="button"
          size="sm"
          variant="accent"
          disabled={!!loading}
          onClick={() => run("approve")}
        >
          {loading === "approve" ? "..." : "Duyệt"}
        </Button>
      )}
      {canDelete && (
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="text-red-600 hover:bg-red-50"
          disabled={!!loading}
          onClick={() => run("delete")}
        >
          {loading === "delete" ? "..." : "Xóa"}
        </Button>
      )}
    </div>
  );
}
