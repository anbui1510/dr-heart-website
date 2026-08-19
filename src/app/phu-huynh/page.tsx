import Link from "next/link";
import { Plus } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { STATUS_LABELS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ArticleRowActions } from "@/components/admin/ArticleRowActions";
import type { ArticleStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const statusColors: Record<ArticleStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  PENDING_REVIEW: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-500",
};

export default async function ParentDashboardPage() {
  const session = await auth();
  const user = session!.user!;

  const stories = await prisma.article.findMany({
    where: {
      authorId: user.id,
      category: "TRUYEN_CAM_HUNG",
    },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-primary)]">
            Câu chuyện của tôi
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Lưu nháp, gửi duyệt, sửa hoặc xóa bài của bạn. Chuyên gia sẽ duyệt
            trước khi đăng.
          </p>
        </div>
        <Button asChild>
          <Link href="/phu-huynh/bai/moi">
            <Plus className="h-4 w-4" />
            Viết câu chuyện
          </Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-md)] border border-gray-100 bg-white shadow-[var(--shadow-sm)]">
        {stories.length === 0 ? (
          <p className="p-8 text-center text-[var(--color-text-muted)]">
            Bạn chưa có câu chuyện nào. Hãy chia sẻ hành trình của gia đình.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {stories.map((story) => (
              <li
                key={story.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-[var(--color-primary)]">
                    {story.title || "Chưa có tiêu đề"}
                  </p>
                  <span
                    className={`mt-2 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[story.status]}`}
                  >
                    {STATUS_LABELS[story.status]}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/phu-huynh/bai/${story.id}/edit`}
                    className="touch-target text-sm text-[var(--color-accent)] hover:underline"
                  >
                    Sửa
                  </Link>
                  <Link
                    href={`/phu-huynh/bai/${story.id}/preview`}
                    className="touch-target text-sm text-[var(--color-teal)] hover:underline"
                  >
                    Xem trước
                  </Link>
                  <ArticleRowActions
                    articleId={story.id}
                    status={story.status}
                    authorId={story.authorId}
                    userId={user.id}
                    userRole={user.role}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
