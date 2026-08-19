"use client";

import { useCallback, useState } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import type { mediaSchema } from "@/lib/validations/article";
import type { z } from "zod";

export type MediaItem = z.infer<typeof mediaSchema>;

interface MediaUploaderProps {
  items: MediaItem[];
  onChange: (items: MediaItem[]) => void;
}

export function MediaUploader({ items, onChange }: MediaUploaderProps) {
  const [uploading, setUploading] = useState(false);

  const uploadFile = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (!res.ok) throw new Error("Upload failed");
        const { url } = (await res.json()) as { url: string };
        onChange([...items, { url, caption: "", alt: file.name }]);
      } catch (e) {
        console.error(e);
        alert("Không thể tải lên hình ảnh. Vui lòng thử lại.");
      } finally {
        setUploading(false);
      }
    },
    [items, onChange]
  );

  const updateItem = (index: number, patch: Partial<MediaItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <label
        className="flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed border-gray-200 bg-gray-50 p-8 transition-colors hover:border-[var(--color-teal)] hover:bg-[var(--color-teal-soft)]/30"
      >
        <Upload className="mb-2 h-8 w-8 text-[var(--color-teal)]" />
        <span className="text-sm font-medium text-[var(--color-primary)]">
          {uploading ? "Đang tải lên..." : "Kéo thả hoặc nhấp để tải hình ảnh"}
        </span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadFile(file);
            e.target.value = "";
          }}
        />
      </label>

      {items.map((item, index) => (
        <div
          key={index}
          className="flex gap-4 rounded-[var(--radius-md)] border border-gray-100 p-4"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.url}
            alt={item.alt || "Preview"}
            className="h-24 w-24 rounded object-cover"
          />
          <div className="flex-1 space-y-2">
            <div>
              <Label>Chú thích</Label>
              <Input
                value={item.caption || ""}
                onChange={(e) => updateItem(index, { caption: e.target.value })}
                placeholder="Mô tả hình minh họa"
              />
            </div>
            <div>
              <Label>Alt text</Label>
              <Input
                value={item.alt || ""}
                onChange={(e) => updateItem(index, { alt: e.target.value })}
                placeholder="Mô tả cho người khiếm thị"
              />
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => removeItem(index)}
            aria-label="Xóa"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
}
