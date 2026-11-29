
import { NavigationContainer } from "@react-navigation/native";
import { QueryClientProvider } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { initialWindowMetrics, SafeAreaProvider } from "react-native-safe-area-context";

import RootNavigator from "./src/navigation/RootNavigator";
import { createAppQueryClient } from "./src/services/servicesQueries";
import { useFavoritesStore } from "./src/stores/favoritesStore";
import { COLORS, SPACING, TYPOGRAPHY } from "./src/theme";

const logo = require("./assets/branding/logo.png");

// Una sola caché para todas las pantallas mientras la app está abierta.
const queryClient = createAppQueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppNavigation />
    </QueryClientProvider>
  );
}

function AppNavigation() {
  const hydrationStatus = useFavoritesStore((state) => state.hydrationStatus);

  // Esperamos la lectura para no mostrar corazones, listas o badges incorrectos.
  if (hydrationStatus !== "ready") {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <Image source={logo} style={styles.logo} accessible={false} />
        <View style={styles.brand}>
          <Text accessibilityRole="header" style={styles.brandName}>CleanPro</Text>
          <Text style={styles.loadingText}>Tu espacio, impecable.</Text>
        </View>
        {hydrationStatus === "error" ? (
          <>
            <Text accessibilityRole="alert" style={styles.loadingText}>
              No pudimos recuperar tus favoritos. Vuelve a intentarlo.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void useFavoritesStore.persist.rehydrate()}
              style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
            >
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.loadingStatus}>
            <ActivityIndicator
              accessibilityLabel="Cargando favoritos"
              color={COLORS.primary}
              size="large"
            />
            <Text accessibilityLiveRegion="polite" style={styles.loadingText}>
              Cargando favoritos…
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
    paddingVertical: SPACING.section,
    gap: SPACING.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
  },
  brand: {
    gap: SPACING.xs,
    paddingHorizontal: SPACING.xl,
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
    minHeight: 48,
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  retryPressed: {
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
