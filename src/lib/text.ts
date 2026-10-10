import { stripHtml } from "@blocklienterprise/core";
import type { ContentItem } from "@blocklienterprise/core";

// WordPress often returns text as HTML, sometimes wrapped as { rendered: "..." }.
// This returns plain text for the first field in `keys` that has a value.
export function textField(
  item: ContentItem | Record<string, unknown> | null | undefined,
  keys: string[],
): string {
  if (!item) return "";
  for (const key of keys) {
    const text = plainText(item[key]);
    if (text) return text;
  }
  return "";
}

function plainText(value: unknown): string {
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return stripHtml(value).trim();
  if (value && typeof value === "object" && "rendered" in value) {
    const rendered = (value as { rendered?: unknown }).rendered;
    return typeof rendered === "string" ? stripHtml(rendered).trim() : "";
  }
  return "";
}
