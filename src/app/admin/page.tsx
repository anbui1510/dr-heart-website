import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  STATUS_LABELS,
  ROLE_LABELS,
} from "@/lib/constants";
import { getCategoryDisplayLabel } from "@/lib/keywords";
import { canViewAllArticles } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArticleRowActions } from "@/components/admin/ArticleRowActions";
import { CategoryTag } from "@/components/articles/CategoryTag";
import { Plus } from "lucide-react";
import type { ArticleStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

interface AdminPageProps {
  searchParams: Promise<{ status?: string; q?: string }>;
}

const statusColors: Record<ArticleStatus, string> = {
  DRAFT: "bg-gray-100 text-gray-600",
  PENDING_REVIEW: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-100 text-gray-500",
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const session = await auth();
  const user = session!.user!;
  const { status, q } = await searchParams;
  const isAdmin = canViewAllArticles(user.role);

  const articles = await prisma.article.findMany({
    where: {
      ...(isAdmin ? {} : { authorId: user.id }),
      ...(status ? { status: status as ArticleStatus } : {}),
      ...(q ? { title: { contains: q } } : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      author: { select: { id: true, name: true, username: true } },
    },
  });

  return (
    <div className="animate-fade-in p-4 md:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-primary)]">
            {isAdmin ? "Quản lý bài viết" : "Bài viết của tôi"}
          </h1>
          <p className="text-sm text-[var(--color-text-muted)]">
            {ROLE_LABELS[user.role]}
            {isAdmin && " — có thể duyệt, sửa và xóa mọi bài"}
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/posts/new">
            <Plus className="h-4 w-4" />
            Bài viết mới
          </Link>
        </Button>
      </div>

      <form className="mb-6 flex flex-wrap gap-3">
        <select
          name="status"
          defaultValue={status ?? ""}
          className="h-11 rounded-[var(--radius-md)] border border-gray-200 px-3 text-sm transition-colors focus:border-[var(--color-teal)] focus:outline-none"
        >
          <option value="">Tất cả trạng thái</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <Input name="q" defaultValue={q} placeholder="Tìm kiếm..." className="max-w-xs" />
        <Button type="submit" variant="outline" size="sm">
          Lọc
        </Button>
      </form>

      <div className="overflow-hidden rounded-[var(--radius-md)] border border-gray-100 bg-white shadow-[var(--shadow-sm)]">
        <table className="hidden w-full text-sm md:table">
          <thead className="border-b border-gray-100 bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-medium text-[var(--color-text-muted)]">
                Tiêu đề
              </th>
              {isAdmin && (
                <th className="px-4 py-3 font-medium text-[var(--color-text-muted)]">
                  Tác giả
                </th>
              )}
              <th className="px-4 py-3 font-medium text-[var(--color-text-muted)]">
                Danh mục
              </th>
              <th className="px-4 py-3 font-medium text-[var(--color-text-muted)]">
                Trạng thái
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {articles.map((article) => (
              <tr
                key={article.id}
                className="border-b border-gray-50 transition-colors hover:bg-gray-50/80"
              >
                <td className="px-4 py-3 font-medium text-[var(--color-primary)]">
                  {article.title}
                </td>
                {isAdmin && (
                  <td className="px-4 py-3 text-[var(--color-text-muted)]">
                    {article.author.name ?? article.author.username}
                  </td>
                )}
                <td className="px-4 py-3">
                  <CategoryTag
                    category={article.category}
                    label={getCategoryDisplayLabel(article.category)}
                  />
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[article.status]}`}
                  >
                    {STATUS_LABELS[article.status]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-3">
                    <Link
                      href={`/admin/posts/${article.id}/edit`}
                      className="touch-target text-[var(--color-accent)] transition-colors hover:underline"
                    >
                      Sửa
                    </Link>
                    {(article.status === "PENDING_REVIEW" ||
                      article.status === "PUBLISHED" ||
                      article.status === "DRAFT") && (
                      <Link
                        href={`/admin/posts/${article.id}/preview`}
                        className="touch-target text-[var(--color-teal)] transition-colors hover:underline"
                      >
                        Xem trước
                      </Link>
                    )}
                    <ArticleRowActions
                      articleId={article.id}
                      status={article.status}
                      authorId={article.authorId}
                      userId={user.id}
                      userRole={user.role}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="divide-y divide-gray-100 md:hidden">
          {articles.map((article) => (
            <div key={article.id} className="p-4">
              <Link
                href={`/admin/posts/${article.id}/edit`}
                className="block font-medium text-[var(--color-primary)]"
              >
                {article.title}
              </Link>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <CategoryTag
                  category={article.category}
                  label={getCategoryDisplayLabel(article.category)}
                />
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[article.status]}`}
                >
                  {STATUS_LABELS[article.status]}
                </span>
                {isAdmin && (
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {article.author.name}
                  </span>
                )}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Link
                  href={`/admin/posts/${article.id}/edit`}
                  className="touch-target text-sm text-[var(--color-accent)] transition-colors hover:underline"
                >
                  Sửa
                </Link>
                {article.status !== "ARCHIVED" && (
                  <Link
                    href={`/admin/posts/${article.id}/preview`}
                    className="touch-target text-sm text-[var(--color-teal)] transition-colors hover:underline"
                  >
                    Xem trước
                  </Link>
                )}
                <ArticleRowActions
                  articleId={article.id}
                  status={article.status}
                  authorId={article.authorId}
                  userId={user.id}
                  userRole={user.role}
                />
              </div>
            </div>
          ))}
        </div>

        {articles.length === 0 && (
          <p className="p-8 text-center text-[var(--color-text-muted)]">
            Chưa có bài viết nào.
          </p>
        )}
      </div>
    </div>
  );
}
