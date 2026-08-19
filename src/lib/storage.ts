import { createClient } from "@supabase/supabase-js";

export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) return null;

  return createClient(url, key);
}

export async function uploadToStorage(
  file: Buffer,
  filename: string,
  contentType: string
): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "media";

  if (supabase) {
    const path = `uploads/${Date.now()}-${filename}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, { contentType, upsert: false });

    if (error) {
      console.error("Supabase upload error:", error);
      return null;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  return null;
}
