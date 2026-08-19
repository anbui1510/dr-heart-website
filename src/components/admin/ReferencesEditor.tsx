"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { REFERENCE_SOURCES } from "@/lib/constants";
import type { referenceSchema } from "@/lib/validations/article";
import type { z } from "zod";

export type ReferenceItem = z.infer<typeof referenceSchema>;

interface ReferencesEditorProps {
  items: ReferenceItem[];
  onChange: (items: ReferenceItem[]) => void;
}

export function ReferencesEditor({ items, onChange }: ReferencesEditorProps) {
  const addItem = () => {
    onChange([...items, { citation: "", url: "", source: "AHA" }]);
  };

  const updateItem = (index: number, patch: Partial<ReferenceItem>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={index}
          className="grid gap-3 rounded-[var(--radius-md)] border border-gray-100 p-4 md:grid-cols-[1fr_120px_40px]"
        >
          <div>
            <Label>Trích dẫn *</Label>
            <Input
              value={item.citation}
              onChange={(e) => updateItem(index, { citation: e.target.value })}
              placeholder="Tên guideline hoặc bài báo"
            />
          </div>
          <div>
            <Label>Nguồn</Label>
            <select
              value={item.source}
              onChange={(e) => updateItem(index, { source: e.target.value })}
              className="flex h-11 w-full rounded-[var(--radius-md)] border border-gray-200 bg-white px-3 text-sm"
            >
              {REFERENCE_SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeItem(index)}
              aria-label="Xóa"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <div className="md:col-span-3">
            <Label>URL (tùy chọn)</Label>
            <Input
              value={item.url || ""}
              onChange={(e) => updateItem(index, { url: e.target.value })}
              placeholder="https://..."
            />
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" onClick={addItem}>
        <Plus className="h-4 w-4" />
        Thêm nguồn
      </Button>
    </div>
  );
}
