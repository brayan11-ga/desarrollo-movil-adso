import { Ionicons } from "@expo/vector-icons";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

type FormFieldProps<TInput extends FieldValues, TOutput extends FieldValues> = {
  control: Control<TInput, unknown, TOutput>;
  name: FieldPath<TInput>;
  label: string;
} & Pick<TextInputProps, "placeholder" | "keyboardType" | "multiline" | "autoCapitalize" | "autoCorrect" | "onFocus">;

// Conecta un campo al formulario y muestra debajo su error de validación.
export default function FormField<TInput extends FieldValues, TOutput extends FieldValues = TInput>({
  control,
  name,
  label,
  multiline,
  ...inputProps
}: FormFieldProps<TInput, TOutput>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <View style={styles.field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            {...inputProps}
            multiline={multiline}
            ref={field.ref}
            accessibilityLabel={label}
            style={[
              styles.input,
              multiline && styles.inputMultiline,
              fieldState.error && styles.inputError,
              fieldState.error && styles.inputErrorBg,
            ]}
            placeholderTextColor={COLORS.placeholder}
            value={String(field.value ?? "")}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
          />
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
