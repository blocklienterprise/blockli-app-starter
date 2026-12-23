import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useBlockli } from "@blocklienterprise/runtime";

import { textField } from "../lib/text";
import { useForgetPhone } from "../notifications";
import { useSession } from "../session";
import { colors, radius, spacing, typography } from "../theme";

// Shows who is signed in and lets them sign out.
export function AccountScreen() {
  const { authUser } = useBlockli();
  const session = useSession();
  const forgetPhone = useForgetPhone();

  return (
    <View style={styles.container}>
      <Text style={styles.name}>
        {textField(authUser, ["displayName", "display_name", "name", "username"]) || "Signed in"}
      </Text>
      <Text style={styles.email}>{textField(authUser, ["email", "user_email"])}</Text>
      <Pressable
        style={styles.button}
        onPress={async () => {
          await forgetPhone();
          await session.logout();
        }}
      >
        <Text style={styles.buttonLabel}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, gap: spacing.xs, padding: spacing.lg, backgroundColor: colors.background },
  name: { ...typography.title, color: colors.text },
  email: { ...typography.body, color: colors.textMuted },
  button: {
    alignItems: "center",
    marginTop: spacing.lg,
    paddingVertical: 14,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  buttonLabel: { ...typography.body, color: colors.danger, fontWeight: "600" },
});
