import type { ArticleCategory } from "@prisma/client";

export function getCategoryDisplayLabel(category: ArticleCategory): string {
  switch (category) {
    case "THU_VIEN_BENH_HOC":
      return "Bệnh học cộng đồng";
    case "CHAM_SOC_DIEU_TRI":
      return "Hướng dẫn chăm sóc";
    case "GOI_CHUYEN_GIA":
      return "Phác đồ chuyên sâu";
    case "TRUYEN_CAM_HUNG":
      return "Truyền cảm hứng";
    default:
      return category;
  }
}

export function parseKeywords(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((x): x is string => typeof x === "string")
      .map((k) => k.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function normalizeKeyword(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}
