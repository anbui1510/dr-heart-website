export function extractPlainText(bodyJson: string): string {
  try {
    const doc = JSON.parse(bodyJson) as { content?: unknown[] };
    const parts: string[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== "object") return;
      const n = node as { text?: string; content?: unknown[] };
      if (typeof n.text === "string") parts.push(n.text);
      n.content?.forEach(walk);
    };
    walk(doc);
    return parts.join(" ").replace(/\s+/g, " ").trim();
  } catch {
    return "";
  }
}

export function estimateReadTimeMinutes(bodyJson: string): number {
  const words = extractPlainText(bodyJson).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(120, Math.ceil(words / 180)));
}

export function excerptFromBody(bodyJson: string, title?: string): string[] {
  const text = extractPlainText(bodyJson);
  if (text) return [text.slice(0, 180)];
  if (title?.trim()) return [title.trim()];
  return ["Câu chuyện phụ huynh"];
}

export function isEmptyTipTapBody(bodyJson: string | undefined): boolean {
  if (!bodyJson) return true;
  return extractPlainText(bodyJson).length < 10;
}
