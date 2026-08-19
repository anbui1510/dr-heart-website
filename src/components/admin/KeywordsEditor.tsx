"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { normalizeKeyword } from "@/lib/keywords";
import { cn } from "@/lib/utils";

interface KeywordsEditorProps {
  value: string[];
  onChange: (keywords: string[]) => void;
}

export function KeywordsEditor({ value, onChange }: KeywordsEditorProps) {
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    const res = await fetch(
      `/api/keywords?q=${encodeURIComponent(query.trim())}`
    );
    if (!res.ok) return;
    const data = (await res.json()) as string[];
    const filtered = data.filter(
      (s) => !value.some((v) => v.toLowerCase() === s.toLowerCase())
    );
    setSuggestions(filtered);
    setOpen(filtered.length > 0);
  }, [value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSuggestions(input);
    }, 200);
    return () => clearTimeout(timer);
  }, [input, fetchSuggestions]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const addKeyword = (raw: string) => {
    const keyword = normalizeKeyword(raw);
    if (!keyword) return;
    if (value.some((v) => v.toLowerCase() === keyword.toLowerCase())) return;
    onChange([...value, keyword]);
    setInput("");
    setSuggestions([]);
    setOpen(false);
    setActiveIndex(-1);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        addKeyword(suggestions[activeIndex]);
      } else {
        addKeyword(input);
      }
      return;
    }
    if (e.key === "Backspace" && !input && value.length > 0) {
      onChange(value.slice(0, -1));
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
      setOpen(true);
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    }
    if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <div
        className={cn(
          "interactive-input flex min-h-11 flex-wrap items-center gap-2 rounded-[var(--radius-md)] border border-gray-200 bg-white px-3 py-2 transition-colors focus-within:border-[var(--color-teal)]",
          open && "border-[var(--color-teal)]"
        )}
        onClick={() => inputRef.current?.focus()}
      >
        {value.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-teal-soft)] px-2.5 py-1 text-xs font-medium text-[var(--color-primary)]"
          >
            {tag}
            <button
              type="button"
              className="touch-target-sm rounded-full p-0.5 transition-colors hover:bg-[var(--color-teal)]/20 active:scale-90"
              onClick={(e) => {
                e.stopPropagation();
                onChange(value.filter((v) => v !== tag));
              }}
              aria-label={`Xóa ${tag}`}
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setActiveIndex(-1);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => input && suggestions.length > 0 && setOpen(true)}
          placeholder={value.length === 0 ? "Gõ từ khóa, VD: VSD, ASD, thông liên thất..." : "Thêm từ khóa..."}
          className="min-w-[120px] flex-1 border-0 bg-transparent py-1 text-sm outline-none placeholder:text-[var(--color-text-muted)]"
        />
      </div>

      {open && suggestions.length > 0 && (
        <ul className="animate-fade-in absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-[var(--radius-md)] border border-gray-100 bg-white py-1 shadow-[var(--shadow-md)]">
          {suggestions.map((s, i) => (
            <li key={s}>
              <button
                type="button"
                className={cn(
                  "touch-target w-full px-4 py-2.5 text-left text-sm transition-colors hover:bg-[var(--color-teal-soft)] active:bg-[var(--color-teal)]/20",
                  i === activeIndex && "bg-[var(--color-teal-soft)]"
                )}
                onMouseDown={(e) => {
                  e.preventDefault();
                  addKeyword(s);
                }}
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
        Nhấn Enter để thêm. Từ khóa mới sẽ được lưu để gợi ý lần sau.
      </p>
    </div>
  );
}
