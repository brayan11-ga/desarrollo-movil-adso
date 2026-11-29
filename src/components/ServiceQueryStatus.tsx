import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { COLORS, SPACING, TYPOGRAPHY } from "../theme";

interface ServiceQueryStatusProps {
  message: string;
  onRetry?: () => void;
}

// Durante la carga muestra el indicador. Si hubo un error, permite reintentar.
export default function ServiceQueryStatus({ message, onRetry }: ServiceQueryStatusProps) {
  return (
    <View style={styles.container}>
      <View style={[styles.panel, onRetry && styles.errorPanel]}>
        {onRetry ? (
          <Ionicons name="warning-outline" size={24} color={COLORS.error} aria-hidden />
        ) : (
          <ActivityIndicator size="large" color={COLORS.primary} aria-hidden />
        )}
        <Text
          accessibilityRole={onRetry ? "alert" : undefined}
          accessibilityLiveRegion="polite"
          style={[styles.message, onRetry && styles.errorMessage]}
        >
          {message}
        </Text>
        {onRetry && (
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
          >
            <Text style={styles.retryText}>Reintentar</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
  },
  panel: {
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: SPACING.lg,
  },
  errorPanel: {
    backgroundColor: COLORS.errorSoft,
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
  errorMessage: {
    color: COLORS.error,
  },
  retryButton: {
    minHeight: 48,
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  retryText: {
    color: COLORS.onPrimary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    fontWeight: TYPOGRAPHY.weight.bold,
    textAlign: "center",
  },
});
