import { z } from "zod";

export const referenceSchema = z.object({
  citation: z.string().min(1, "Trích dẫn bắt buộc"),
  url: z.string().url().optional().or(z.literal("")),
  source: z.string().min(1, "Nguồn bắt buộc"),
});

export const mediaSchema = z.object({
  url: z.string().min(1),
  caption: z.string().optional(),
  alt: z.string().optional(),
});

export const articleSchema = z.object({
  title: z.string().min(1, "Tiêu đề bắt buộc"),
  category: z.enum([
    "THU_VIEN_BENH_HOC",
    "CHAM_SOC_DIEU_TRI",
    "GOI_CHUYEN_GIA",
    "TRUYEN_CAM_HUNG",
  ]),
  audience: z.enum(["PARENTS", "PROFESSIONALS", "BOTH"]),
  quickTakeaways: z
    .array(z.string().min(1))
    .min(3, "Cần ít nhất 3 điểm tóm tắt"),
  body: z.string().min(1, "Nội dung bài viết bắt buộc"),
  professionalSection: z.string().optional(),
  references: z
    .array(referenceSchema)
    .min(1, "Cần ít nhất 1 tài liệu tham khảo"),
  media: z.array(mediaSchema).optional(),
  keywords: z.array(z.string().min(1)).optional(),
  readTimeMinutes: z.number().int().min(1).max(120),
  guidelineVersion: z.string().optional(),
  status: z.enum(["DRAFT", "PENDING_REVIEW", "PUBLISHED"]),
});

export const parentStorySchema = z.object({
  title: z.string().min(1, "Tiêu đề bắt buộc"),
  body: z.string().min(1, "Nội dung bài viết bắt buộc"),
  media: z.array(mediaSchema).optional(),
  status: z.enum(["DRAFT", "PENDING_REVIEW"]),
});

export type ArticleFormData = z.infer<typeof articleSchema>;
export type ParentStoryFormData = z.infer<typeof parentStorySchema>;

export function validateForPublish(data: Partial<ArticleFormData>) {
  return articleSchema.safeParse(data);
}
