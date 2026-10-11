import React from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppleAuthentication } from "../nativeSocialAuth";
import type { Session } from "../session";
import { colors, radius, spacing, typography } from "../theme";

type SocialProvider = Session["socialProviders"][number];

// Sign-in is owned by the SDK: this screen only collects the fields and calls
// session.login() or session.socialLogin(). It never talks to a server itself.
export function LoginScreen({ session }: { session: Session }) {
  const [error, setError] = React.useState("");

  async function signIn() {
    setError("");
    const result = await session.login();
    if (!result.ok) {
      setError(result.error || result.message || "Could not sign in.");
    }
  }

  // session.socialProviders lists the providers switched on in WordPress that this
  // build can actually use, so there is nothing to configure here.
  async function socialSignIn(provider: SocialProvider) {
    setError("");
    const result = await session.socialLogin(provider);
    if (!result.ok) {
      setError(result.error || result.message || `Could not sign in with ${provider.label}.`);
    }
  }

  const canSubmit = Boolean(session.username && session.password) && !session.authLoading;
  // Apple sign-in needs native code. In a build made before it was added, leave the
  // button out; it appears in the next build.
  const socialProviders = session.socialProviders.filter(
    (provider) => provider.id !== "apple" || AppleAuthentication,
  );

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

        {socialProviders.length ? (
          <>
            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerLabel}>or</Text>
              <View style={styles.divider} />
            </View>
            {socialProviders.map((provider) =>
              provider.id === "apple" && AppleAuthentication ? (
                // Apple requires its own button for Sign in with Apple.
                <AppleAuthentication.AppleAuthenticationButton
                  key={provider.id}
                  buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                  buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                  cornerRadius={radius.sm}
                  style={styles.appleButton}
                  onPress={() => socialSignIn(provider)}
                />
              ) : (
                <Pressable
                  key={provider.id}
                  style={styles.socialButton}
                  disabled={session.authLoading}
                  onPress={() => socialSignIn(provider)}
                >
                  <Text style={styles.socialButtonLabel}>Continue with {provider.label}</Text>
                </Pressable>
              ),
            )}
          </>
        ) : null}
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
  dividerRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  divider: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerLabel: { ...typography.caption, color: colors.textMuted },
  appleButton: { height: 48 },
  socialButton: {
    alignItems: "center",
    justifyContent: "center",
    height: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  socialButtonLabel: { ...typography.body, color: colors.text, fontWeight: "600" },
});
