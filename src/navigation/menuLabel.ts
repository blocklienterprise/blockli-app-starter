import { localizedValue, type NavigationItem } from "@blocklienterprise/core";
import { useContentLocale } from "@blocklienterprise/runtime";

// A menu label is plain text or a map of language to text. This returns a
// function that reads either one in the app's language.
export function useMenuLabel() {
  const locale = useContentLocale() ?? "en";
  return (label: NavigationItem["label"], fallback = ""): string =>
    localizedValue(label, locale) || fallback;
}
