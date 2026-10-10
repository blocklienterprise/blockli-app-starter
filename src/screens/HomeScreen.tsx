import React from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { formatDate } from "@blocklienterprise/core";
import { useCollection } from "@blocklienterprise/runtime";

import { ScreenState } from "../components/ScreenState";
import { textField } from "../lib/text";
import type { HomeStackParamList } from "../navigation/types";
import { colors, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<HomeStackParamList, "Posts">;

// A list screen. useCollection() fetches, caches and paginates; this screen
// only decides how the items look. Swap "posts" for any other collection type.
export function HomeScreen({ navigation }: Props) {
  const posts = useCollection("posts");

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
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate("PostDetail", { item })}
        >
          <Text style={styles.cardTitle}>{textField(item, ["title", "name"]) || "Untitled"}</Text>
          <Text style={styles.cardMeta}>{formatDate(textField(item, ["date"]))}</Text>
          <Text style={styles.cardExcerpt} numberOfLines={3}>
            {textField(item, ["excerpt", "summary"])}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, gap: spacing.md, padding: spacing.md },
  card: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  cardTitle: { ...typography.heading, color: colors.text },
  cardMeta: { ...typography.caption, color: colors.textMuted },
  cardExcerpt: { ...typography.body, color: colors.textMuted },
});
