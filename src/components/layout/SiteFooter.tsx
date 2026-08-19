import Link from "next/link";
import { MedicalDisclaimer } from "@/components/articles/MedicalDisclaimer";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 md:px-6">
        <MedicalDisclaimer />
        <div className="flex flex-col gap-4 text-sm text-[var(--color-text-muted)] md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-4">
            <Link href="/#ve-bac-si" className="hover:text-[var(--color-teal)]">
              Về Bác sĩ
            </Link>
            <Link href="/#lien-he" className="hover:text-[var(--color-teal)]">
              Liên hệ
            </Link>
            <Link
              href="/dang-nhap-phu-huynh"
              className="hover:text-[var(--color-teal)]"
            >
              Gửi câu chuyện
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>© {new Date().getFullYear()} Dr. Heart</span>
            <Link
              href="/login"
              className="text-xs text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
            >
              Đăng nhập chuyên gia
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
