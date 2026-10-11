import type { ContentItem, NavigationItem } from "@blocklienterprise/core";

// The screens that open on top of the tabs. The tabs themselves are declared in
// FixedTabs.tsx, or come from the site's menu in SiteMenuTabs.tsx.
export type RootStackParamList = {
  Tabs: undefined;
  MenuItem: { item: NavigationItem; title: string };
  Posts: undefined;
  PostDetail: { item: ContentItem };
  Example: undefined;
  Account: undefined;
};
