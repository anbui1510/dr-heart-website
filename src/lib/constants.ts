import type { ArticleCategory, ArticleStatus, AudienceType } from "@prisma/client";

export const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  THU_VIEN_BENH_HOC: "Thư viện Bệnh học",
  CHAM_SOC_DIEU_TRI: "Hướng dẫn Chăm sóc & Điều trị",
  GOI_CHUYEN_GIA: "Góc Chuyên gia",
  TRUYEN_CAM_HUNG: "Góc Truyền cảm hứng",
};

export const STATUS_LABELS: Record<ArticleStatus, string> = {
  DRAFT: "Bản nháp",
  PENDING_REVIEW: "Chờ duyệt",
  PUBLISHED: "Đã xuất bản",
  ARCHIVED: "Lưu trữ",
};

export const AUDIENCE_LABELS: Record<AudienceType, string> = {
  PARENTS: "Phụ huynh",
  PROFESSIONALS: "Chuyên gia",
  BOTH: "Cả hai",
};

export const REFERENCE_SOURCES = [
  "AHA",
  "ACC",
  "ESC",
  "PubMed",
  "UpToDate",
  "Khác",
] as const;

export { ROLE_LABELS } from "@/lib/permissions";

export function isCommunityCategory(category: ArticleCategory): boolean {
  return (
    category === "THU_VIEN_BENH_HOC" ||
    category === "CHAM_SOC_DIEU_TRI" ||
    category === "TRUYEN_CAM_HUNG"
  );
}

export function parseQuickTakeaways(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function parseTipTapBody(raw: string): object {
  try {
    return JSON.parse(raw) as object;
  } catch {
    return { type: "doc", content: [] };
  }
}
