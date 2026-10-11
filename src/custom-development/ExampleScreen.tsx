import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useBlockli } from "@blocklienterprise/runtime";

import { textField } from "../lib/text";
import { colors, radius, spacing, typography } from "../theme";

// Your code goes here. This screen opens from the More tab: replace it, or add
// more screens beside it. To open a screen from the site's menu, register it in
// src/navigation/moduleScreens.tsx.
export function ExampleScreen() {
  const { authUser } = useBlockli();
  const name = textField(authUser, ["displayName", "display_name", "name", "username"]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{name ? `Hello, ${name}` : "Hello"}</Text>
      <View style={styles.card}>
        <Text style={styles.body}>
          This screen lives in src/custom-development. Edit it with local sync
          running and the change appears on your device in a second or two.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.md, padding: spacing.lg, backgroundColor: colors.background },
  title: { ...typography.title, color: colors.text },
  card: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  body: { ...typography.body, color: colors.text },
});
