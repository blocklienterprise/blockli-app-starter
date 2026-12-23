import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { MoreMenuDivider, MoreMenuEntry } from "@blocklienterprise/core";

import { useMenuLabel } from "../navigation/menuLabel";
import type { RootStackParamList } from "../navigation/types";
import { colors, radius, spacing, typography } from "../theme";

type Props = {
  items: MoreMenuEntry[];
  error?: string;
  onRetry?: () => void;
};

function Row({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Text style={styles.rowLabel}>{label}</Text>
    </Pressable>
  );
}

function isDivider(entry: MoreMenuEntry): entry is MoreMenuDivider {
  return (entry as MoreMenuDivider).type === "divider";
}

// The last tab of the WordPress-driven tab bar. It lists the site's menu items that do not fit in the tab bar,
// followed by this starter's own example screens.
export function MoreScreen({ items, error, onRetry }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const label = useMenuLabel();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {error ? (
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Could not load the menu</Text>
          <Text style={styles.noticeMessage}>{error}</Text>
          {onRetry ? <Row label="Try again" onPress={onRetry} /> : null}
        </View>
      ) : null}

      {items.map((item, index) => {
        // A divider starts a new group, with a section title when the site gave one.
        if (isDivider(item)) {
          const title = label(item.label);
          return title ? (
            <Text key={`divider-${index}`} style={styles.sectionTitle}>
              {title}
            </Text>
          ) : (
            <View key={`divider-${index}`} style={styles.divider} />
          );
        }
        const title = label(item.label, item.route);
        return (
          <Row
            key={item.id ?? item.route}
            label={title}
            onPress={() => navigation.navigate("MenuItem", { item, title })}
          />
        );
      })}

      <Text style={styles.sectionTitle}>Starter examples</Text>
      <Row label="Posts" onPress={() => navigation.navigate("Posts")} />
      <Row label="Example screen" onPress={() => navigation.navigate("Example")} />
      <Row label="Account" onPress={() => navigation.navigate("Account")} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.sm },
  row: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  rowLabel: { ...typography.heading, color: colors.text },
  sectionTitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  notice: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  noticeTitle: { ...typography.heading, color: colors.danger },
  noticeMessage: { ...typography.body, color: colors.textMuted },
});
