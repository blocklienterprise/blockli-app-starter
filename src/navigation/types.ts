import type { ContentItem, NavigationItem } from "@blocklienterprise/core";

// The tabs come from the site's menu, so they are not listed here. These are
// the screens that open on top of the tabs.
export type RootStackParamList = {
  Tabs: undefined;
  MenuItem: { item: NavigationItem; title: string };
  Posts: undefined;
  PostDetail: { item: ContentItem };
  Example: undefined;
  Account: undefined;
};
