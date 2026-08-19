"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchSuggestion {
  slug: string;
  title: string;
  categoryLabel: string;
  excerpt: string;
}

interface SearchBarProps {
  defaultValue?: string;
  className?: string;
  placeholder?: string;
  category?: string;
}

export function SearchBar({
  defaultValue = "",
  className = "",
  placeholder = "Tìm bệnh lý, triệu chứng...",
  category,
}: SearchBarProps) {
  const router = useRouter();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(defaultValue);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  const fetchSuggestions = useCallback(
    async (value: string) => {
      const trimmed = value.trim();
      if (trimmed.length < 2) {
        setSuggestions([]);
        setOpen(false);
        return;
      }

      setLoading(true);
      try {
        const params = new URLSearchParams({ q: trimmed });
        if (category) params.set("category", category);
        const res = await fetch(`/api/search/suggest?${params.toString()}`);
        if (!res.ok) return;
        const data = (await res.json()) as SearchSuggestion[];
        setSuggestions(data);
        setOpen(true);
        setActiveIndex(-1);
      } finally {
        setLoading(false);
      }
    },
    [category]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSuggestions(query);
    }, 250);
    return () => clearTimeout(timer);
  }, [query, fetchSuggestions]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const goToSearch = (value: string) => {
    const trimmed = value.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (category) params.set("category", category);
    const href = params.toString() ? `/tim-kiem?${params}` : "/tim-kiem";
    setOpen(false);
    router.push(href);
  };

  const goToArticle = (slug: string) => {
    setOpen(false);
    router.push(`/bai-viet/${slug}`);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      goToArticle(suggestions[activeIndex].slug);
      return;
    }
    goToSearch(query);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    }
    if (e.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  };

  const showDropdown = open && query.trim().length >= 2;

  return (
    <form onSubmit={onSubmit} className={className}>
      <div ref={wrapRef} className="relative w-full">
        <Search className="absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim().length >= 2 && suggestions.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          autoComplete="off"
          className={cn(
            "interactive-input h-10 w-full rounded-[var(--radius-md)] border border-gray-200 bg-[var(--color-bg)] pl-9 pr-3 text-sm transition-all duration-300 focus:border-[var(--color-teal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-teal)]/30",
            showDropdown && "rounded-b-none border-b-transparent focus:ring-0"
          )}
          aria-label="Tìm kiếm"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          role="combobox"
        />

        {showDropdown && (
          <div className="animate-fade-in absolute left-0 right-0 top-full z-50 overflow-hidden rounded-b-[var(--radius-md)] border border-t-0 border-[var(--color-teal)] bg-white shadow-[var(--shadow-md)]">
            {loading && suggestions.length === 0 ? (
              <p className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                Đang tìm...
              </p>
            ) : suggestions.length > 0 ? (
              <ul role="listbox">
                {suggestions.map((item, index) => (
                  <li key={item.slug} role="option" aria-selected={index === activeIndex}>
                    <button
                      type="button"
                      className={cn(
                        "touch-target w-full border-b border-gray-50 px-4 py-3 text-left transition-colors last:border-b-0 hover:bg-[var(--color-teal-soft)] active:bg-[var(--color-teal)]/20",
                        index === activeIndex && "bg-[var(--color-teal-soft)]"
                      )}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        goToArticle(item.slug);
                      }}
                    >
                      <span className="text-[10px] font-medium uppercase tracking-wide text-[var(--color-teal)]">
                        {item.categoryLabel}
                      </span>
                      <p className="mt-0.5 text-sm font-medium text-[var(--color-primary)]">
                        {item.title}
                      </p>
                      {item.excerpt && (
                        <p className="mt-0.5 line-clamp-1 text-xs text-[var(--color-text-muted)]">
                          {item.excerpt}
                        </p>
                      )}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-[var(--color-accent)] transition-colors hover:bg-[var(--color-teal-soft)]"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      goToSearch(query);
                    }}
                  >
                    <Search className="h-3.5 w-3.5" />
                    Xem tất cả kết quả cho “{query.trim()}”
                  </button>
                </li>
              </ul>
            ) : (
              <p className="px-4 py-3 text-sm text-[var(--color-text-muted)]">
                Không có gợi ý — nhấn Enter để tìm toàn bộ
              </p>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
