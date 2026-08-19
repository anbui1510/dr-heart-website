import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { auth } from "@/lib/auth";
import { isParent, isStaff } from "@/lib/permissions";
import { isGoogleAuthConfigured } from "@/lib/google-auth";
import { GoogleLoginButton } from "@/components/parent/GoogleLoginButton";
import { MedicalDisclaimer } from "@/components/articles/MedicalDisclaimer";

export const dynamic = "force-dynamic";

interface ParentLoginPageProps {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>;
}

export default async function ParentLoginPage({
  searchParams,
}: ParentLoginPageProps) {
  const session = await auth();
  const { error, callbackUrl } = await searchParams;
  const googleEnabled = isGoogleAuthConfigured();

  if (session?.user) {
    if (isParent(session.user.role)) {
      redirect(callbackUrl || "/phu-huynh");
    }
    if (isStaff(session.user.role)) {
      redirect("/admin");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <header className="border-b border-gray-100 bg-white px-6 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-[var(--color-primary)]"
        >
          <Heart className="h-5 w-5 fill-[var(--color-teal)] text-[var(--color-teal)]" />
          Dr. Heart — Câu chuyện phụ huynh
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-fade-in-up rounded-[var(--radius-lg)] border border-gray-100 bg-white p-8 shadow-[var(--shadow-md)]">
          <h1 className="text-center text-xl font-bold text-[var(--color-primary)]">
            Đăng nhập để gửi câu chuyện
          </h1>
          <p className="mt-2 text-center text-sm text-[var(--color-text-muted)]">
            Dùng tài khoản Google. Bạn có thể lưu nháp, sửa bài và gửi chuyên
            gia duyệt — giống cổng chuyên gia, nhưng chỉ cần tiêu đề, nội dung
            và hình ảnh.
          </p>

          {error && (
            <div className="mt-4 rounded-[var(--radius-md)] border border-[var(--color-accent-warn)]/30 bg-[var(--color-accent-warn)]/10 p-3 text-sm text-[var(--color-accent-warn)]">
              Đăng nhập Google thất bại. Vui lòng thử lại.
            </div>
          )}

          <div className="mt-6">
            <GoogleLoginButton
              callbackUrl={callbackUrl || "/phu-huynh"}
              enabled={googleEnabled}
            />
          </div>

          {!googleEnabled && (
            <p className="mt-4 rounded-[var(--radius-md)] bg-yellow-50 px-3 py-2 text-xs text-yellow-800">
              Chưa cấu hình Google OAuth. Tạo OAuth Client trên Google Cloud,
              thêm AUTH_GOOGLE_ID và AUTH_GOOGLE_SECRET vào .env, Authorized
              redirect URI: http://localhost:3000/api/auth/callback/google —
              rồi khởi động lại máy chủ.
            </p>
          )}

          <p className="mt-6 text-center text-xs text-[var(--color-text-muted)]">
            Bác sĩ / biên tập viên?{" "}
            <Link href="/login" className="text-[var(--color-accent)] hover:underline">
              Đăng nhập chuyên gia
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
