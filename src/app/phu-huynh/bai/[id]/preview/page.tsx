import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { ArticlePreviewContent } from "@/components/admin/ArticlePreviewContent";
import { STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

interface PreviewStoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function PreviewParentStoryPage({
  params,
}: PreviewStoryPageProps) {
  const session = await auth();
  const { id } = await params;

  const article = await prisma.article.findFirst({
    where: {
      id,
      authorId: session!.user!.id,
      category: "TRUYEN_CAM_HUNG",
    },
    include: {
      author: true,
      reviewer: true,
      references: true,
      media: true,
    },
  });

  if (!article) notFound();

  return (
    <div className="min-h-full">
      <div className="sticky top-0 z-10 border-b border-gray-100 bg-white/95 px-4 py-3 backdrop-blur-sm md:px-6">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/phu-huynh/bai/${article.id}/edit`}>
                <ArrowLeft className="h-4 w-4" />
                Quay lại soạn bài
              </Link>
            </Button>
            <span className="text-sm text-[var(--color-text-muted)]">
              Xem trước · {STATUS_LABELS[article.status]}
            </span>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/phu-huynh/bai/${article.id}/edit`}>
              <Pencil className="h-4 w-4" />
              Chỉnh sửa
            </Link>
          </Button>
        </div>
      </div>
      <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white shadow-[var(--shadow-sm)] md:m-4 md:mx-6">
        <ArticlePreviewContent article={article} />
      </div>
    </div>
  );
}
