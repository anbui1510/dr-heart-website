import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/constants";
import { canAccessAdmin, isParent } from "@/lib/permissions";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Button } from "@/components/ui/button";
import Image from "next/image";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (isParent(session.user.role)) redirect("/phu-huynh");
  if (!canAccessAdmin(session.user.role)) redirect("/");

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3 md:px-6">
          <span className="text-sm text-[var(--color-text-muted)] md:hidden">
            CMS Dr. Heart
          </span>
          <div className="ml-auto flex items-center gap-3">
            {session?.user?.image ? (
              <Image
                src={session.user.image}
                alt=""
                width={32}
                height={32}
                className="rounded-full"
              />
            ) : null}
            <span className="hidden text-sm font-medium text-[var(--color-primary)] sm:inline">
              {session?.user?.name ?? session?.user?.email}
              {session?.user?.role && (
                <span className="ml-2 rounded-full bg-[var(--color-teal-soft)] px-2 py-0.5 text-xs text-[var(--color-primary-light)]">
                  {ROLE_LABELS[session.user.role]}
                </span>
              )}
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
        </header>
        <main className="page-enter flex-1 bg-[var(--color-bg)]">{children}</main>
      </div>
    </div>
  );
}
