import { Ionicons } from "@expo/vector-icons";
import { useRef, useState, type ComponentRef } from "react";
import type { Control } from "react-hook-form";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
} from "react-native";
import type { ServiceFormData, ServiceFormInput } from "../schemas/serviceSchema";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";
import FormField from "./FormField";

type ServiceFormProps = {
  control: Control<ServiceFormInput, unknown, ServiceFormData>;
  onSubmit: () => Promise<void>;
  isSaving: boolean;
  submitLabel: string;
  errorMessage?: string;
};

export default function ServiceForm({ control, onSubmit, isSaving, submitLabel, errorMessage }: ServiceFormProps) {
  const submitting = useRef(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const focusedInput = useRef<ReturnType<typeof TextInput.State.currentlyFocusedInput>>(null);
  const scrollY = useRef(0);
  const scrollHeight = useRef(0);
  const [keyboardOffset, setKeyboardOffset] = useState(0);
  const isAndroid = Platform.OS === "android";
  const isIOS = Platform.OS === "ios";

  function scrollToFocusedInput() {
    const scroll = scrollRef.current;
    const input = focusedInput.current;
    if (!scroll || !input) return;

    scroll.getNativeScrollRef()?.measureInWindow((_x, top, _width, height) => {
      const keyboardTop = isIOS ? Keyboard.metrics()?.screenY : undefined;
      const bottom = Math.min(top + height, keyboardTop ?? Infinity);

      input.measureInWindow((_inputX, inputTop, _inputWidth, inputHeight) => {
        if (scrollRef.current !== scroll || TextInput.State.currentlyFocusedInput() !== input) return;

        const offset = inputTop < top
          ? inputTop - top
          : Math.max(0, inputTop + inputHeight + SPACING.sm - bottom);

        if (offset !== 0) {
          scroll.scrollTo({ y: Math.max(0, scrollY.current + offset), animated: true });
        }
      });
    });
  }

  function handleFieldFocus() {
    if (!isAndroid && !isIOS) return;
    focusedInput.current = TextInput.State.currentlyFocusedInput();
    scrollToFocusedInput();
  }

  function handleScrollLayout({ nativeEvent: { layout: { height } } }: LayoutChangeEvent) {
    const previousHeight = scrollHeight.current;
    scrollHeight.current = height;
    // En Android el foco puede llegar antes de que el teclado reduzca el área visible.
    if (isAndroid && height < previousHeight) scrollToFocusedInput();
  }

  function measureKeyboardOffset({ nativeEvent: { layout: { y } } }: LayoutChangeEvent) {
    scrollRef.current?.getNativeScrollRef()?.measureInWindow((_x, top) => {
      // Compensa la posición real bajo el encabezado de navegación.
      setKeyboardOffset(top - y);
    });
  }

  async function submitForm() {
    if (submitting.current) return;
    submitting.current = true;

    try {
      await onSubmit();
    } finally {
      submitting.current = false;
    }
  }

  const fieldProps = { control, onFocus: handleFieldFocus };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      enabled={isAndroid}
      behavior={isAndroid ? "padding" : undefined}
      keyboardVerticalOffset={keyboardOffset}
      onLayout={isAndroid ? measureKeyboardOffset : undefined}
    >
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.form}
        automaticallyAdjustKeyboardInsets={isIOS}
        keyboardShouldPersistTaps="handled"
        onLayout={handleScrollLayout}
        onScroll={({ nativeEvent }) => { scrollY.current = nativeEvent.contentOffset.y; }}
        scrollEventThrottle={16}
      >
        <FormField {...fieldProps} name="name" label="Nombre (obligatorio)" />
        <FormField {...fieldProps} name="description" label="Descripción (opcional)" multiline />
        <FormField {...fieldProps} name="category" label="Categoría (obligatoria)" />
        <FormField {...fieldProps} name="price" label="Precio en pesos enteros (obligatorio)" keyboardType="number-pad" />
        <FormField {...fieldProps} name="duration" label="Duración (obligatoria)" placeholder="Ejemplo: 2 horas" />
        <FormField {...fieldProps} name="image" label="URL de imagen (opcional)" autoCapitalize="none" autoCorrect={false} keyboardType="url" />

        {errorMessage && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={COLORS.error} aria-hidden />
            <Text accessibilityRole="alert" style={styles.errorText}>{errorMessage}</Text>
          </View>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={isSaving}
          onPress={submitForm}
          style={({ pressed }) => [
            styles.submitButton,
            isSaving && styles.submitButtonDisabled,
            pressed && !isSaving && styles.submitButtonPressed,
          ]}
        >
          {isSaving ? (
            <ActivityIndicator color={COLORS.onPrimary} size="small" accessibilityLabel="Guardando servicio" />
          ) : (
            <Ionicons name="checkmark" size={22} color={COLORS.onPrimary} aria-hidden />
          )}
          <Text style={[styles.submitButtonText, isSaving && styles.submitButtonTextDisabled]}>
            {isSaving ? "Guardando…" : submitLabel}
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  form: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    padding: SPACING.xl,
    gap: SPACING.xs,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.errorSoft,
    borderRadius: 12,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  errorText: {
    flex: 1,
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  submitButton: {
    minHeight: 52,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginTop: SPACING.sm,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.disabled,
  },
  submitButtonPressed: {
    transform: [{ scale: 0.99 }],
  },
  submitButtonText: {
    flexShrink: 1,
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
  },
  submitButtonTextDisabled: {
    color: COLORS.textSecondary,
  },
});
