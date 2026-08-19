import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart, Lock } from "lucide-react";
import { auth } from "@/lib/auth";
import { isParent, isStaff } from "@/lib/permissions";
import { MedicalDisclaimer } from "@/components/articles/MedicalDisclaimer";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error, callbackUrl } = await searchParams;
  const session = await auth();
  if (session?.user && isParent(session.user.role)) {
    redirect("/phu-huynh");
  }
  if (session?.user && isStaff(session.user.role)) {
    redirect(callbackUrl || "/admin");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <header className="border-b border-gray-100 bg-white px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-[var(--color-primary)]"
        >
          <Heart className="h-5 w-5 fill-[var(--color-teal)] text-[var(--color-teal)]" />
          Dr. Heart — Cổng Chuyên gia
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up rounded-[var(--radius-lg)] border border-gray-100 bg-white p-8 shadow-[var(--shadow-md)]">
          <div className="mb-6 flex justify-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-teal-soft)]">
              <Lock className="h-7 w-7 text-[var(--color-primary)]" />
            </div>
          </div>
          <h1 className="text-center text-xl font-bold text-[var(--color-primary)]">
            Đăng nhập CMS
          </h1>
          <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
            Dùng tên đăng nhập và mật khẩu được cấp
          </p>

          {error && (
            <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-accent-warn)]/30 bg-[var(--color-accent-warn)]/10 p-3 text-sm text-[var(--color-accent-warn)]">
              Đăng nhập thất bại. Vui lòng thử lại.
            </div>
          )}

          <LoginForm callbackUrl={callbackUrl ?? "/admin"} />

          <p className="mt-6 text-center text-xs text-[var(--color-text-muted)]">
            Phụ huynh muốn chia sẻ câu chuyện?{" "}
            <Link
              href="/dang-nhap-phu-huynh"
              className="text-[var(--color-accent)] hover:underline"
            >
              Đăng nhập Google
            </Link>
          </p>
        </div>
      </main>

      <footer className="border-t border-gray-100 bg-white px-6 py-6">
        <MedicalDisclaimer />
      </footer>
    </div>
  );
}
