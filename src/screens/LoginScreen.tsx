import { Ionicons } from "@expo/vector-icons";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CleanProBrand from "../components/CleanProBrand";
import FormField from "../components/FormField";
import { useFormKeyboard } from "../hooks/useFormKeyboard";
import { loginSchema } from "../schemas/authSchema";
import { useAuthStore } from "../stores/authStore";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";
import type { LoginCredentials } from "../types/auth";

export default function LoginScreen() {
  const { control, handleSubmit, setFocus, formState: { isSubmitting } } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });
  const submitting = useRef(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    scrollRef, keyboardOffset, isAndroid, isIOS,
    handleFieldFocus, handleScrollLayout, measureKeyboardOffset, handleScroll,
  } = useFormKeyboard();
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const isLoading = useAuthStore((state) => state.isLoading);
  const isLoggingOut = useAuthStore((state) => state.isLoggingOut);
  const hydrationStatus = useAuthStore((state) => state.hydrationStatus);
  const error = useAuthStore((state) => state.error);
  const busy = isLoading || isSubmitting;
  const needsCleanup = hydrationStatus === "error" && error?.code === "storage-delete";
  const disabled = busy || needsCleanup;

  async function submit() {
    if (disabled || submitting.current) return;
    submitting.current = true;
    try {
      await handleSubmit(async (credentials) => {
        Keyboard.dismiss();
        setShowPassword(false);
        await login(credentials);
      })();
    } finally {
      submitting.current = false;
    }
  }

  function retrySession() {
    if (busy || submitting.current) return;
    Keyboard.dismiss();
    if (needsCleanup) void logout();
    else void restoreSession();
  }

  const submitLabel = isLoggingOut ? "Cerrando sesión…" : busy ? "Iniciando sesión…" : "Iniciar sesión";

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        enabled={isAndroid}
        behavior={isAndroid ? "padding" : undefined}
        keyboardVerticalOffset={keyboardOffset}
        onLayout={isAndroid ? measureKeyboardOffset : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          automaticallyAdjustKeyboardInsets={isIOS}
          keyboardShouldPersistTaps="handled"
          scrollsChildToFocus={!isAndroid}
          onLayout={handleScrollLayout}
          onScroll={handleScroll}
          scrollEventThrottle={16}
        >
          <View style={styles.column}>
            <CleanProBrand />
            <View style={styles.card}>
              <Text accessibilityRole="header" style={styles.title}>Te damos la bienvenida</Text>
              <FormField
                control={control}
                name="username"
                label="Usuario"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                editable={!disabled}
                returnKeyType="next"
                submitBehavior="submit"
                onFocus={handleFieldFocus}
                onSubmitEditing={() => setFocus("password")}
              />
              <FormField
                control={control}
                name="password"
                label="Contraseña"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="off"
                secureTextEntry={!showPassword}
                editable={!disabled}
                returnKeyType="go"
                submitBehavior="submit"
                onFocus={handleFieldFocus}
                onSubmitEditing={() => void submit()}
                accessory={(
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                    accessibilityState={{ disabled }}
                    disabled={disabled}
                    onPress={() => setShowPassword((visible) => !visible)}
                    style={styles.visibilityButton}
                  >
                    <Ionicons name={showPassword ? "eye-off-outline" : "eye-outline"} size={22} color={COLORS.primary} aria-hidden />
                  </Pressable>
                )}
              />

              {error && (
                <View style={styles.errorPanel}>
                  <Ionicons name="alert-circle-outline" size={20} color={COLORS.error} aria-hidden />
                  <Text accessibilityRole="alert" style={styles.error}>{error.message}</Text>
                </View>
              )}
              {hydrationStatus === "error" && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: busy }}
                  disabled={busy}
                  onPress={retrySession}
                  style={styles.retryButton}
                >
                  <Text style={styles.retryText}>
                    {needsCleanup ? "Reintentar cierre de sesión" : "Reintentar restauración"}
                  </Text>
                </Pressable>
              )}

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled, busy }}
                disabled={disabled}
                onPress={() => void submit()}
                style={({ pressed }) => [styles.submit, disabled && styles.disabled, pressed && styles.pressed]}
              >
                {busy && <ActivityIndicator size="small" color={COLORS.onPrimary} aria-hidden />}
                <Text accessibilityLiveRegion="polite" style={styles.submitText}>{submitLabel}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  keyboardArea: { flex: 1 },
  content: { flexGrow: 1, justifyContent: "center", padding: SPACING.xl },
  column: { width: "100%", maxWidth: 480, alignSelf: "center", gap: SPACING.section },
  card: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: SPACING.xl,
    gap: SPACING.xs,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.sectionHeading,
    lineHeight: TYPOGRAPHY.lineHeight.sectionHeading,
    fontWeight: TYPOGRAPHY.weight.heavy,
    marginBottom: SPACING.md,
  },
  visibilityButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  errorPanel: {
    flexDirection: "row", alignItems: "center", gap: SPACING.sm,
    backgroundColor: COLORS.errorSoft, padding: SPACING.md, borderRadius: 12,
  },
  error: {
    flex: 1, color: COLORS.error, fontSize: TYPOGRAPHY.size.body, lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  retryButton: { minHeight: 44, justifyContent: "center", alignItems: "center" },
  retryText: { color: COLORS.primary, fontSize: TYPOGRAPHY.size.body, fontWeight: TYPOGRAPHY.weight.bold, textAlign: "center" },
  submit: {
    minHeight: 52, padding: SPACING.md, marginTop: SPACING.sm,
    alignItems: "center", justifyContent: "center", flexDirection: "row", gap: SPACING.sm,
    backgroundColor: COLORS.primary, borderRadius: 14,
  },
  submitText: {
    flexShrink: 1, color: COLORS.onPrimary, fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body, fontWeight: TYPOGRAPHY.weight.bold, textAlign: "center",
  },
  disabled: { opacity: 0.75 },
  pressed: { opacity: 0.88 },
});
