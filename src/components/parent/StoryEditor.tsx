"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { MediaUploader, type MediaItem } from "@/components/admin/MediaUploader";
import { STATUS_LABELS } from "@/lib/constants";
import { isEmptyTipTapBody } from "@/lib/tiptap-text";
import type { ArticleStatus } from "@prisma/client";

const emptyBody = JSON.stringify({ type: "doc", content: [] });

interface StoryEditorProps {
  articleId?: string;
  initial?: {
    title?: string;
    body?: string;
    media?: MediaItem[];
    status?: ArticleStatus;
  };
}

export function StoryEditor({ articleId, initial }: StoryEditorProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? emptyBody);
  const [media, setMedia] = useState<MediaItem[]>(initial?.media ?? []);
  const [status, setStatus] = useState<ArticleStatus>(initial?.status ?? "DRAFT");

  const save = async (newStatus: "DRAFT" | "PENDING_REVIEW") => {
    if (!title.trim()) {
      alert("Vui lòng nhập tiêu đề.");
      return;
    }
    if (newStatus === "PENDING_REVIEW" && isEmptyTipTapBody(body)) {
      alert("Vui lòng viết nội dung trước khi gửi duyệt.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        body,
        media,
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
      const data = (await res.json()) as { id: string };
      setStatus(newStatus);
      router.push(`/phu-huynh/bai/${data.id}/edit`);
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
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/phu-huynh">
                <ArrowLeft className="h-4 w-4" />
                Quay lại
              </Link>
            </Button>
            <h1 className="text-lg font-semibold text-[var(--color-primary)]">
              {articleId ? "Chỉnh sửa câu chuyện" : "Viết câu chuyện mới"}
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
              variant="accent"
              disabled={saving}
              onClick={() => save("PENDING_REVIEW")}
            >
              Gửi kiểm duyệt
            </Button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 md:px-6">
        <p className="rounded-[var(--radius-md)] bg-[var(--color-teal-soft)] px-4 py-3 text-sm text-[var(--color-primary-light)]">
          Chuyên gia sẽ đọc và duyệt trước khi câu chuyện xuất hiện trên trang
          Truyền cảm hứng. Chỉ cần tiêu đề, nội dung và hình ảnh (nếu có).
        </p>

        <div>
          <Label>Tiêu đề *</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Hành trình 100 ngày của bé nhà mình..."
            className="mt-1 text-lg"
          />
        </div>

        <div>
          <Label>Thân bài *</Label>
          <div className="mt-1">
            <RichTextEditor
              content={body}
              onChange={setBody}
              placeholder="Kể câu chuyện của gia đình bạn..."
            />
          </div>
        </div>

        <div>
          <Label>Hình ảnh</Label>
          <div className="mt-1">
            <MediaUploader items={media} onChange={setMedia} />
          </div>
        </div>

        <p className="text-sm text-[var(--color-text-muted)]">
          Trạng thái:{" "}
          <span className="font-medium text-[var(--color-primary)]">
            {STATUS_LABELS[status]}
          </span>
        </p>

        {articleId && (
          <Button variant="outline" asChild>
            <Link href={`/phu-huynh/bai/${articleId}/preview`}>
              Xem trước bài viết
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
