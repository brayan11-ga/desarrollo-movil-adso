import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";

import RootNavigator from "./src/navigation/RootNavigator";
import { useFavoritesStore } from "./src/stores/favoritesStore";
import { COLORS, SPACING, TYPOGRAPHY } from "./src/theme";

const logo = require("./assets/branding/logo.png");

export default function App() {
  // Indica el resultado de la lectura de favoritos guardados en el teléfono.
  const hydrationStatus = useFavoritesStore((state) => state.hydrationStatus);

  // Esperamos la lectura para no mostrar corazones ni badge incorrectos.
  if (hydrationStatus !== "ready") {
    const isLoading = hydrationStatus === "loading";
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <Image source={logo} style={styles.logo} accessible={false} />
        <View style={styles.loadingBrand}>
          <Text accessibilityRole="header" style={styles.brandName}>
            CleanPro
          </Text>
          <Text style={styles.loadingText}>Tu espacio, impecable.</Text>
        </View>
        <View style={styles.loadingStatus}>
          {isLoading && (
            <ActivityIndicator color={COLORS.primary} size="large" aria-hidden />
          )}
          <Text accessibilityLiveRegion="polite" style={styles.loadingText}>
            {isLoading ? "Cargando favoritos…" : "No se pudieron leer tus favoritos."}
          </Text>
          {!isLoading && (
            <Pressable
              accessibilityRole="button"
              onPress={() => void useFavoritesStore.persist.rehydrate()}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    padding: SPACING.section,
    gap: SPACING.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
  },
  loadingBrand: {
    gap: SPACING.xs,
  },
  brandName: {
    color: COLORS.text,
    fontSize: TYPOGRAPHY.size.screenTitle,
    lineHeight: TYPOGRAPHY.lineHeight.screenTitle,
    fontWeight: TYPOGRAPHY.weight.heavy,
    textAlign: "center",
  },
  loadingStatus: {
    alignItems: "center",
    gap: SPACING.md,
    marginTop: SPACING.xs,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: TYPOGRAPHY.size.body,
    lineHeight: TYPOGRAPHY.lineHeight.body,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  retryText: {
    color: "#fff",
    fontWeight: TYPOGRAPHY.weight.heavy,
  },
});
