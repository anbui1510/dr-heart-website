import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";

  const keywords = await prisma.keyword.findMany({
    where: q
      ? { name: { contains: q } }
      : undefined,
    orderBy: { name: "asc" },
    take: 10,
  });

  return NextResponse.json(keywords.map((k) => k.name));
}
