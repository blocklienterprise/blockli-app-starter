import React from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import type { Session } from "../session";
import { colors, radius, spacing, typography } from "../theme";

// Sign-in is owned by the SDK: this screen only collects the fields and calls
// session.login(). It never talks to a server itself.
export function LoginScreen({ session }: { session: Session }) {
  const [error, setError] = React.useState("");

  async function signIn() {
    setError("");
    const result = await session.login();
    if (!result.ok) {
      setError(result.error || result.message || "Could not sign in.");
    }
  }

  const canSubmit = Boolean(session.username && session.password) && !session.authLoading;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Text style={styles.title}>Sign in</Text>
        <TextInput
          style={styles.input}
          placeholder="Username or email"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          value={session.username}
          onChangeText={session.setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          value={session.password}
          onChangeText={session.setPassword}
          onSubmitEditing={signIn}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          style={[styles.button, !canSubmit && styles.buttonDisabled]}
          disabled={!canSubmit}
          onPress={signIn}
        >
          {session.authLoading ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.buttonLabel}>Sign in</Text>
          )}
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, justifyContent: "center", gap: spacing.md, padding: spacing.lg },
  title: { ...typography.title, color: colors.text, marginBottom: spacing.sm },
  input: {
    ...typography.body,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  error: { ...typography.caption, color: colors.danger },
  button: {
    alignItems: "center",
    borderRadius: radius.sm,
    paddingVertical: 14,
    backgroundColor: colors.primary,
  },
  buttonDisabled: { opacity: 0.5 },
  buttonLabel: { ...typography.body, color: colors.onPrimary, fontWeight: "600" },
});
