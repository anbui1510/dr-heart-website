import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { articleSchema, parentStorySchema } from "@/lib/validations/article";
import {
  canDeleteArticle,
  canEditArticle,
  canPublish,
  canViewAllArticles,
  isParent,
} from "@/lib/permissions";
import { syncKeywords } from "@/lib/sync-keywords";
import {
  excerptFromBody,
  estimateReadTimeMinutes,
  isEmptyTipTapBody,
} from "@/lib/tiptap-text";
import type { ArticleStatus } from "@prisma/client";

async function uniqueSlug(base: string, excludeId: string) {
  let slug = slugify(base);
  let counter = 0;
  while (true) {
    const candidate = counter === 0 ? slug : `${slug}-${counter}`;
    const existing = await prisma.article.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    counter++;
  }
}

async function getArticleForUser(id: string, userId: string, role: Parameters<typeof canViewAllArticles>[0]) {
  return prisma.article.findFirst({
    where: {
      id,
      ...(canViewAllArticles(role) ? {} : { authorId: userId }),
    },
    include: { references: true, media: true },
  });
}

function normalizeStatus(
  requested: ArticleStatus | undefined,
  role: Parameters<typeof canPublish>[0],
  existing: ArticleStatus
): ArticleStatus {
  if (requested === "PUBLISHED" && !canPublish(role)) {
    return existing === "PUBLISHED" ? "PUBLISHED" : "PENDING_REVIEW";
  }
  return requested ?? existing;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const article = await getArticleForUser(
    id,
    session.user.id,
    session.user.role
  );

  if (!article) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(article);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    !canEditArticle(
      { id: session.user.id, role: session.user.role },
      existing
    )
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();

  if (isParent(session.user.role)) {
    if (existing.category !== "TRUYEN_CAM_HUNG") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const requestedStatus =
      body.status === "PUBLISHED" ? "PENDING_REVIEW" : (body.status ?? "DRAFT");
    const parsed = parentStorySchema.safeParse({
      title: body.title,
      body: body.body,
      media: body.media,
      status: requestedStatus,
    });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Validation failed" },
        { status: 400 }
      );
    }
    if (
      parsed.data.status === "PENDING_REVIEW" &&
      isEmptyTipTapBody(parsed.data.body)
    ) {
      return NextResponse.json(
        { error: "Vui lòng viết nội dung trước khi gửi duyệt." },
        { status: 400 }
      );
    }

    const slug =
      existing.title !== parsed.data.title
        ? await uniqueSlug(parsed.data.title, id)
        : existing.slug;

    await prisma.media.deleteMany({ where: { articleId: id } });

    const article = await prisma.article.update({
      where: { id },
      data: {
        title: parsed.data.title,
        slug,
        category: "TRUYEN_CAM_HUNG",
        audience: "PARENTS",
        quickTakeaways: JSON.stringify(
          excerptFromBody(parsed.data.body, parsed.data.title)
        ),
        body: parsed.data.body,
        professionalSection: null,
        readTimeMinutes: estimateReadTimeMinutes(parsed.data.body),
        status: parsed.data.status,
        media: {
          create: (parsed.data.media ?? []).map(
            (m: { url: string; caption?: string; alt?: string }) => ({
              url: m.url,
              caption: m.caption || null,
              alt: m.alt || null,
            })
          ),
        },
      },
    });

    return NextResponse.json({ id: article.id, slug: article.slug, status: article.status });
  }

  const status = normalizeStatus(body.status, session.user.role, existing.status);

  if (status === "PUBLISHED") {
    const parsed = articleSchema.safeParse({ ...body, status });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Validation failed" },
        { status: 400 }
      );
    }
  }

  const data = body;
  const slug =
    existing.title !== data.title
      ? await uniqueSlug(data.title || existing.title, id)
      : existing.slug;
  const keywordList = await syncKeywords(
    data.keywords ??
      (existing.keywords ? JSON.parse(existing.keywords) as string[] : [])
  );

  await prisma.reference.deleteMany({ where: { articleId: id } });
  await prisma.media.deleteMany({ where: { articleId: id } });

  const article = await prisma.article.update({
    where: { id },
    data: {
      title: data.title ?? existing.title,
      slug,
      category: data.category ?? existing.category,
      audience: data.audience ?? existing.audience,
      quickTakeaways: JSON.stringify(data.quickTakeaways ?? []),
      keywords: JSON.stringify(keywordList),
      body: data.body ?? existing.body,
      professionalSection: data.professionalSection ?? null,
      readTimeMinutes: data.readTimeMinutes ?? existing.readTimeMinutes,
      guidelineVersion: data.guidelineVersion ?? existing.guidelineVersion,
      status,
      reviewerId:
        status === "PUBLISHED" ? session.user.id : existing.reviewerId,
      lastReviewedAt:
        status === "PUBLISHED" ? new Date() : existing.lastReviewedAt,
      publishedAt:
        status === "PUBLISHED"
          ? existing.publishedAt ?? new Date()
          : existing.publishedAt,
      references: {
        create: (data.references ?? []).map(
          (r: { citation: string; url?: string; source: string }) => ({
            citation: r.citation,
            url: r.url || null,
            source: r.source,
          })
        ),
      },
      media: {
        create: (data.media ?? []).map(
          (m: { url: string; caption?: string; alt?: string }) => ({
            url: m.url,
            caption: m.caption || null,
            alt: m.alt || null,
          })
        ),
      },
    },
  });

  return NextResponse.json({ id: article.id, slug: article.slug, status });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await prisma.article.findUnique({ where: { id } });

  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    !canDeleteArticle(
      { id: session.user.id, role: session.user.role },
      existing
    )
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.article.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
