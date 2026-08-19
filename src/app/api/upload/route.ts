import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";
import { uploadToStorage } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filename = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");

  const supabaseUrl = await uploadToStorage(buffer, filename, file.type);
  if (supabaseUrl) {
    return NextResponse.json({ url: supabaseUrl });
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadsDir, { recursive: true });
  const localName = `${Date.now()}-${filename}`;
  await writeFile(path.join(uploadsDir, localName), buffer);

  return NextResponse.json({ url: `/uploads/${localName}` });
}
