import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canApprove } from "@/lib/permissions";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!canApprove(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const article = await prisma.article.findUnique({ where: { id } });

  if (!article) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (article.status !== "PENDING_REVIEW") {
    return NextResponse.json(
      { error: "Chỉ duyệt được bài đang chờ duyệt" },
      { status: 400 }
    );
  }

  const updated = await prisma.article.update({
    where: { id },
    data: {
      status: "PUBLISHED",
      reviewerId: session.user.id,
      lastReviewedAt: new Date(),
      publishedAt: new Date(),
    },
  });

  return NextResponse.json({ id: updated.id, status: updated.status });
}
