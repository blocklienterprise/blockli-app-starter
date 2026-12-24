import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useHostedAuth } from "@clerk/expo/hosted-auth";
import { useTranslation } from "@blocklienterprise/runtime";

import { colors, radius, spacing, typography } from "../theme";

// Sign-in for apps that use Clerk. It opens Clerk's own sign-in page, which offers
// every way of signing in switched on in your Clerk dashboard (email, Google,
// Apple…), so there is nothing to build here. Once Clerk signs the member in, the
// SDK picks it up and the app's screens appear.
//
// To use your own sign-in form instead, see Clerk's Expo guides; keep the session
// in Clerk and the SDK will follow it.
export function ClerkSignInScreen() {
  const { startHostedAuth } = useHostedAuth();
  const { t } = useTranslation();
  const [busy, setBusy] = React.useState<"sign-in" | "sign-up" | "">("");
  const [error, setError] = React.useState("");

  async function open(mode: "sign-in" | "sign-up") {
    setError("");
    setBusy(mode);
    try {
      await startHostedAuth({ mode });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("signIn.openFailed", { defaultValue: "Could not open sign-in." }));
    } finally {
      setBusy("");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.body}>
        <Text style={styles.title}>{t("signIn.welcome", { defaultValue: "Welcome" })}</Text>
        <Text style={styles.message}>
          {t("signIn.prompt", { defaultValue: "Sign in or create an account to continue." })}
        </Text>
        <Pressable style={styles.primary} disabled={Boolean(busy)} onPress={() => open("sign-in")}>
          {busy === "sign-in" ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.primaryLabel}>{t("signIn.signIn", { defaultValue: "Sign in" })}</Text>
          )}
        </Pressable>
        <Pressable style={styles.secondary} disabled={Boolean(busy)} onPress={() => open("sign-up")}>
          {busy === "sign-up" ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <Text style={styles.secondaryLabel}>
              {t("signIn.createAccount", { defaultValue: "Create an account" })}
            </Text>
          )}
        </Pressable>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, justifyContent: "center", gap: spacing.md, padding: spacing.lg },
  title: { ...typography.title, color: colors.text },
  message: { ...typography.body, color: colors.textMuted },
  primary: {
    alignItems: "center",
    marginTop: spacing.md,
    paddingVertical: spacing.button,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  primaryLabel: { ...typography.body, color: colors.onPrimary, fontWeight: "600" },
  secondary: {
    alignItems: "center",
    paddingVertical: spacing.button,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryLabel: { ...typography.body, color: colors.primary, fontWeight: "600" },
  error: { ...typography.body, color: colors.danger },
});
