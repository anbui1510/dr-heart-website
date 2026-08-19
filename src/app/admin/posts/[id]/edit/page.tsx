import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseQuickTakeaways } from "@/lib/constants";
import { parseKeywords } from "@/lib/keywords";
import { canViewAllArticles } from "@/lib/permissions";
import { PostEditor } from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const session = await auth();
  const user = session!.user!;
  const { id } = await params;

  const article = await prisma.article.findFirst({
    where: {
      id,
      ...(canViewAllArticles(user.role) ? {} : { authorId: user.id }),
    },
    include: { references: true, media: true },
  });

  if (!article) notFound();

  return (
    <PostEditor
      articleId={article.id}
      userRole={user.role}
      initial={{
        title: article.title,
        slug: article.slug,
        category: article.category,
        audience: article.audience,
        quickTakeaways: parseQuickTakeaways(article.quickTakeaways),
        keywords: parseKeywords(article.keywords),
        body: article.body,
        professionalSection: article.professionalSection ?? undefined,
        readTimeMinutes: article.readTimeMinutes,
        guidelineVersion: article.guidelineVersion ?? undefined,
        status: article.status === "ARCHIVED" ? "DRAFT" : article.status,
        references: article.references.map((r) => ({
          citation: r.citation,
          url: r.url ?? "",
          source: r.source,
        })),
        media: article.media.map((m) => ({
          url: m.url,
          caption: m.caption ?? "",
          alt: m.alt ?? "",
        })),
      }}
    />
  );
}
