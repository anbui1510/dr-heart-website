import { PostEditor } from "@/components/admin/PostEditor";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const session = await auth();
  return <PostEditor userRole={session!.user!.role} />;
}
