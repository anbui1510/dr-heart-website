"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaUploader, type MediaItem } from "@/components/admin/MediaUploader";
import {
  ReferencesEditor,
  type ReferenceItem,
} from "@/components/admin/ReferencesEditor";
import { ValidationChecklist } from "@/components/admin/ValidationChecklist";
import { KeywordsEditor } from "@/components/admin/KeywordsEditor";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/constants";
import type { ArticleFormData } from "@/lib/validations/article";
import { validateForPublish } from "@/lib/validations/article";
import type { Role, ArticleCategory, ArticleStatus, AudienceType } from "@prisma/client";
import { canPublish } from "@/lib/permissions";

const emptyBody = JSON.stringify({ type: "doc", content: [] });

interface PostEditorProps {
  articleId?: string;
  userRole: Role;
  initial?: Partial<ArticleFormData & { slug?: string }>;
}

export function PostEditor({ articleId, userRole, initial }: PostEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [category, setCategory] = useState<ArticleCategory>(
    initial?.category ?? "THU_VIEN_BENH_HOC"
  );
  const [audience, setAudience] = useState<AudienceType>(
    initial?.audience ?? "PARENTS"
  );
  const [quickTakeaways, setQuickTakeaways] = useState<string[]>(
    initial?.quickTakeaways?.length ? initial.quickTakeaways : ["", "", ""]
  );
  const [body, setBody] = useState(initial?.body ?? emptyBody);
  const [professionalSection, setProfessionalSection] = useState(
    initial?.professionalSection ?? emptyBody
  );
  const [showProEditor, setShowProEditor] = useState(false);
  const [references, setReferences] = useState<ReferenceItem[]>(
    initial?.references?.length
      ? initial.references
      : [{ citation: "", url: "", source: "AHA" }]
  );
  const [media, setMedia] = useState<MediaItem[]>(initial?.media ?? []);
  const [readTimeMinutes, setReadTimeMinutes] = useState(
    initial?.readTimeMinutes ?? 5
  );
  const [guidelineVersion, setGuidelineVersion] = useState(
    initial?.guidelineVersion ?? "AHA/ESC 2024"
  );
  const [status, setStatus] = useState<ArticleStatus>(
    (initial?.status as ArticleStatus) ?? "DRAFT"
  );
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [keywords, setKeywords] = useState<string[]>(initial?.keywords ?? []);

  const formData: Partial<ArticleFormData> = {
    title,
    category,
    audience,
    quickTakeaways: quickTakeaways.filter((t) => t.trim()),
    keywords,
    body,
    professionalSection,
    references,
    media,
    readTimeMinutes,
    guidelineVersion,
    status: status as "DRAFT" | "PENDING_REVIEW" | "PUBLISHED",
  };

  const save = async (newStatus: ArticleStatus) => {
    if (newStatus === "PUBLISHED" && !canPublish(userRole)) {
      alert("Bạn không có quyền xuất bản trực tiếp. Hãy gửi kiểm duyệt.");
      return;
    }

    if (newStatus === "PUBLISHED") {
      const result = validateForPublish({ ...formData, status: "PUBLISHED" });
      if (!result.success) {
        alert("Vui lòng hoàn thiện các trường bắt buộc trước khi xuất bản.");
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        ...formData,
        quickTakeaways: quickTakeaways.filter((t) => t.trim()),
        keywords,
        status: newStatus,
      };

      const url = articleId ? `/api/articles/${articleId}` : "/api/articles";
      const method = articleId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? "Lưu thất bại");
      }

      const data = (await res.json()) as { id: string; slug: string };
      setSlug(data.slug);
      setStatus(newStatus);
      router.push(`/admin/posts/${data.id}/edit`);
      router.refresh();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Lưu thất bại");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <div className="border-b border-gray-100 bg-white px-4 py-4 md:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin">
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </Link>
            </Button>
            <h1 className="text-lg font-semibold text-[var(--color-primary)]">
              {articleId ? "Chỉnh sửa bài viết" : "Soạn bài viết mới"}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={saving}
              onClick={() => save("DRAFT")}
            >
              Lưu bản nháp
            </Button>
            <Button
              variant="ghost"
              disabled={saving}
              onClick={() => save("PENDING_REVIEW")}
            >
              Gửi kiểm duyệt
            </Button>
            {canPublish(userRole) && (
              <Button
                variant="accent"
                disabled={saving}
                onClick={() => save("PUBLISHED")}
              >
                Xuất bản
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[1fr_320px] md:px-6">
        <div className="space-y-6">
          <div>
            <Label>Tiêu đề bài viết (H1) *</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Thông liên thất ở trẻ em..."
              className="mt-1 text-lg"
            />
          </div>

          <div>
            <Label>Khung Tóm tắt nhanh *</Label>
            <div className="mt-2 space-y-2 rounded-[var(--radius-md)] border border-[var(--color-teal)]/30 bg-[var(--color-teal-soft)] p-4">
              {quickTakeaways.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <span className="pt-2 text-[var(--color-teal)]">•</span>
                  <Input
                    value={item}
                    onChange={(e) => {
                      const next = [...quickTakeaways];
                      next[i] = e.target.value;
                      setQuickTakeaways(next);
                    }}
                    placeholder={`Điểm tóm tắt ${i + 1}`}
                  />
                  {quickTakeaways.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setQuickTakeaways(quickTakeaways.filter((_, j) => j !== i))
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setQuickTakeaways([...quickTakeaways, ""])}
              >
                <Plus className="h-4 w-4" />
                Thêm điểm
              </Button>
            </div>
          </div>

          <div>
            <Label>Từ khóa</Label>
            <div className="mt-2">
              <KeywordsEditor value={keywords} onChange={setKeywords} />
            </div>
          </div>

          <div>
            <Label>Thân bài (Rich Text) *</Label>
            <div className="mt-1">
              <RichTextEditor content={body} onChange={setBody} />
            </div>
          </div>

          <div>
            <Label>Hình ảnh minh họa</Label>
            <div className="mt-1">
              <MediaUploader items={media} onChange={setMedia} />
            </div>
          </div>

          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowProEditor(!showProEditor)}
            >
              {showProEditor ? "▼" : "▶"} Góc chuyên môn (Accordion)
            </Button>
            {showProEditor && (
              <div className="mt-2">
                <RichTextEditor
                  content={professionalSection}
                  onChange={setProfessionalSection}
                  placeholder="Nội dung dành cho nhân viên y tế..."
                />
              </div>
            )}
          </div>

          <div>
            <Label>Tài liệu tham khảo *</Label>
            <div className="mt-1">
              <ReferencesEditor items={references} onChange={setReferences} />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white p-4 shadow-[var(--shadow-sm)]">
            <Label>Danh mục *</Label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ArticleCategory)}
              className="mt-1 flex h-11 w-full rounded-[var(--radius-md)] border border-gray-200 px-3 text-sm"
            >
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white p-4 shadow-[var(--shadow-sm)]">
            <Label>Đối tượng độc giả</Label>
            <div className="mt-2 space-y-2">
              {(
                [
                  ["PARENTS", "Phụ huynh"],
                  ["PROFESSIONALS", "Chuyên gia"],
                  ["BOTH", "Cả hai"],
                ] as const
              ).map(([val, label]) => (
                <label key={val} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="audience"
                    value={val}
                    checked={audience === val}
                    onChange={() => setAudience(val)}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white p-4 shadow-[var(--shadow-sm)]">
            <Label>Thời gian đọc (phút)</Label>
            <Input
              type="number"
              min={1}
              max={120}
              value={readTimeMinutes}
              onChange={(e) => setReadTimeMinutes(Number(e.target.value))}
              className="mt-1"
            />
          </div>

          <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white p-4 shadow-[var(--shadow-sm)]">
            <Label>Guideline version</Label>
            <Input
              value={guidelineVersion}
              onChange={(e) => setGuidelineVersion(e.target.value)}
              className="mt-1"
            />
          </div>

          <div className="rounded-[var(--radius-md)] border border-gray-100 bg-white p-4 shadow-[var(--shadow-sm)]">
            <p className="text-sm text-[var(--color-text-muted)]">
              Trạng thái:{" "}
              <span className="font-medium text-[var(--color-primary)]">
                {STATUS_LABELS[status]}
              </span>
            </p>
          </div>

          <ValidationChecklist data={formData} />

          {articleId ? (
            <Button variant="outline" className="w-full" asChild>
              <Link href={`/admin/posts/${articleId}/preview`}>
                Xem trước bài viết
              </Link>
            </Button>
          ) : (
            <p className="text-center text-xs text-[var(--color-text-muted)]">
              Lưu bản nháp trước để xem trước bài viết
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
