import { Role } from "@prisma/client";

export type SessionUser = {
  id: string;
  role: Role;
};

export function isAdmin(role: Role) {
  return role === "ADMIN";
}

export function isModerator(role: Role) {
  return role === "MOD";
}

export function isParent(role: Role) {
  return role === "PARENT";
}

export function isStaff(role: Role) {
  return role === "ADMIN" || role === "MOD" || role === "DOCTOR";
}

export function canViewAllArticles(role: Role) {
  return role === "ADMIN";
}

export function canPublish(role: Role) {
  return role === "ADMIN";
}

export function canApprove(role: Role) {
  return role === "ADMIN";
}

export function canAccessAdmin(role: Role) {
  return isStaff(role);
}

export function canDeleteArticle(
  user: SessionUser,
  article: { authorId: string }
) {
  if (isAdmin(user.role)) return true;
  return user.id === article.authorId;
}

export function canEditArticle(
  user: SessionUser,
  article: { authorId: string }
) {
  if (isAdmin(user.role)) return true;
  return user.id === article.authorId;
}

export function allowedSaveStatuses(role: Role): Array<
  "DRAFT" | "PENDING_REVIEW" | "PUBLISHED"
> {
  if (isAdmin(role)) return ["DRAFT", "PENDING_REVIEW", "PUBLISHED"];
  return ["DRAFT", "PENDING_REVIEW"];
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: "Quản trị viên",
  MOD: "Biên tập viên",
  DOCTOR: "Bác sĩ",
  PARENT: "Phụ huynh",
};
