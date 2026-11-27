import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCreateItem } from "../hooks/useCreateItem";
import type { HomeStackParamList } from "../navigation/types";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

type CreateScreenProps = NativeStackScreenProps<HomeStackParamList, "CreateService">;

export default function CreateScreen({ navigation }: CreateScreenProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [image, setImage] = useState("");
  const [validationError, setValidationError] = useState("");
  const { mutate, isPending, error } = useCreateItem();

  function saveService() {
    if (isPending) return;

    if (!name.trim()) {
      setValidationError("Escribe el nombre del servicio.");
      return;
    }

    const numericPrice = Number(price.replace(/\D/g, ""));
    if (numericPrice <= 0) {
      setValidationError("Escribe un precio mayor que cero.");
      return;
    }

    setValidationError("");
    mutate(
      {
        name: name.trim(),
        description: description.trim(),
        category: category.trim(),
        price: numericPrice,
        duration: duration.trim(),
        image: image.trim(),
      },
      {
        onSuccess: () => {
          if (Platform.OS === "web") {
            window.alert("Servicio creado.");
          } else {
            Alert.alert("Servicio creado.");
          }
          navigation.goBack();
        },
      },
    );
  }

  const formError = validationError || (error ? "No se pudo guardar el servicio. " + error.message : "");

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.form}>
          <Text accessibilityRole="header" aria-level={2} style={styles.title}>
            Datos del servicio
          </Text>
          <Text style={styles.hint}>El nombre y el precio son obligatorios.</Text>
          <View style={styles.field}>
            <Text style={styles.label}>Nombre (obligatorio)</Text>
            <TextInput
              accessibilityLabel="Nombre"
              placeholder="Ej. Limpieza de oficinas"
              placeholderTextColor={COLORS.placeholder}
              style={styles.input}
              value={name}
              onChangeText={setName}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Descripción</Text>
            <TextInput
              accessibilityLabel="Descripción"
              placeholder="Describe qué incluye el servicio"
              placeholderTextColor={COLORS.placeholder}
              style={[styles.input, styles.descriptionInput]}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Categoría</Text>
            <TextInput
              accessibilityLabel="Categoría"
              placeholder="Ej. Oficinas"
              placeholderTextColor={COLORS.placeholder}
              style={styles.input}
              value={category}
              onChangeText={setCategory}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Precio en pesos, solo números (obligatorio)</Text>
            <TextInput
              accessibilityLabel="Precio"
              placeholder="Ej. 120000"
              placeholderTextColor={COLORS.placeholder}
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              keyboardType="number-pad"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Duración</Text>
            <TextInput
              accessibilityLabel="Duración"
              placeholder="Ej. 2 horas"
              placeholderTextColor={COLORS.placeholder}
              style={styles.input}
              value={duration}
              onChangeText={setDuration}
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>URL de imagen (opcional)</Text>
            <TextInput
              accessibilityLabel="URL de imagen"
              placeholder="https://ejemplo.com/imagen.jpg"
              placeholderTextColor={COLORS.placeholder}
              style={styles.input}
              value={image}
              onChangeText={setImage}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
          </View>
          {formError ? (
            <View style={styles.errorPanel}>
              <Ionicons name="alert-circle-outline" size={22} color={COLORS.error} aria-hidden />
              <Text accessibilityRole="alert" style={styles.errorText}>{formError}</Text>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isPending, busy: isPending }}
            onPress={saveService}
            disabled={isPending}
            style={({ pressed }) => [
              styles.saveButton,
              isPending && styles.saveButtonPending,
              pressed && styles.saveButtonPressed,
            ]}
          >
            {isPending ? (
              <ActivityIndicator color={COLORS.primary} aria-hidden />
            ) : (
              <Ionicons name="checkmark" size={22} color={COLORS.onPrimary} aria-hidden />
            )}
            <Text style={[styles.saveText, isPending && styles.saveTextPending]}>
              {isPending ? "Guardando…" : "Guardar servicio"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.section,
  },
  form: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    gap: SPACING.lg,
    padding: SPACING.lg,
  },
  title: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.sectionHeading,
    lineHeight: TYPOGRAPHY.lineHeight.sectionHeading,
    fontWeight: TYPOGRAPHY.weight.bold,
  },
  hint: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.small,
    lineHeight: TYPOGRAPHY.lineHeight.small,
    marginTop: -SPACING.sm,
  },
  field: {
    gap: SPACING.xs,
  },
  label: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.semibold,
  },
  input: {
    minHeight: 48,
    minWidth: 0,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 12,
    outlineColor: COLORS.primary,
    outlineOffset: -2,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  descriptionInput: {
    minHeight: 96,
  },
  errorPanel: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
    backgroundColor: COLORS.errorSoft,
    borderRadius: 12,
    padding: SPACING.md,
  },
  errorText: {
    flex: 1,
    color: COLORS.error,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
  },
  saveButton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  saveButtonPending: {
    backgroundColor: COLORS.disabled,
  },
  saveButtonPressed: {
    transform: [{ scale: 0.98 }],
  },
  saveText: {
    flexShrink: 1,
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
  },
  saveTextPending: {
    color: COLORS.textSecondary,
  },
});
