import type { ContentItem } from "@blocklienterprise/core";

export type HomeStackParamList = {
  Posts: undefined;
  PostDetail: { item: ContentItem };
};

export type RootTabParamList = {
  Home: undefined;
  Custom: undefined;
  Account: undefined;
};
