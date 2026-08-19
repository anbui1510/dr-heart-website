import Link from "next/link";
import { Heart, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/layout/SearchBar";
import { CATEGORY_SECTIONS, categoryHref } from "@/lib/category-nav";
import { auth } from "@/lib/auth";
import { isParent, isStaff } from "@/lib/permissions";

const navItems = [
  { href: "/", label: "Trang chủ" },
  ...CATEGORY_SECTIONS.map((s) => ({
    href: categoryHref(s.slug),
    label: s.shortLabel,
  })),
];

export async function SiteHeader() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100/80 bg-white/90 backdrop-blur-md transition-shadow duration-300">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-[var(--color-primary)] transition-opacity hover:opacity-80"
        >
          <Heart className="h-6 w-6 fill-[var(--color-teal)] text-[var(--color-teal)] transition-transform duration-300 hover:scale-110" />
          <span>Dr. Heart</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-link touch-target text-sm font-medium text-[var(--color-primary-light)] hover:text-[var(--color-teal)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden max-w-xs flex-1 md:flex">
          <SearchBar />
        </div>

        {session?.user && isParent(session.user.role) ? (
          <Button variant="outline" size="sm" asChild>
            <Link href="/phu-huynh">Bài của tôi</Link>
          </Button>
        ) : session?.user && isStaff(session.user.role) ? (
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">CMS</Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <Link href="/dang-nhap-phu-huynh">Gửi câu chuyện</Link>
          </Button>
        )}

        <Button variant="ghost" size="sm" className="md:hidden" aria-label="Menu">
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      <div className="border-t border-gray-100 px-4 py-2 md:hidden">
        <SearchBar />
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {CATEGORY_SECTIONS.map((s) => (
            <Link
              key={s.slug}
              href={categoryHref(s.slug)}
              className="pressable shrink-0 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-[var(--color-primary-light)]"
            >
              {s.shortLabel}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
