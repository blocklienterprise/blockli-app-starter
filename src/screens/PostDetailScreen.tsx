import React from "react";
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { formatDate, stripHtml } from "@blocklienterprise/core";
import { useDetail, type PostProps } from "@blocklienterprise/runtime";

import { ScreenState } from "../components/ScreenState";
import { textField } from "../lib/text";
import type { RootStackParamList } from "../navigation/types";
import { colors, radius, spacing, typography } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "PostDetail">;

type ContentBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "listItem"; text: string }
  | { kind: "quote"; text: string }
  | { kind: "image"; url: string };

function renderedHtml(value: PostProps["content"]): string {
  if (typeof value === "string") return value;
  return value?.rendered ?? "";
}

function contentBlocks(html: string): ContentBlock[] {
  const blocks: ContentBlock[] = [];
  const pattern =
    /<(h[1-6]|p|li|blockquote)\b[^>]*>([\s\S]*?)<\/\1>|<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi;

  for (const match of html.matchAll(pattern)) {
    const imageUrl = match[3]?.trim();
    if (imageUrl) {
      blocks.push({ kind: "image", url: imageUrl });
      continue;
    }

    const tag = match[1]?.toLowerCase();
    const text = stripHtml(match[2] ?? "").trim();
    if (!text) continue;

    if (tag?.startsWith("h")) blocks.push({ kind: "heading", text });
    else if (tag === "li") blocks.push({ kind: "listItem", text });
    else if (tag === "blockquote") blocks.push({ kind: "quote", text });
    else blocks.push({ kind: "paragraph", text });
  }

  if (blocks.length === 0) {
    const text = stripHtml(html).trim();
    if (text) blocks.push({ kind: "paragraph", text });
  }

  return blocks;
}

// A detail screen. useDetail() starts from the list item it was opened with, so
// the screen paints immediately, then fills in the full record.
export function PostDetailScreen({ route }: Props) {
  const detail = useDetail<PostProps>("post", route.params.item);
  const post = detail.item ?? route.params.item;
  const title = textField(post, ["title", "name"]) || "Untitled";
  const featuredImage =
    detail.item?._embedded?.["wp:featuredmedia"]?.[0]?.source_url ??
    detail.item?.featured_media_url ??
    "";
  const blocks = contentBlocks(renderedHtml(detail.item?.content));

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
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={detail.refreshing} onRefresh={detail.refresh} />
      }
    >
      {featuredImage ? (
        <Image
          style={styles.featuredImage}
          source={{ uri: featuredImage }}
          resizeMode="cover"
          accessibilityLabel={title}
        />
      ) : null}
      <View style={styles.article}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.meta}>{formatDate(textField(post, ["date"]))}</Text>
        <View style={styles.body}>
          {blocks.map((block, index) => {
            if (block.kind === "image") {
              return (
                <Image
                  key={`${block.url}-${index}`}
                  style={styles.contentImage}
                  source={{ uri: block.url }}
                  resizeMode="cover"
                  accessibilityLabel={title}
                />
              );
            }
            if (block.kind === "heading") {
              return (
                <Text key={index} style={styles.heading}>
                  {block.text}
                </Text>
              );
            }
            if (block.kind === "listItem") {
              return (
                <View key={index} style={styles.listItem}>
                  <Text style={styles.bullet}>{"\u2022"}</Text>
                  <Text style={styles.paragraph}>{block.text}</Text>
                </View>
              );
            }
            if (block.kind === "quote") {
              return (
                <View key={index} style={styles.quote}>
                  <Text style={styles.quoteText}>{block.text}</Text>
                </View>
              );
            }
            return (
              <Text key={index} style={styles.paragraph}>
                {block.text}
              </Text>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xl },
  featuredImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: colors.border,
  },
  article: { gap: spacing.sm, padding: spacing.md },
  title: { ...typography.title, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted },
  body: { gap: spacing.md, marginTop: spacing.sm },
  heading: { ...typography.heading, color: colors.text, marginTop: spacing.sm },
  paragraph: { ...typography.body, flex: 1, color: colors.text },
  listItem: { flexDirection: "row", gap: spacing.sm, paddingRight: spacing.sm },
  bullet: { ...typography.body, color: colors.primary },
  quote: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  quoteText: { ...typography.body, color: colors.textMuted, fontStyle: "italic" },
  contentImage: {
    width: "100%",
    aspectRatio: 16 / 9,
    borderRadius: radius.md,
    backgroundColor: colors.border,
  },
});
