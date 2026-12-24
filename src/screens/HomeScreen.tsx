import React from "react";
import { FlatList, Image, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCollection, useTranslation, type PostProps } from "@blocklienterprise/runtime";

import { ScreenState } from "../components/ScreenState";
import { textField } from "../lib/text";
import type { RootStackParamList } from "../navigation/types";
import { colors, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "Posts">;

// featured_media_url is the card image preview. The embedded featured media
// source is the full featured image. They often point at the same file.
function postImages(item: PostProps): { previewUrl: string; featuredUrl: string } {
  const previewUrl = item.featured_media_url?.trim() ?? "";
  const featuredUrl = item._embedded?.["wp:featuredmedia"]?.[0]?.source_url?.trim() ?? "";
  return { previewUrl, featuredUrl };
}

// A list screen. useCollection() fetches, caches and paginates; this screen
// only decides how the items look. Swap "posts" for any other collection type.
// It reads the WordPress site, so apps without one show a placeholder.
export function HomeScreen({ navigation }: Props) {
  const posts = useCollection<PostProps>("posts");
  const { t } = useTranslation();

  // An app without a WordPress site: nothing is requested. Show a placeholder
  // (or remove this tab and use your own screens instead).
  if (posts.unavailable) {
    return (
      <ScreenState
        title={t("site.notConnected.title", { defaultValue: "No WordPress site connected" })}
        message={t("site.notConnected.message", {
          defaultValue: "Posts from your site appear here once the app is connected to a WordPress site.",
        })}
      />
    );
  }

  if (posts.loading && posts.items.length === 0) {
    return <ScreenState busy />;
  }

  if (posts.error && posts.items.length === 0) {
    return (
      <ScreenState
        title="Could not load posts"
        message={posts.error}
        actionLabel="Try again"
        onAction={posts.reload}
      />
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={posts.items}
      keyExtractor={(item, index) => String(item.id ?? index)}
      refreshControl={<RefreshControl refreshing={posts.refreshing} onRefresh={posts.refresh} />}
      onEndReached={() => {
        if (posts.hasMore && !posts.loadingMore) posts.loadMore();
      }}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={<ScreenState title="No posts yet" />}
      renderItem={({ item }) => {
        const title = textField(item, ["title", "name"]) || "Untitled";
        const { previewUrl, featuredUrl } = postImages(item);
        const heroUrl = featuredUrl || previewUrl;
        const showPreview = Boolean(previewUrl && previewUrl !== heroUrl);

        return (
          <Pressable
            style={styles.card}
            accessibilityRole="button"
            accessibilityLabel={title}
            onPress={() => navigation.navigate("PostDetail", { item })}
          >
            {heroUrl ? (
              <Image
                style={styles.featured}
                source={{ uri: heroUrl }}
                resizeMode="cover"
                accessibilityLabel={title}
              />
            ) : null}
            <View style={styles.body}>
              {showPreview ? (
                <Image
                  style={styles.preview}
                  source={{ uri: previewUrl }}
                  resizeMode="cover"
                  accessibilityLabel={title}
                />
              ) : null}
              <Text style={styles.cardTitle}>{title}</Text>
            </View>
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, gap: spacing.md, padding: spacing.md },
  card: {
    overflow: "hidden",
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  featured: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: colors.border,
  },
  body: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
  },
  preview: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.border,
  },
  cardTitle: { flex: 1, ...typography.heading, color: colors.text },
});
