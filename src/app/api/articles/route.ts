import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { articleSchema, parentStorySchema } from "@/lib/validations/article";
import {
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

async function uniqueSlug(base: string, excludeId?: string) {
  let slug = slugify(base);
  let counter = 0;
  while (true) {
    const candidate = counter === 0 ? slug : `${slug}-${counter}`;
    const existing = await prisma.article.findUnique({ where: { slug: candidate } });
    if (!existing || existing.id === excludeId) return candidate;
    counter++;
  }
}

function normalizeStatus(
  requested: ArticleStatus | undefined,
  role: Parameters<typeof canPublish>[0]
): ArticleStatus {
  if (requested === "PUBLISHED" && !canPublish(role)) {
    return "PENDING_REVIEW";
  }
  return requested ?? "DRAFT";
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as ArticleStatus | null;

  const articles = await prisma.article.findMany({
    where: {
      ...(canViewAllArticles(session.user.role)
        ? {}
        : { authorId: session.user.id }),
      ...(status ? { status } : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      references: true,
      media: true,
      author: { select: { id: true, name: true, username: true } },
    },
  });

  return NextResponse.json(articles);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  if (isParent(session.user.role)) {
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

    const slug = await uniqueSlug(parsed.data.title);
    const article = await prisma.article.create({
      data: {
        title: parsed.data.title,
        slug,
        category: "TRUYEN_CAM_HUNG",
        audience: "PARENTS",
        quickTakeaways: JSON.stringify(
          excerptFromBody(parsed.data.body, parsed.data.title)
        ),
        keywords: "[]",
        body: parsed.data.body,
        professionalSection: null,
        readTimeMinutes: estimateReadTimeMinutes(parsed.data.body),
        guidelineVersion: null,
        status: parsed.data.status,
        authorId: session.user.id,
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

  const status = normalizeStatus(body.status, session.user.role);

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
  const slug = await uniqueSlug(data.title || "bai-viet");
  const keywordList = await syncKeywords(data.keywords ?? []);

  const article = await prisma.article.create({
    data: {
      title: data.title,
      slug,
      category: data.category,
      audience: data.audience,
      quickTakeaways: JSON.stringify(data.quickTakeaways ?? []),
      keywords: JSON.stringify(keywordList),
      body: data.body ?? '{"type":"doc","content":[]}',
      professionalSection: data.professionalSection || null,
      readTimeMinutes: data.readTimeMinutes ?? 5,
      guidelineVersion: data.guidelineVersion || null,
      status,
      authorId: session.user.id,
      reviewerId: status === "PUBLISHED" ? session.user.id : null,
      lastReviewedAt: status === "PUBLISHED" ? new Date() : null,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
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
