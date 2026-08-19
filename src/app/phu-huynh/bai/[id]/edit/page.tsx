import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { StoryEditor } from "@/components/parent/StoryEditor";

export const dynamic = "force-dynamic";

interface EditStoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditParentStoryPage({ params }: EditStoryPageProps) {
  const session = await auth();
  const { id } = await params;

  const article = await prisma.article.findFirst({
    where: {
      id,
      authorId: session!.user!.id,
      category: "TRUYEN_CAM_HUNG",
    },
    include: { media: true },
  });

  if (!article) notFound();

  return (
    <StoryEditor
      articleId={article.id}
      initial={{
        title: article.title,
        body: article.body,
        status: article.status,
        media: article.media.map((m) => ({
          url: m.url,
          caption: m.caption ?? "",
          alt: m.alt ?? "",
        })),
      }}
    />
  );
}
