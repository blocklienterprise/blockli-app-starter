import React from "react";
import { ScrollView, StyleSheet, Text } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { formatDate } from "@blocklienterprise/core";
import { useDetail } from "@blocklienterprise/runtime";

import { ScreenState } from "../components/ScreenState";
import { textField } from "../lib/text";
import type { HomeStackParamList } from "../navigation/types";
import { colors, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<HomeStackParamList, "PostDetail">;

// A detail screen. useDetail() starts from the list item it was opened with, so
// the screen paints immediately, then fills in the full record.
export function PostDetailScreen({ route }: Props) {
  const detail = useDetail("post", route.params.item);
  const post = detail.item ?? route.params.item;

  if (detail.error && !detail.item) {
    return (
      <ScreenState
        title="Could not load this post"
        message={detail.error}
        actionLabel="Try again"
        onAction={detail.reload}
      />
    );
  }

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{textField(post, ["title", "name"]) || "Untitled"}</Text>
      <Text style={styles.meta}>{formatDate(textField(post, ["date"]))}</Text>
      <Text style={styles.body}>{textField(post, ["content", "excerpt"])}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.sm, padding: spacing.md },
  title: { ...typography.title, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted },
  body: { ...typography.body, color: colors.text, marginTop: spacing.sm },
});
