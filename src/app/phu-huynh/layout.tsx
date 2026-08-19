import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Heart } from "lucide-react";
import { auth, signOut } from "@/lib/auth";
import { isParent, isStaff } from "@/lib/permissions";
import { Button } from "@/components/ui/button";

export default async function ParentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/dang-nhap-phu-huynh");
  if (isStaff(session.user.role)) redirect("/admin");
  if (!isParent(session.user.role)) redirect("/");

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg)]">
      <header className="border-b border-gray-100 bg-white px-4 py-3 md:px-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
          <Link
            href="/phu-huynh"
            className="flex items-center gap-2 font-bold text-[var(--color-primary)]"
          >
            <Heart className="h-5 w-5 fill-[var(--color-teal)] text-[var(--color-teal)]" />
            Cổng phụ huynh
          </Link>
          <div className="flex items-center gap-3">
            {session.user.image ? (
              <Image
                src={session.user.image}
                alt=""
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : null}
            <span className="hidden text-sm font-medium text-[var(--color-primary)] sm:inline">
              {session.user.name ?? session.user.email}
            </span>
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <Button type="submit" variant="ghost" size="sm">
                Đăng xuất
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="page-enter flex-1">{children}</main>
    </div>
  );
}
