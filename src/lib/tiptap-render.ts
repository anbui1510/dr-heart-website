import { generateHTML } from "@tiptap/html/server";
import type { JSONContent } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { parseTipTapBody } from "@/lib/constants";

const extensions = [
  StarterKit,
  Link.configure({ openOnClick: true }),
  Image,
];

export function renderArticleHtml(bodyJson: string): string {
  const json = parseTipTapBody(bodyJson) as JSONContent;
  return generateHTML(json, extensions);
}

export function renderProfessionalHtml(
  bodyJson: string | null | undefined
): string {
  if (!bodyJson) return "";
  const json = parseTipTapBody(bodyJson) as JSONContent;
  return generateHTML(json, extensions);
}
