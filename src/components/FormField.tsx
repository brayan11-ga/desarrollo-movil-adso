import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { COLORS, SPACING } from "../theme";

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
            ref={field.ref}
            accessibilityLabel={label}
            style={[styles.input, fieldState.error && styles.inputError]}
            placeholderTextColor={COLORS.placeholder}
            value={String(field.value ?? "")}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
          />
          {fieldState.error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {fieldState.error.message}
            </Text>
          )}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  field: { gap: SPACING.xs, marginBottom: SPACING.sm },
  label: { color: COLORS.text },
  input: {
    minHeight: 44,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 8,
  },
  inputError: { borderColor: COLORS.error },
  error: { color: COLORS.error },
});
