import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useBlockli, useServiceQuery, useTranslation } from "@blocklienterprise/runtime";

import { ScreenState } from "../components/ScreenState";
import { textField } from "../lib/text";
import { colors, radius, spacing, typography } from "../theme";
import { myApi } from "./services";

// Your code goes here. This screen is the "Custom" tab: replace it, or add more
// screens beside it and register them in src/navigation/FixedTabs.tsx.
//
// It also shows how to read your own API: change "me" to one of your API's paths
// and myApi's address in ./services.ts.
export function ExampleScreen() {
  const { authUser } = useBlockli();
  const name = textField(authUser, ["displayName", "display_name", "name", "username", "firstName"]);
  const me = useServiceQuery<Record<string, unknown>>(myApi, "me");
  const { t } = useTranslation();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Text style={styles.title}>{name ? `Hello, ${name}` : "Hello"}</Text>
      <View style={styles.card}>
        <Text style={styles.body}>
          This screen lives in src/custom-development. Edit it with local sync
          running and the change appears on your device in a second or two.
        </Text>
      </View>

      <Text style={styles.heading}>{t("example.fromYourApi", { defaultValue: "From your API" })}</Text>
      <View style={styles.card}>
        {me.unavailable?.reason === "not-signed-in" ? (
          // The service takes the member's sign-in, which comes from Clerk: an app
          // whose members sign in with WordPress never sends it.
          <Text style={styles.body}>
            {t("example.service.signIn", {
              defaultValue:
                'Sign in with Clerk to load your data here. For data anyone may see, set auth to "none" in src/custom-development/services.ts.',
            })}
          </Text>
        ) : me.unavailable ? (
          <Text style={styles.body}>
            {t("example.service.notConnected", {
              defaultValue:
                "Not connected yet. Add your API's address in src/custom-development/services.ts to load your own data here.",
            })}
          </Text>
        ) : me.loading && !me.data ? (
          <ScreenState busy />
        ) : me.error ? (
          <ScreenState
            title={t("example.service.loadFailed", { defaultValue: "Could not load your data" })}
            message={me.error}
            actionLabel={t("common.retry", { defaultValue: "Retry" })}
            onAction={me.refresh}
          />
        ) : (
          <Text style={styles.code}>{JSON.stringify(me.data, null, 2)}</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { gap: spacing.md, padding: spacing.lg },
  title: { ...typography.title, color: colors.text },
  heading: { ...typography.heading, color: colors.text },
  card: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface },
  body: { ...typography.body, color: colors.text },
  code: { ...typography.caption, color: colors.text, fontFamily: "Courier" },
});
