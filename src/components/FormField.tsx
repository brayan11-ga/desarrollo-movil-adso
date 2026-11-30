import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

type FormFieldProps<TInput extends FieldValues, TOutput extends FieldValues> = {
  control: Control<TInput, unknown, TOutput>;
  name: FieldPath<TInput>;
  label: string;
  accessory?: ReactNode;
} & Pick<TextInputProps,
  | "placeholder" | "keyboardType" | "multiline" | "autoCapitalize" | "autoCorrect" | "onFocus"
  | "autoComplete" | "editable" | "secureTextEntry" | "onSubmitEditing" | "returnKeyType" | "submitBehavior"
>;

// Conecta un campo al formulario y muestra debajo su error de validación.
export default function FormField<TInput extends FieldValues, TOutput extends FieldValues = TInput>({
  control,
  name,
  label,
  multiline,
  accessory,
  ...inputProps
}: FormFieldProps<TInput, TOutput>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.field}>
          <Text style={styles.label}>{label}</Text>
          <View>
            <TextInput
              {...inputProps}
              multiline={multiline}
              ref={field.ref}
              accessibilityLabel={label}
              style={[
                styles.input,
                multiline && styles.inputMultiline,
                Boolean(accessory) && styles.inputWithAccessory,
                fieldState.error && styles.inputError,
                fieldState.error && styles.inputErrorBg,
              ]}
              placeholderTextColor={COLORS.placeholder}
              value={String(field.value ?? "")}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
            />
            {accessory && <View style={styles.accessory}>{accessory}</View>}
          </View>
          {fieldState.error && (
            <View style={styles.errorRow}>
              <Ionicons name="alert-circle" size={14} color={COLORS.error} aria-hidden />
              <Text accessibilityRole="alert" style={styles.error}>
                {fieldState.error.message}
              </Text>
            </View>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  field: { gap: SPACING.xs, marginBottom: SPACING.md },
  label: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
  },
  inputMultiline: {
    minHeight: 96,
    textAlignVertical: "top",
  },
  inputWithAccessory: { paddingRight: 56 },
  accessory: { position: "absolute", right: SPACING.xs, top: 0, bottom: 0, justifyContent: "center" },
  inputError: { borderColor: COLORS.error },
  inputErrorBg: { backgroundColor: COLORS.errorSoft },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  error: {
    flex: 1,
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
  },
});
